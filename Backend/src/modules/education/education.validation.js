import { z } from "zod";
import { paginationFields, uuidParamSchema } from "../../utils/pagination.js";
import { isManagedUploadUrl } from "../../services/storage.service.js";

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(180)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)");

const educationStatusSchema = z.enum(["DRAFT", "PUBLISHED", "INACTIVE"]);

const imageUrlSchema = z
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
    { message: "URL atau path gambar tidak valid" }
  )
  .nullable()
  .optional();

export const listEducationSchema = {
  query: z.object({
    ...paginationFields,
    status: educationStatusSchema.optional(),
    category: z.string().trim().max(80).optional(),
    search: z.string().trim().max(120).optional(),
  }),
};

export const getEducationSchema = uuidParamSchema;

export const createEducationSchema = {
  body: z.object({
    title: z.string().trim().min(3, "Judul minimal 3 karakter").max(200),
    slug: slugSchema.optional(),
    content: z.string().trim().min(10, "Isi konten minimal 10 karakter"),
    category: z.string().trim().max(80).nullable().optional(),
    imageUrl: imageUrlSchema,
    status: educationStatusSchema.optional().default("DRAFT"),
  }),
};

export const updateEducationSchema = {
  params: z.object({
    id: z.string().uuid("Format ID konten edukasi tidak valid"),
  }),
  body: z
    .object({
      title: z.string().trim().min(3).max(200).optional(),
      slug: slugSchema.optional(),
      content: z.string().trim().min(10).optional(),
      category: z.string().trim().max(80).nullable().optional(),
      imageUrl: imageUrlSchema,
      status: educationStatusSchema.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "Minimal satu field harus diisi untuk pembaruan",
    }),
};
