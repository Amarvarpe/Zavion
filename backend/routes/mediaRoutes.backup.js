import { Router } from "express";
import path from "path";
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
  };
}

function githubFileUrl(config, filePath) {
  const encodedPath = filePath
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  return `${GITHUB_API}/repos/${config.owner}/${config.repo}/contents/${encodedPath}`;
}

async function githubRequest(url, options = {}) {
  const response = await fetch(url, options);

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

async function getGitHubFile(filePath) {
  const config = getGitHubConfig();
  const url = `${githubFileUrl(config, filePath)}?ref=${encodeURIComponent(
    config.branch
  )}`;

  try {
    return await githubRequest(url, {
      headers: githubHeaders(config.token),
    });
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

async function putGitHubFile({
  filePath,
  content,
  message,
  sha,
}) {
  const config = getGitHubConfig();

  const body = {
    message,
    content: Buffer.isBuffer(content)
      ? content.toString("base64")
      : Buffer.from(content, "utf8").toString("base64"),
    branch: config.branch,
  };

  if (sha) body.sha = sha;

  return githubRequest(githubFileUrl(config, filePath), {
    method: "PUT",
    headers: {
      ...githubHeaders(config.token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

async function deleteGitHubFile(filePath, sha, message) {
  const config = getGitHubConfig();

  return githubRequest(githubFileUrl(config, filePath), {
    method: "DELETE",
    headers: {
      ...githubHeaders(config.token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      sha,
      branch: config.branch,
    }),
  });
}

function emptyManifest() {
  return { spaces: {}, gallery: {} };
}

async function readManifest() {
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
  const existing = await getGitHubFile(MANIFEST_PATH);

  await putGitHubFile({
    filePath: MANIFEST_PATH,
    content: `${JSON.stringify(manifest, null, 2)}\n`,
    message: "Update Zavion media assignments",
    sha: existing?.sha,
  });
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

// Get uploaded images from the GitHub repository.
router.get(
  "/library",
  protectAdmin,
  requireAdmin,
  async (req, res, next) => {
    try {
      const config = getGitHubConfig();
      const url = `${githubFileUrl(config, UPLOADS_PATH)}?ref=${encodeURIComponent(
        config.branch
      )}`;

      let entries;

      try {
        entries = await githubRequest(url, {
          headers: githubHeaders(config.token),
        });
      } catch (error) {
        if (error.status === 404) entries = [];
        else throw error;
      }

      const files = (Array.isArray(entries) ? entries : [])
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

      return res.json({ files });
    } catch (error) {
      next(error);
    }
  }
);

// Upload images directly to GitHub.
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

      for (const file of files) {
        const extension = path.extname(file.originalname).toLowerCase();
        const filename = `${Date.now()}-${crypto.randomUUID()}${extension}`;

        await putGitHubFile({
          filePath: `${UPLOADS_PATH}/${filename}`,
          content: file.buffer,
          message: `Upload Zavion media: ${filename}`,
        });

        uploadedFiles.push({
          filename,
          originalName: file.originalname,
          size: file.size,
          url: `/uploads/${filename}`,
        });
      }

      return res.status(201).json({
        message: "Images uploaded to GitHub successfully.",
        files: uploadedFiles,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Save assignments to the GitHub manifest.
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
        message: "Media assignments saved to GitHub successfully.",
        manifest,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Permanently delete an image from GitHub and remove its assignments.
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

      const filePath = `${UPLOADS_PATH}/${filename}`;
      const existingFile = await getGitHubFile(filePath);

      if (!existingFile) {
        return res.status(404).json({
          message: "Image file was not found in GitHub.",
        });
      }

      const imageUrl = `/uploads/${filename}`;
      const manifest = await readManifest();

      const updatedManifest = {
        spaces: removeImageFromSection(manifest.spaces, imageUrl),
        gallery: removeImageFromSection(manifest.gallery, imageUrl),
      };

      // Save the manifest first so the website no longer references the image.
      await saveManifest(updatedManifest);

      await deleteGitHubFile(
        filePath,
        existingFile.sha,
        `Delete Zavion media: ${filename}`
      );

      return res.json({
        message: "Image deleted from GitHub and removed from assignments.",
        filename,
        manifest: updatedManifest,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;