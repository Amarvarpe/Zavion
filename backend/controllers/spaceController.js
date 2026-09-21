import Space from "../models/Space.js";
import { spacesCatalog } from "../data/spacesCatalog.js";

const catalogIds = () => spacesCatalog.map((space) => space.catalogId);

export async function listSpaces(req, res) {
  // The developer catalog is the single source of truth. Only database
  // records whose catalogId currently exists in spacesCatalog.js are exposed.
  const spaces = await Space.find({
    catalogId: { $in: catalogIds() },
    archivedFromCatalog: { $ne: true },
  }).sort({ createdAt: 1 });

  res.json({ spaces });
}

// Spaces are developer-managed through backend/data/spacesCatalog.js.
// Keeping these handlers defensive prevents an admin/receptionist from
// creating a second, non-catalog space that could later appear unexpectedly.
export async function createSpace(req, res) {
  return res.status(403).json({
    message: "Spaces are managed only through backend/data/spacesCatalog.js.",
  });
}

export async function updateSpace(req, res) {
  return res.status(403).json({
    message: "Core space details are managed only through backend/data/spacesCatalog.js.",
  });
}

// Day-to-day operational availability remains editable by authenticated staff.
export async function toggleSpaceAvailability(req, res) {
  const { available } = req.body;
  if (typeof available !== "boolean") {
    return res.status(400).json({ message: "'available' must be true or false." });
  }

  const space = await Space.findOneAndUpdate(
    {
      _id: req.params.id,
      catalogId: { $in: catalogIds() },
      archivedFromCatalog: { $ne: true },
    },
    { available },
    { new: true, runValidators: true }
  );

  if (!space) return res.status(404).json({ message: "Space not found in the developer catalog." });
  res.json({ space });
}
