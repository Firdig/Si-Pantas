import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "../config/env.js";
import { BadRequestError } from "../utils/app-error.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "../..");

export const UPLOAD_ROOT = path.isAbsolute(env.UPLOAD_DIR)
  ? env.UPLOAD_DIR
  : path.resolve(backendRoot, env.UPLOAD_DIR);

const ALLOWED_FOLDERS = new Set(["education", "waste-points", "reports"]);

const MANAGED_UPLOAD_PATH_REGEX =
  /^\/uploads\/(education|waste-points|reports)\/[a-zA-Z0-9-]+(?:\.(?:jpg|jpeg|png|webp))$/;

/**
 * Validasi tipe gambar berdasarkan magic bytes agar tidak dapat diakali
 * dengan mengubah ekstensi atau header Content-Type.
 */
function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mimeType: "image/jpeg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: "png", mimeType: "image/png" };
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mimeType: "image/webp" };
  }

  return null;
}

export function isManagedUploadUrl(value) {
  return typeof value === "string" && MANAGED_UPLOAD_PATH_REGEX.test(value);
}

/**
 * Menyimpan file gambar ke disk lokal dan mengembalikan path publik relatif
 * (`/uploads/<folder>/<uuid>.<ext>`).
 *
 * Abstraksi ini memudahkan migrasi ke Cloud Object Storage (S3/R2/Cloudinary)
 * di masa depan tanpa mengubah controller maupun frontend.
 */
export async function saveImage({ buffer, folder }) {
  if (!ALLOWED_FOLDERS.has(folder)) {
    throw new BadRequestError("Folder tujuan unggahan tidak valid");
  }

  const detected = detectImageType(buffer);
  if (!detected) {
    throw new BadRequestError(
      "File tidak valid. Unggah gambar berformat JPG, PNG, atau WebP."
    );
  }

  const targetDir = path.join(UPLOAD_ROOT, folder);
  await fs.mkdir(targetDir, { recursive: true });

  const filename = `${crypto.randomUUID()}.${detected.ext}`;
  const fullPath = path.join(targetDir, filename);

  await fs.writeFile(fullPath, buffer);

  return {
    imageUrl: `/uploads/${folder}/${filename}`,
    filename,
    mimeType: detected.mimeType,
    size: buffer.length,
  };
}

/**
 * Menghapus file lokal yang dikelola sistem secara aman (best-effort).
 * Mengabaikan URL eksternal atau file yang sudah tidak ada.
 */
export async function deleteManagedFile(publicUrl) {
  if (!isManagedUploadUrl(publicUrl)) {
    return false;
  }

  const relativePath = publicUrl.replace(/^\/uploads\//, "");
  const resolvedPath = path.resolve(UPLOAD_ROOT, relativePath);
  const rootPrefix = `${UPLOAD_ROOT}${path.sep}`;

  if (!resolvedPath.startsWith(rootPrefix)) {
    return false;
  }

  try {
    await fs.unlink(resolvedPath);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") {
      return false;
    }
    console.warn("[Storage] Gagal menghapus file lama:", error?.message || error);
    return false;
  }
}
