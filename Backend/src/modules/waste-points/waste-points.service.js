import { prisma } from "../../config/database.js";
import { buildPaginationMeta, getPaginationOffsets } from "../../utils/pagination.js";
import { NotFoundError } from "../../utils/app-error.js";
import { deleteManagedFile } from "../../services/storage.service.js";

/**
 * Status laporan yang masih dianggap aktif. Sama dengan
 * `ACTIVE_REPORT_STATUSES` di `public.dto.js`: laporan yang belum selesai
 * membuat titik ditandai "perlu perhatian".
 */
const ACTIVE_REPORT_STATUSES = ["PENDING", "IN_PROGRESS"];

/** Hitung laporan aktif agar kartu operator menampilkan angka yang nyata. */
const wastePointInclude = {
  _count: {
    select: {
      reports: { where: { status: { in: ACTIVE_REPORT_STATUSES } } },
    },
  },
};

function serializeWastePoint(point) {
  const { _count, ...rest } = point;

  return {
    ...rest,
    latitude: point.latitude !== null ? Number(point.latitude) : null,
    longitude: point.longitude !== null ? Number(point.longitude) : null,
    activeReports: _count?.reports ?? 0,
  };
}

export async function listWastePoints(query, { onlyActive = false } = {}) {
  const { page, limit, skip, take } = getPaginationOffsets(query);
  const where = {};

  if (onlyActive) {
    where.isActive = true;
  } else if (typeof query.isActive === "boolean") {
    where.isActive = query.isActive;
  }

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { address: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.wastePoint.findMany({
      where,
      // Nama dulu, lalu alamat: nama titik di RW XI cukup unik ("Titik 1"),
      // sedangkan alamat menjaga urutan tetap stabil bila namanya sama.
      orderBy: [{ name: "asc" }, { address: "asc" }],
      include: wastePointInclude,
      skip,
      take,
    }),
    prisma.wastePoint.count({ where }),
  ]);

  return {
    items: items.map(serializeWastePoint),
    meta: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getWastePointById(id) {
  const point = await prisma.wastePoint.findUnique({
    where: { id },
    include: wastePointInclude,
  });

  if (!point) {
    throw new NotFoundError("Titik sampah tidak ditemukan");
  }

  return serializeWastePoint(point);
}

export async function createWastePoint(data, actorId) {
  const created = await prisma.$transaction(async (tx) => {
    const point = await tx.wastePoint.create({
      data: {
        name: data.name,
        address: data.address,
        description: data.description ?? null,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        photoUrl: data.photoUrl ?? null,
        isActive: data.isActive ?? true,
      },
      include: wastePointInclude,
    });

    await tx.activityLog.create({
      data: {
        userId: actorId,
        actorType: "OPERATOR",
        action: "WASTE_POINT_CREATE",
        entityType: "WASTE_POINT",
        entityId: point.id,
      },
    });

    return point;
  });

  return serializeWastePoint(created);
}

export async function updateWastePoint(id, data, actorId) {
  const existing = await prisma.wastePoint.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError("Titik sampah tidak ditemukan");
  }

  const updated = await prisma.$transaction(async (tx) => {
    const point = await tx.wastePoint.update({
      where: { id },
      data,
      include: wastePointInclude,
    });

    await tx.activityLog.create({
      data: {
        userId: actorId,
        actorType: "OPERATOR",
        action: "WASTE_POINT_UPDATE",
        entityType: "WASTE_POINT",
        entityId: point.id,
      },
    });

    return point;
  });

  if (
    data.photoUrl !== undefined &&
    existing.photoUrl &&
    existing.photoUrl !== updated.photoUrl
  ) {
    await deleteManagedFile(existing.photoUrl);
  }

  return serializeWastePoint(updated);
}
