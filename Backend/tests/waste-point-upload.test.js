process.env.NODE_ENV = "test";

import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";

let server;
let baseUrl;
let prisma;
let disconnectDatabase;
let deleteManagedFile;

const suffix = Date.now().toString().slice(-6);
const createdWastePointIds = [];
const createdUserIds = [];
const uploadedUrls = [];

// Minimal valid 1x1 PNG image bytes
const VALID_PNG_BUFFER = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082",
  "hex"
);

// Minimal valid WebP header bytes (RIFF....WEBP)
const VALID_WEBP_BUFFER = Buffer.concat([
  Buffer.from("RIFF", "ascii"),
  Buffer.from([0x14, 0x00, 0x00, 0x00]),
  Buffer.from("WEBP", "ascii"),
  Buffer.from("VP8 ", "ascii"),
  Buffer.alloc(12),
]);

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

async function uploadPhoto(buffer, { filename, mimeType, token = null, field = "image" }) {
  const form = new FormData();
  if (buffer !== null) {
    form.append(field, new Blob([buffer], { type: mimeType }), filename);
  }
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}/api/v1/operator/uploads/waste-points`, {
    method: "POST",
    headers,
    body: form,
  });
  const json = await res.json();
  return { status: res.status, body: json };
}

describe("Upload Foto Titik Sampah Operator", () => {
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

    const kaderUsername = `kader_wp_up_${suffix}`;
    const createKader = await apiJson("/api/v1/operator/users", {
      method: "POST",
      token: operatorToken,
      body: {
        name: "Kader Upload Titik",
        username: kaderUsername,
        password: "KaderPassword123!",
      },
    });
    assert.equal(createKader.status, 201);
    createdUserIds.push(createKader.body.data.id);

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
      if (createdWastePointIds.length > 0) {
        await prisma.wastePoint.deleteMany({
          where: { id: { in: createdWastePointIds } },
        });
      }
      if (createdUserIds.length > 0) {
        await prisma.activityLog.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
        await prisma.user.deleteMany({
          where: { id: { in: createdUserIds } },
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
    const noAuth = await uploadPhoto(VALID_PNG_BUFFER, {
      filename: "titik.png",
      mimeType: "image/png",
    });
    assert.equal(noAuth.status, 401);

    const asKader = await uploadPhoto(VALID_PNG_BUFFER, {
      filename: "titik.png",
      mimeType: "image/png",
      token: kaderToken,
    });
    assert.equal(asKader.status, 403);
  });

  it("2. Mengunggah foto, menyimpannya di titik sampah, dan membersihkan file lama saat diganti/dihapus", async () => {
    // 1. Unggah foto PNG pertama
    const firstUpload = await uploadPhoto(VALID_PNG_BUFFER, {
      filename: "titik-awal.png",
      mimeType: "image/png",
      token: operatorToken,
    });
    assert.equal(firstUpload.status, 201);
    const firstUrl = firstUpload.body.data.photoUrl;
    uploadedUrls.push(firstUrl);
    assert.match(firstUrl, /^\/uploads\/waste-points\/[a-f0-9-]+\.png$/);

    const fetchFirst = await fetch(`${baseUrl}${firstUrl}`);
    assert.equal(fetchFirst.status, 200);

    // 2. Buat titik sampah dengan photoUrl hasil upload
    const createWp = await apiJson("/api/v1/operator/waste-points", {
      method: "POST",
      token: operatorToken,
      body: {
        name: `Titik Foto Uji ${suffix}`,
        address: "RT 02, RW XI Kelurahan Temas",
        photoUrl: firstUrl,
        isActive: true,
      },
    });
    assert.equal(createWp.status, 201);
    const wpId = createWp.body.data.id;
    createdWastePointIds.push(wpId);
    assert.equal(createWp.body.data.photoUrl, firstUrl);

    // Pastikan API publik mengembalikan photoUrl yang sama
    const pubDetail = await apiJson(`/api/v1/public/waste-points/${wpId}`);
    assert.equal(pubDetail.status, 200);
    assert.equal(pubDetail.body.data.photoUrl, firstUrl);

    // 3. Unggah foto WebP pengganti & perbarui titik -> file PNG lama terhapus
    const secondUpload = await uploadPhoto(VALID_WEBP_BUFFER, {
      filename: "titik-baru.webp",
      mimeType: "image/webp",
      token: operatorToken,
    });
    assert.equal(secondUpload.status, 201);
    const secondUrl = secondUpload.body.data.photoUrl;
    uploadedUrls.push(secondUrl);
    assert.match(secondUrl, /^\/uploads\/waste-points\/[a-f0-9-]+\.webp$/);

    const replaceRes = await apiJson(`/api/v1/operator/waste-points/${wpId}`, {
      method: "PATCH",
      token: operatorToken,
      body: { photoUrl: secondUrl },
    });
    assert.equal(replaceRes.status, 200);
    assert.equal(replaceRes.body.data.photoUrl, secondUrl);

    const fetchOldAfterReplace = await fetch(`${baseUrl}${firstUrl}`);
    assert.equal(fetchOldAfterReplace.status, 404);
    const fetchNewAfterReplace = await fetch(`${baseUrl}${secondUrl}`);
    assert.equal(fetchNewAfterReplace.status, 200);

    // 4. Hapus foto titik (photoUrl: null) -> file WebP ikut terhapus
    const removeRes = await apiJson(`/api/v1/operator/waste-points/${wpId}`, {
      method: "PATCH",
      token: operatorToken,
      body: { photoUrl: null },
    });
    assert.equal(removeRes.status, 200);
    assert.equal(removeRes.body.data.photoUrl, null);

    const fetchSecondAfterRemove = await fetch(`${baseUrl}${secondUrl}`);
    assert.equal(fetchSecondAfterRemove.status, 404);
  });
});
