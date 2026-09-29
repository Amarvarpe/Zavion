import { Router } from "express";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import {
  protectAdmin,
  requireAdmin,
} from "../middleware/authMiddleware.js";
import mediaUpload from "../middleware/mediaUpload.js";

const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const manifestPath = path.resolve(
  __dirname,
  "../../frontend/public/media-manifest.json"
);

const uploadDirectory = path.resolve(
  __dirname,
  "../../frontend/public/uploads"
);

// Media changes are intended to be made locally, then committed and deployed.
function requireLocalMediaMode(req, res, next) {
  if (process.env.NODE_ENV === "production") {
    return res.status(403).json({
      message:
        "Media uploads and assignments are available only in local development.",
    });
  }

  next();
}

const isValidImagePath = (value) =>
  typeof value === "string" &&
  /^\/uploads\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp|gif)$/i.test(value);

const isValidAssignment = (value) =>
  isValidImagePath(value) ||
  (Array.isArray(value) && value.every(isValidImagePath));

async function readManifest() {
  try {
    const content = await fs.readFile(manifestPath, "utf8");
    const parsed = JSON.parse(content);

    return {
      spaces: parsed.spaces || {},
      gallery: parsed.gallery || {},
    };
  } catch (error) {
    if (error.code === "ENOENT") {
      return {
        spaces: {},
        gallery: {},
      };
    }

    throw error;
  }
}

async function writeManifest(manifest) {
  await fs.mkdir(path.dirname(manifestPath), {
    recursive: true,
  });

  await fs.writeFile(
    manifestPath,
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8"
  );
}

// Get all uploaded images, including images not currently assigned.
router.get(
  "/library",
  protectAdmin,
  requireAdmin,
  requireLocalMediaMode,
  async (req, res, next) => {
    try {
      await fs.mkdir(uploadDirectory, {
        recursive: true,
      });

      const entries = await fs.readdir(uploadDirectory, {
        withFileTypes: true,
      });

      const files = await Promise.all(
        entries
          .filter(
            (entry) =>
              entry.isFile() &&
              /\.(jpg|jpeg|png|webp|gif)$/i.test(entry.name)
          )
          .map(async (entry) => {
            const filePath = path.join(uploadDirectory, entry.name);
            const stats = await fs.stat(filePath);

            return {
              filename: entry.name,
              originalName: entry.name,
              size: stats.size,
              url: `/uploads/${entry.name}`,
            };
          })
      );

      return res.json({ files });
    } catch (error) {
      next(error);
    }
  }
);

// Upload images to the local project.
router.post(
  "/upload",
  protectAdmin,
  requireAdmin,
  requireLocalMediaMode,
  mediaUpload.array("images", 10),
  (req, res) => {
    const files = req.files || [];

    return res.status(201).json({
      message: "Images uploaded successfully.",
      files: files.map((file) => ({
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        url: `/uploads/${file.filename}`,
      })),
    });
  }
);

// Save image assignments.
// Each assignment can contain one image path or an array of image paths.
router.put(
  "/manifest",
  protectAdmin,
  requireAdmin,
  requireLocalMediaMode,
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
          message:
            "Every assigned image must be a valid /uploads/ image path or an array of valid image paths.",
        });
      }

      const manifest = {
        spaces,
        gallery,
      };

      await writeManifest(manifest);

      return res.json({
        message: "Media assignments saved successfully.",
        manifest,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Permanently delete an uploaded image and remove it from all assignments.
router.delete(
  "/upload/:filename",
  protectAdmin,
  requireAdmin,
  requireLocalMediaMode,
  async (req, res, next) => {
    try {
      const { filename } = req.params;

      // Accept only image filenames; prevent path traversal.
      if (
        typeof filename !== "string" ||
        filename !== path.basename(filename) ||
        !/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp|gif)$/i.test(filename)
      ) {
        return res.status(400).json({
          message: "Invalid uploaded image filename.",
        });
      }

      const imagePath = path.join(uploadDirectory, filename);

      try {
        await fs.unlink(imagePath);
      } catch (error) {
        if (error.code === "ENOENT") {
          return res.status(404).json({
            message: "Image file was not found.",
          });
        }

        throw error;
      }

      const imageUrl = `/uploads/${filename}`;
      const manifest = await readManifest();

      // Remove the image from an assignment.
      // If a scalar assignment matches, omit that key entirely.
      // If an array assignment matches, remove only that image.
      const removeImageFromSection = (section) => {
        const updatedSection = {};

        for (const [key, value] of Object.entries(section)) {
          if (Array.isArray(value)) {
            updatedSection[key] = value.filter(
              (item) => item !== imageUrl
            );
          } else if (value !== imageUrl) {
            updatedSection[key] = value;
          }
        }

        return updatedSection;
      };

      const updatedManifest = {
        spaces: removeImageFromSection(manifest.spaces),
        gallery: removeImageFromSection(manifest.gallery),
      };

      await writeManifest(updatedManifest);

      return res.json({
        message: "Image deleted and removed from all assignments.",
        filename,
        manifest: updatedManifest,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;