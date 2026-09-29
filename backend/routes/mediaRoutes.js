import { Router } from "express";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import {
  protectAdmin,
  requireAdmin,
} from "../middleware/authMiddleware.js";
import mediaUpload from "../middleware/mediaUpload.js";

const router = Router();

const GITHUB_API = "https://api.github.com";
const UPLOADS_PATH = "frontend/public/uploads";
const MANIFEST_PATH = "frontend/public/media-manifest.json";
const LOCAL_UPLOADS_PATH = path.resolve(
  process.cwd(),
  "../frontend/public/uploads"
);
const LOCAL_MANIFEST_PATH = path.resolve(
  process.cwd(),
  "../frontend/public/media-manifest.json"
);

const isProduction = process.env.NODE_ENV === "production";

function getGitHubConfig() {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH } =
    process.env;

  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO || !GITHUB_BRANCH) {
    const error = new Error(
      "GitHub media storage is not configured. Check the Render environment variables."
    );
    error.status = 500;
    throw error;
  }

  return {
    token: GITHUB_TOKEN,
    owner: GITHUB_OWNER,
    repo: GITHUB_REPO,
    branch: GITHUB_BRANCH,
  };
}

function githubHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

async function githubRequest(endpoint, options = {}) {
  const config = getGitHubConfig();
  const response = await fetch(`${GITHUB_API}${endpoint}`, {
    ...options,
    headers: {
      ...githubHeaders(config.token),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const details = await response.text();
    const error = new Error(
      `GitHub request failed (${response.status}): ${details.slice(0, 500)}`
    );
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

function repoContentsUrl(filePath) {
  const config = getGitHubConfig();
  const encodedPath = filePath
    .split("/")
    .map(encodeURIComponent)
    .join("/");
  return `${GITHUB_API}/repos/${config.owner}/${config.repo}/contents/${encodedPath}`;
}

async function getGitHubFile(filePath) {
  const config = getGitHubConfig();

  try {
    return await githubRequest(
      `/repos/${config.owner}/${config.repo}/contents/${filePath
        .split("/")
        .map(encodeURIComponent)
        .join("/")}?ref=${encodeURIComponent(config.branch)}`
    );
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

async function getGitHubDirectory(directoryPath) {
  const config = getGitHubConfig();

  try {
    const url = `${repoContentsUrl(directoryPath)}?ref=${encodeURIComponent(
      config.branch
    )}`;
    return await githubRequest(
      url.replace(GITHUB_API, ""),
      { method: "GET" }
    );
  } catch (error) {
    if (error.status === 404) return [];
    throw error;
  }
}

// Create one Git commit containing all supplied file changes.
// This avoids the small-file write limit of the Contents API.
async function commitGitHubChanges(changes, message) {
  const config = getGitHubConfig();
  const base = `/repos/${config.owner}/${config.repo}`;

  const ref = await githubRequest(
    `${base}/git/ref/heads/${encodeURIComponent(config.branch)}`
  );
  const parentSha = ref.object.sha;

  const parentCommit = await githubRequest(
    `${base}/git/commits/${parentSha}`
  );

  const treeEntries = [];

  for (const change of changes) {
    if (change.delete) {
      treeEntries.push({
        path: change.path,
        mode: "100644",
        type: "blob",
        sha: null,
      });
      continue;
    }

    const blob = await githubRequest(`${base}/git/blobs`, {
      method: "POST",
      body: JSON.stringify({
        content: Buffer.isBuffer(change.content)
          ? change.content.toString("base64")
          : Buffer.from(String(change.content), "utf8").toString("base64"),
        encoding: "base64",
      }),
    });

    treeEntries.push({
      path: change.path,
      mode: "100644",
      type: "blob",
      sha: blob.sha,
    });
  }

  const tree = await githubRequest(`${base}/git/trees`, {
    method: "POST",
    body: JSON.stringify({
      base_tree: parentCommit.tree.sha,
      tree: treeEntries,
    }),
  });

  const commit = await githubRequest(`${base}/git/commits`, {
    method: "POST",
    body: JSON.stringify({
      message,
      tree: tree.sha,
      parents: [parentSha],
    }),
  });

  await githubRequest(
    `${base}/git/refs/heads/${encodeURIComponent(config.branch)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        sha: commit.sha,
        force: false,
      }),
    }
  );

  return commit;
}

function emptyManifest() {
  return { spaces: {}, gallery: {} };
}

async function readManifest() {
  if (!isProduction) {
    try {
      const content = await fs.readFile(LOCAL_MANIFEST_PATH, "utf8");
      const parsed = JSON.parse(content);
      return {
        spaces: parsed.spaces || {},
        gallery: parsed.gallery || {},
      };
    } catch (error) {
      if (error.code === "ENOENT") return emptyManifest();
      throw error;
    }
  }

  const file = await getGitHubFile(MANIFEST_PATH);
  if (!file) return emptyManifest();

  const content = Buffer.from(file.content, "base64").toString("utf8");
  const parsed = JSON.parse(content);

  return {
    spaces: parsed.spaces || {},
    gallery: parsed.gallery || {},
  };
}

async function saveManifest(manifest) {
  const content = `${JSON.stringify(manifest, null, 2)}\n`;

  if (!isProduction) {
    await fs.mkdir(path.dirname(LOCAL_MANIFEST_PATH), { recursive: true });
    await fs.writeFile(LOCAL_MANIFEST_PATH, content, "utf8");
    return;
  }

  await commitGitHubChanges(
    [{ path: MANIFEST_PATH, content }],
    "Update Zavion media assignments"
  );
}

const isValidImagePath = (value) =>
  typeof value === "string" &&
  /^\/uploads\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp|gif)$/i.test(value);

const isValidAssignment = (value) =>
  isValidImagePath(value) ||
  (Array.isArray(value) && value.every(isValidImagePath));

function removeImageFromSection(section, imageUrl) {
  const updated = {};

  for (const [key, value] of Object.entries(section || {})) {
    if (Array.isArray(value)) {
      updated[key] = value.filter((item) => item !== imageUrl);
    } else if (value !== imageUrl) {
      updated[key] = value;
    }
  }

  return updated;
}

router.get(
  "/manifest",
  protectAdmin,
  requireAdmin,
  async (req, res, next) => {
    try {
      return res.json(await readManifest());
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/library",
  protectAdmin,
  requireAdmin,
  async (req, res, next) => {
    try {
      let files = [];

      if (!isProduction) {
        await fs.mkdir(LOCAL_UPLOADS_PATH, { recursive: true });
        const entries = await fs.readdir(LOCAL_UPLOADS_PATH, {
          withFileTypes: true,
        });

        for (const entry of entries) {
          if (!entry.isFile() || !/\.(jpg|jpeg|png|webp|gif)$/i.test(entry.name)) {
            continue;
          }

          const stats = await fs.stat(
            path.join(LOCAL_UPLOADS_PATH, entry.name)
          );

          files.push({
            filename: entry.name,
            originalName: entry.name,
            size: stats.size,
            url: `/uploads/${entry.name}`,
          });
        }
      } else {
        const entries = await getGitHubDirectory(UPLOADS_PATH);
        files = (Array.isArray(entries) ? entries : [])
          .filter(
            (entry) =>
              entry.type === "file" &&
              /\.(jpg|jpeg|png|webp|gif)$/i.test(entry.name)
          )
          .map((entry) => ({
            filename: entry.name,
            originalName: entry.name,
            size: entry.size,
            url: `/uploads/${entry.name}`,
          }));
      }

      return res.json({ files });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/upload",
  protectAdmin,
  requireAdmin,
  mediaUpload.array("images", 10),
  async (req, res, next) => {
    try {
      const files = req.files || [];

      if (!files.length) {
        return res.status(400).json({ message: "Please select image files." });
      }

      const uploadedFiles = [];
      const changes = [];

      for (const file of files) {
        const extension = path.extname(file.originalname).toLowerCase();
        const filename = `${Date.now()}-${crypto.randomUUID()}${extension}`;
        const filePath = `${UPLOADS_PATH}/${filename}`;

        if (isProduction) {
          changes.push({ path: filePath, content: file.buffer });
        } else {
          await fs.mkdir(LOCAL_UPLOADS_PATH, { recursive: true });
          await fs.writeFile(
            path.join(LOCAL_UPLOADS_PATH, filename),
            file.buffer
          );
        }

        uploadedFiles.push({
          filename,
          originalName: file.originalname,
          size: file.size,
          url: `/uploads/${filename}`,
        });
      }

      if (isProduction) {
        await commitGitHubChanges(
          changes,
          `Upload ${uploadedFiles.length} Zavion media image(s)`
        );
      }

      return res.status(201).json({
        message: isProduction
          ? "Images uploaded to GitHub successfully."
          : "Images uploaded locally successfully.",
        files: uploadedFiles,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  "/manifest",
  protectAdmin,
  requireAdmin,
  async (req, res, next) => {
    try {
      const { spaces, gallery } = req.body || {};

      if (
        !spaces ||
        typeof spaces !== "object" ||
        Array.isArray(spaces) ||
        !gallery ||
        typeof gallery !== "object" ||
        Array.isArray(gallery)
      ) {
        return res.status(400).json({
          message: "Manifest must contain spaces and gallery objects.",
        });
      }

      const entries = [
        ...Object.entries(spaces),
        ...Object.entries(gallery),
      ];

      if (entries.some(([, value]) => !isValidAssignment(value))) {
        return res.status(400).json({
          message: "Every assignment must use valid /uploads/ image paths.",
        });
      }

      const manifest = { spaces, gallery };
      await saveManifest(manifest);

      return res.json({
        message: isProduction
          ? "Media assignments saved to GitHub successfully."
          : "Media assignments saved locally successfully.",
        manifest,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  "/upload/:filename",
  protectAdmin,
  requireAdmin,
  async (req, res, next) => {
    try {
      const { filename } = req.params;

      if (
        typeof filename !== "string" ||
        filename !== path.basename(filename) ||
        !/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp|gif)$/i.test(filename)
      ) {
        return res.status(400).json({
          message: "Invalid uploaded image filename.",
        });
      }

      const imageUrl = `/uploads/${filename}`;
      const manifest = await readManifest();

      const updatedManifest = {
        spaces: removeImageFromSection(manifest.spaces, imageUrl),
        gallery: removeImageFromSection(manifest.gallery, imageUrl),
      };

      if (isProduction) {
        const existingFile = await getGitHubFile(
          `${UPLOADS_PATH}/${filename}`
        );

        if (!existingFile) {
          return res.status(404).json({
            message: "Image file was not found in GitHub.",
          });
        }

        await commitGitHubChanges(
          [
            {
              path: MANIFEST_PATH,
              content: `${JSON.stringify(updatedManifest, null, 2)}\n`,
            },
            {
              path: `${UPLOADS_PATH}/${filename}`,
              delete: true,
            },
          ],
          `Delete Zavion media: ${filename}`
        );
      } else {
        const localFile = path.join(LOCAL_UPLOADS_PATH, filename);

        try {
          await fs.unlink(localFile);
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
          return res.status(404).json({
            message: "Image file was not found locally.",
          });
        }

        await saveManifest(updatedManifest);
      }

      return res.json({
        message: "Image permanently deleted and removed from assignments.",
        filename,
        manifest: updatedManifest,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;