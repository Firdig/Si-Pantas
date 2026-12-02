import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
} from "@/lib/operator-education-server";

type UploadedEducationImage = {
  imageUrl: string;
  filename: string;
  mimeType: string;
  size: number;
};

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 3 * 1024 * 1024;

/**
 * `POST /api/operator/uploads/education`
 * Meneruskan unggahan gambar materi edukasi (`multipart/form-data`) ke
 * `POST /api/v1/operator/uploads/education` dengan autentikasi sesi Operator.
 */
export async function POST(request: Request) {
  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return operatorApiResponse(
      {
        success: false,
        message: "Format unggahan file tidak valid.",
        error: { code: "INVALID_FORM_DATA" },
      },
      { status: 400 },
    );
  }

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) {
    return operatorApiResponse(
      {
        success: false,
        message: "File gambar wajib dipilih.",
        error: { code: "FILE_REQUIRED" },
      },
      { status: 400 },
    );
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return operatorApiResponse(
      {
        success: false,
        message: "Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP.",
        error: { code: "INVALID_FILE_TYPE" },
      },
      { status: 400 },
    );
  }

  if (file.size > MAX_SIZE_BYTES) {
    return operatorApiResponse(
      {
        success: false,
        message: "Ukuran gambar terlalu besar. Maksimal 3 MB.",
        error: { code: "FILE_TOO_LARGE" },
      },
      { status: 413 },
    );
  }

  const bytes = await file.arrayBuffer();
  const filename = file.name || "gambar-edukasi";
  const mimeType = file.type;

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<UploadedEducationImage>(
        "/operator/uploads/education",
        () => {
          const outbound = new FormData();
          outbound.append("image", new Blob([bytes], { type: mimeType }), filename);
          return {
            method: "POST",
            body: outbound,
          };
        },
      );

    return operatorApiResponse(
      {
        success: true,
        message,
        data,
      },
      { status: 201, refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
