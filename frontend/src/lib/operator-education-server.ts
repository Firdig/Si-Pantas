import type {
  OperatorEducationItem,
  OperatorEducationStatus,
} from "@/lib/operator-education";

/**
 * Bagian khusus edukasi dari BFF operator. Helper request/response generik
 * berada di `operator-api-server.ts`; di-re-export di sini agar pemanggil lama
 * (Route Handler edukasi) tidak perlu berubah.
 */
export {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
  type OperatorSessionTokens,
} from "@/lib/operator-api-server";

/** Bentuk record `EducationContent` dari backend (termasuk relasi createdBy). */
export type BackendEducationRecord = {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string | null;
  imageUrl: string | null;
  status: OperatorEducationStatus;
  createdAt: string | Date;
  updatedAt: string | Date;
  createdBy?: { id: string; name: string; username: string } | null;
};

export function toOperatorEducationItem(
  record: BackendEducationRecord,
): OperatorEducationItem {
  return {
    id: record.id,
    title: record.title,
    slug: record.slug,
    content: record.content,
    category: record.category,
    imageUrl: record.imageUrl,
    status: record.status,
    createdAt: new Date(record.createdAt).toISOString(),
    updatedAt: new Date(record.updatedAt).toISOString(),
    authorName: record.createdBy?.name ?? "Operator RW XI",
  };
}
