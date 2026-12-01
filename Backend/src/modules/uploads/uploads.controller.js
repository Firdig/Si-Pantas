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
