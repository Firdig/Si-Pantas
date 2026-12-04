import { z } from "zod";
import { paginationFields } from "../../utils/pagination.js";

const reportPhotoKeySchema = z
  .string()
  .trim()
  .regex(
    /^\/uploads\/reports\/[a-zA-Z0-9-]+\.(?:jpg|jpeg|png|webp)$/,
    "Foto laporan harus berasal dari unggahan laporan",
  );

const reportItemSchema = z.object({
  wastePointId: z.string().uuid("Format ID titik sampah tidak valid"),
  category: z.string().trim().max(80).nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  photoKeys: z.array(reportPhotoKeySchema).max(5).optional(),
});

export const createReportGroupSchema = {
  body: z
    .object({
      tpsContactId: z.string().uuid("Format ID kontak TPS tidak valid").optional(),
      items: z
        .array(reportItemSchema)
        .min(1, "Minimal satu titik sampah harus dipilih")
        .max(50, "Maksimal 50 titik sampah per pengiriman"),
    })
    .superRefine((data, ctx) => {
      const seen = new Set();
      data.items.forEach((item, index) => {
        if (seen.has(item.wastePointId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["items", index, "wastePointId"],
            message: "Titik sampah tidak boleh duplikat dalam satu pengiriman",
          });
        }
        seen.add(item.wastePointId);
      });
    }),
};

export const listReportsSchema = {
  query: z
    .object({
      ...paginationFields,
      status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
      wastePointId: z.string().uuid().optional(),
      groupId: z.string().uuid().optional(),
      search: z.string().trim().max(120).optional(),
      /** Batas waktu inklusif; dikirim frontend sebagai ISO 8601 dengan offset. */
      dateFrom: z.coerce.date().optional(),
      dateTo: z.coerce.date().optional(),
    })
    .refine(
      (query) =>
        !query.dateFrom || !query.dateTo || query.dateFrom <= query.dateTo,
      {
        message: "Tanggal awal tidak boleh melebihi tanggal akhir",
        path: ["dateTo"],
      },
    ),
};

export const reportDetailSchema = {
  params: z.object({
    id: z.string().uuid("Format ID laporan tidak valid"),
  }),
};
