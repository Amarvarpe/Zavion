import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Space from "../models/Space.js";
import { spacesCatalog as initialCatalog } from "../data/spacesCatalog.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_DIR = path.join(__dirname, "../data");
const CATALOG_FILE = "spacesCatalog.js";
const CATALOG_PATH = path.join(CATALOG_DIR, CATALOG_FILE);

// Upserts a catalog array into the Space collection so the customer page and
// admin dashboard both stay in sync with the developer's catalog file,
// without anyone having to add spaces by hand in the dashboard.
//
// - Existing spaces are matched by `catalogId` and have their core details
//   (name, price, amenities, etc.) refreshed on every run.
// - `available` is only ever set on first insert ($setOnInsert) — staff
//   toggle it from the dashboard afterwards, and a re-sync won't clobber it.
// - Catalog entries that disappear from the file are archived, not deleted,
//   so historical bookings/enquiries referencing them still resolve.
export async function syncSpacesFromCatalog(catalog = initialCatalog) {
  const catalogIds = catalog.map((entry) => entry.catalogId);
  const uniqueCatalogIds = new Set(catalogIds);
  if (catalogIds.some((id) => !id) || uniqueCatalogIds.size !== catalogIds.length) {
    throw new Error("spacesCatalog.js contains missing or duplicate catalogId values.");
  }

  const results = await Promise.all(
    catalog.map(({ catalogId, ...fields }) =>
      Space.findOneAndUpdate(
        { catalogId },
        {
          $set: { ...fields, archivedFromCatalog: false },
          $setOnInsert: { catalogId, available: true },
        },
        { upsert: true, new: true, runValidators: true }
      )
    )
  );

  // Archive every database space that is not present in the developer catalog,
  // including legacy/manual records that never had a catalogId. They remain
  // in MongoDB for historical bookings/enquiries, but can never appear in
  // the public/admin space lists.
  const { modifiedCount, matchedCount } = await Space.updateMany(
    { catalogId: { $nin: catalogIds }, archivedFromCatalog: { $ne: true } },
    { $set: { archivedFromCatalog: true } }
  );

  console.log(
    `Space catalog sync: ${results.length} synced, ${modifiedCount || 0} archived (no longer in catalog).`
  );

  return { synced: results.length, archived: modifiedCount || 0, matched: matchedCount || 0 };
}

// Watches backend/data/spacesCatalog.js and re-syncs automatically whenever
// the developer edits and saves it — no server restart required.
//
// Deliberately watches the *directory* rather than the file itself:
// fs.watch() on a single file silently stops working the moment that file's
// underlying inode changes, which is exactly what happens with many
// editors' "safe save" (write a temp file, then rename it over the
// original) — VS Code, vim, and others do this by default. Watching the
// containing directory survives that rename.
//
// On top of the watcher, a periodic mtime check acts as a fallback in case
// fs.watch is unreliable in a given environment (Docker bind mounts, some
// network filesystems, WSL, etc. are known trouble spots) — so a catalog
// edit is guaranteed to show up within FALLBACK_POLL_MS even in the worst
// case, not just "hopefully" via the watcher.
const FALLBACK_POLL_MS = 15000;

export function watchSpacesCatalog() {
  let pending = null;
  let lastMtimeMs = safeMtime();

  const resyncIfChanged = async (reason) => {
    const mtimeMs = safeMtime();
    if (mtimeMs === null || mtimeMs === lastMtimeMs) return;
    lastMtimeMs = mtimeMs;

    try {
      const fresh = await import(`${pathToFileUrl(CATALOG_PATH)}?update=${Date.now()}`);
      await syncSpacesFromCatalog(fresh.spacesCatalog);
      console.log(`Space catalog re-synced (${reason}).`);
    } catch (err) {
      console.error("Auto re-sync of spacesCatalog.js failed:", err.message);
    }
  };

  try {
    fs.watch(CATALOG_DIR, { persistent: false }, (eventType, filename) => {
      if (filename && filename !== CATALOG_FILE) return;
      clearTimeout(pending);
      pending = setTimeout(() => resyncIfChanged("file watch"), 300);
    });
    console.log(`Watching ${CATALOG_DIR} for spacesCatalog.js changes (auto re-sync enabled).`);
  } catch (err) {
    console.error(`Could not watch ${CATALOG_DIR}, relying on the fallback poll only:`, err.message);
  }

  // Belt-and-suspenders: catches anything the watcher misses.
  setInterval(() => resyncIfChanged("fallback poll"), FALLBACK_POLL_MS).unref();
}

function safeMtime() {
  try {
    return fs.statSync(CATALOG_PATH).mtimeMs;
  } catch {
    return null;
  }
}

function pathToFileUrl(filePath) {
  return `file://${filePath.split(path.sep).join("/")}`;
}

export default syncSpacesFromCatalog;
