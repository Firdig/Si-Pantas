import { saveImage } from "../../services/storage.service.js";
import { BadRequestError } from "../../utils/app-error.js";
import { sendSuccess } from "../../utils/response.js";

export async function uploadEducationImage(req, res) {
  if (!req.file) {
    throw new BadRequestError("File gambar wajib dipilih");
  }

  const saved = await saveImage({
    buffer: req.file.buffer,
    folder: "education",
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: "Gambar edukasi berhasil diunggah",
    data: saved,
  });
}

export async function uploadWastePointPhoto(req, res) {
  if (!req.file) {
    throw new BadRequestError("File foto wajib dipilih");
  }

  const saved = await saveImage({
    buffer: req.file.buffer,
    folder: "waste-points",
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: "Foto titik sampah berhasil diunggah",
    data: {
      ...saved,
      photoUrl: saved.imageUrl,
    },
  });
}

export async function uploadReportPhoto(req, res) {
  if (!req.file) {
    throw new BadRequestError("File foto laporan wajib dipilih");
  }

  const saved = await saveImage({
    buffer: req.file.buffer,
    folder: "reports",
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: "Foto laporan berhasil diunggah",
    data: {
      ...saved,
      // `storageKey` adalah nilai yang dikirim balik sebagai `photoKeys`
      // saat membuat grup laporan.
      storageKey: saved.imageUrl,
    },
  });
}
