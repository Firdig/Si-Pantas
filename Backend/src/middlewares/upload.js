import multer from "multer";
import { env } from "../config/env.js";
import { BadRequestError } from "../utils/app-error.js";

export const MAX_UPLOAD_SIZE_BYTES = Math.round(
  env.UPLOAD_MAX_FILE_SIZE_MB * 1024 * 1024
);

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function createImageUploadMiddleware(fieldName = "image") {
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: MAX_UPLOAD_SIZE_BYTES,
      files: 1,
    },
    fileFilter(_req, file, cb) {
      if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
        return cb(
          new BadRequestError(
            "Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP."
          )
        );
      }
      return cb(null, true);
    },
  }).single(fieldName);
}

export const uploadSingleImage = createImageUploadMiddleware("image");
