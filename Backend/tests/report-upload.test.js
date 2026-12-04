process.env.NODE_ENV = "test";

import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";

let server;
let baseUrl;
let prisma;
let disconnectDatabase;
let deleteManagedFile;

const suffix = Date.now().toString().slice(-6);
const uploadedUrls = [];
const createdIds = {
  reportGroupIds: [],
  wastePointIds: [],
  userIds: [],
};

// Minimal valid 1x1 PNG image bytes
const VALID_PNG_BUFFER = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082",
  "hex"
);

async function apiJson(path, { method = "GET", token = null, body = null } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== null) headers["Content-Type"] = "application/json";

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, body: json };
}

async function uploadReportPhoto(buffer, { filename, mimeType, token = null }) {
  const form = new FormData();
  if (buffer !== null) {
    form.append("image", new Blob([buffer], { type: mimeType }), filename);
  }

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}/api/v1/operator/uploads/reports`, {
    method: "POST",
    headers,
    body: form,
  });
  const json = await res.json();
  return { status: res.status, body: json };
}

describe("Upload Foto Laporan Operator", () => {
  let operatorToken;
  let kaderToken;

  before(async () => {
    const [{ default: app }, dbMod, storageMod] = await Promise.all([
      import("../src/app.js"),
      import("../src/config/database.js"),
      import("../src/services/storage.service.js"),
    ]);

    prisma = dbMod.prisma;
    disconnectDatabase = dbMod.disconnectDatabase;
    deleteManagedFile = storageMod.deleteManagedFile;

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    const loginOp = await apiJson("/api/v1/auth/login", {
      method: "POST",
      body: {
        username: process.env.SEED_OPERATOR_USERNAME || "operator",
        password: process.env.SEED_OPERATOR_PASSWORD || "ChangeMe123!",
      },
    });
    assert.equal(loginOp.status, 200);
    operatorToken = loginOp.body.data.accessToken;

    const kaderUsername = `kader_report_up_${suffix}`;
    const createKader = await apiJson("/api/v1/operator/users", {
      method: "POST",
      token: operatorToken,
      body: {
        name: "Kader Upload Laporan",
        username: kaderUsername,
        password: "KaderPassword123!",
      },
    });
    assert.equal(createKader.status, 201);
    createdIds.userIds.push(createKader.body.data.id);

    const loginKader = await apiJson("/api/v1/auth/login", {
      method: "POST",
      body: { username: kaderUsername, password: "KaderPassword123!" },
    });
    assert.equal(loginKader.status, 200);
    kaderToken = loginKader.body.data.accessToken;
  });

  after(async () => {
    for (const url of uploadedUrls) {
      await deleteManagedFile?.(url);
    }

    if (prisma) {
      const groups = await prisma.reportGroup.findMany({
        where: { id: { in: createdIds.reportGroupIds } },
        select: { id: true },
      });
      const groupIds = groups.map((group) => group.id);

      if (groupIds.length > 0) {
        const [reports, tasks] = await Promise.all([
          prisma.report.findMany({
            where: { groupId: { in: groupIds } },
            select: { id: true },
          }),
          prisma.collectionTask.findMany({
            where: { groupId: { in: groupIds } },
            select: { id: true },
          }),
        ]);

        const reportIds = reports.map((report) => report.id);
        const taskIds = tasks.map((task) => task.id);

        if (taskIds.length > 0) {
          await prisma.whatsappLog.deleteMany({
            where: { collectionTaskId: { in: taskIds } },
          });
          await prisma.collectionTask.deleteMany({
            where: { id: { in: taskIds } },
          });
        }

        if (reportIds.length > 0) {
          await prisma.reportStatusHistory.deleteMany({
            where: { reportId: { in: reportIds } },
          });
          await prisma.reportPhoto.deleteMany({
            where: { reportId: { in: reportIds } },
          });
          await prisma.report.deleteMany({
            where: { id: { in: reportIds } },
          });
        }

        await prisma.activityLog.deleteMany({
          where: { entityType: "REPORT_GROUP", entityId: { in: groupIds } },
        });
        await prisma.reportGroup.deleteMany({
          where: { id: { in: groupIds } },
        });
      }

      if (createdIds.wastePointIds.length > 0) {
        await prisma.wastePoint.deleteMany({
          where: { id: { in: createdIds.wastePointIds } },
        });
      }

      if (createdIds.userIds.length > 0) {
        await prisma.activityLog.deleteMany({
          where: { userId: { in: createdIds.userIds } },
        });
        await prisma.user.deleteMany({
          where: { id: { in: createdIds.userIds } },
        });
      }
    }

    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (disconnectDatabase) {
      await disconnectDatabase();
    }
  });

  it("1. Menolak unggahan tanpa autentikasi (401) dan role KADER (403)", async () => {
    const noAuth = await uploadReportPhoto(VALID_PNG_BUFFER, {
      filename: "laporan.png",
      mimeType: "image/png",
    });
    assert.equal(noAuth.status, 401);

    const asKader = await uploadReportPhoto(VALID_PNG_BUFFER, {
      filename: "laporan.png",
      mimeType: "image/png",
      token: kaderToken,
    });
    assert.equal(asKader.status, 403);
  });

  it("2. Mengunggah foto laporan dan menyimpannya pada laporan yang dibuat", async () => {
    // 1. Unggah foto PNG
    const upload = await uploadReportPhoto(VALID_PNG_BUFFER, {
      filename: "bukti-laporan.png",
      mimeType: "image/png",
      token: operatorToken,
    });
    assert.equal(upload.status, 201);

    const storageKey = upload.body.data.storageKey;
    uploadedUrls.push(storageKey);
    assert.equal(storageKey, upload.body.data.imageUrl);
    assert.match(storageKey, /^\/uploads\/reports\/[a-f0-9-]+\.png$/);

    const fetchPhoto = await fetch(`${baseUrl}${storageKey}`);
    assert.equal(fetchPhoto.status, 200);

    // 2. Siapkan titik sampah baru
    const createPoint = await apiJson("/api/v1/operator/waste-points", {
      method: "POST",
      token: operatorToken,
      body: {
        name: `Titik Foto Laporan ${suffix}`,
        address: "RT 03, RW XI Kelurahan Temas",
        isActive: true,
      },
    });
    assert.equal(createPoint.status, 201);
    const wastePointId = createPoint.body.data.id;
    createdIds.wastePointIds.push(wastePointId);

    // 3. Tolak kunci foto yang bukan berasal dari unggahan laporan
    const invalidKey = await apiJson("/api/v1/operator/report-groups", {
      method: "POST",
      token: operatorToken,
      body: {
        items: [
          {
            wastePointId,
            photoKeys: ["https://example.com/foto-laporan.png"],
          },
        ],
      },
    });
    assert.equal(invalidKey.status, 400);

    // 4. Buat grup laporan dengan foto hasil unggahan
    const createGroup = await apiJson("/api/v1/operator/report-groups", {
      method: "POST",
      token: operatorToken,
      body: {
        items: [{ wastePointId, photoKeys: [storageKey] }],
      },
    });
    assert.equal(createGroup.status, 201);
    createdIds.reportGroupIds.push(createGroup.body.data.id);

    const reportId = createGroup.body.data.reports[0].id;

    // 5. Detail laporan memuat foto dan dapat diakses lewat URL publik
    const detail = await apiJson(`/api/v1/operator/reports/${reportId}`, {
      token: operatorToken,
    });
    assert.equal(detail.status, 200);
    assert.equal(detail.body.data.photos.length, 1);
    assert.equal(detail.body.data.photos[0].storageKey, storageKey);

    const fetchAttached = await fetch(
      `${baseUrl}${detail.body.data.photos[0].storageKey}`
    );
    assert.equal(fetchAttached.status, 200);
  });
});
