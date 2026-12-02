import { z } from "zod";
import { paginationFields, uuidParamSchema } from "../../utils/pagination.js";
import { isManagedUploadUrl } from "../../services/storage.service.js";

const photoUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => {
      if (isManagedUploadUrl(value)) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL atau path foto tidak valid" }
  )
  .nullable()
  .optional();

const coordinateSchema = (min, max, label) =>
  z.coerce
    .number()
    .min(min, `${label} minimal ${min}`)
    .max(max, `${label} maksimal ${max}`)
    .nullable()
    .optional();

const descriptionSchema = z
  .string()
  .trim()
  .max(1000, "Deskripsi maksimal 1000 karakter")
  .nullable()
  .optional();

/** Batas nilai `isActive` pada query string (`true`/`false`). */
export const listWastePointsSchema = {
  query: z.object({
    ...paginationFields,
    isActive: z
      .enum(["true", "false"])
      .transform((v) => v === "true")
      .optional(),
    search: z.string().trim().max(120).optional(),
  }),
};

export const listKaderWastePointsSchema = {
  query: z.object({
    ...paginationFields,
    search: z.string().trim().max(120).optional(),
  }),
};

export const getWastePointSchema = uuidParamSchema;

export const createWastePointSchema = {
  body: z.object({
    name: z.string().trim().min(2, "Nama titik sampah minimal 2 karakter").max(150),
    address: z.string().trim().min(3, "Alamat minimal 3 karakter").max(500),
    description: descriptionSchema,
    latitude: coordinateSchema(-90, 90, "Latitude"),
    longitude: coordinateSchema(-180, 180, "Longitude"),
    photoUrl: photoUrlSchema,
    isActive: z.boolean().optional().default(true),
  }),
};

export const updateWastePointSchema = {
  params: z.object({
    id: z.string().uuid("Format ID titik sampah tidak valid"),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(150).optional(),
      address: z.string().trim().min(3).max(500).optional(),
      description: descriptionSchema,
      latitude: coordinateSchema(-90, 90, "Latitude"),
      longitude: coordinateSchema(-180, 180, "Longitude"),
      photoUrl: photoUrlSchema,
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "Minimal satu field harus diisi untuk pembaruan",
    }),
};
