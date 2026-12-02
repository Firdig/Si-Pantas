process.env.NODE_ENV = "test";

import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";

let server;
let baseUrl;
let prisma;
let disconnectDatabase;
let deleteManagedFile;

const suffix = Date.now().toString().slice(-6);
const createdEducationIds = [];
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

async function uploadFile(buffer, { filename, mimeType, token = null, field = "image" }) {
  const form = new FormData();
  if (buffer !== null) {
    form.append(field, new Blob([buffer], { type: mimeType }), filename);
  }
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}/api/v1/operator/uploads/education`, {
    method: "POST",
    headers,
    body: form,
  });
  const json = await res.json();
  return { status: res.status, body: json };
}

describe("Upload Gambar Edukasi Operator", () => {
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

    const kaderUsername = `kader_upload_${suffix}`;
    const createKader = await apiJson("/api/v1/operator/users", {
      method: "POST",
      token: operatorToken,
      body: {
        name: "Kader Upload Uji",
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
      if (createdEducationIds.length > 0) {
        await prisma.educationContent.deleteMany({
          where: { id: { in: createdEducationIds } },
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
    const noAuth = await uploadFile(VALID_PNG_BUFFER, {
      filename: "poster.png",
      mimeType: "image/png",
    });
    assert.equal(noAuth.status, 401);

    const asKader = await uploadFile(VALID_PNG_BUFFER, {
      filename: "poster.png",
      mimeType: "image/png",
      token: kaderToken,
    });
    assert.equal(asKader.status, 403);
  });

  it("2. Menolak file kosong, tipe non-gambar, magic bytes palsu, dan ukuran melebihi batas", async () => {
    const missingFile = await uploadFile(null, {
      filename: "",
      mimeType: "",
      token: operatorToken,
    });
    assert.equal(missingFile.status, 400);

    const wrongMime = await uploadFile(Buffer.from("plain text file"), {
      filename: "notes.txt",
      mimeType: "text/plain",
      token: operatorToken,
    });
    assert.equal(wrongMime.status, 400);

    const spoofedPng = await uploadFile(Buffer.from("not-really-a-png-file-at-all"), {
      filename: "fake.png",
      mimeType: "image/png",
      token: operatorToken,
    });
    assert.equal(spoofedPng.status, 400);

    const tooLarge = await uploadFile(
      Buffer.concat([VALID_PNG_BUFFER, Buffer.alloc(4 * 1024 * 1024)]),
      {
        filename: "huge.png",
        mimeType: "image/png",
        token: operatorToken,
      }
    );
    assert.equal(tooLarge.status, 413);
    assert.equal(tooLarge.body.error.code, "FILE_TOO_LARGE");
  });

  it("3. Mengunggah gambar, menyimpannya di materi edukasi, dan membersihkan file lama saat diganti/dihapus", async () => {
    // 1. Unggah gambar PNG pertama
    const firstUpload = await uploadFile(VALID_PNG_BUFFER, {
      filename: "poster-awal.png",
      mimeType: "image/png",
      token: operatorToken,
    });
    assert.equal(firstUpload.status, 201);
    const firstUrl = firstUpload.body.data.imageUrl;
    uploadedUrls.push(firstUrl);
    assert.match(firstUrl, /^\/uploads\/education\/[a-f0-9-]+\.png$/);

    // Pastikan dapat diakses melalui static route /uploads
    const fetchFirst = await fetch(`${baseUrl}${firstUrl}`);
    assert.equal(fetchFirst.status, 200);
    assert.equal(fetchFirst.headers.get("x-content-type-options"), "nosniff");

    // 2. Buat materi edukasi PUBLISHED dengan path gambar tersebut
    const createEdu = await apiJson("/api/v1/operator/education", {
      method: "POST",
      token: operatorToken,
      body: {
        title: `Poster Upload Uji ${suffix}`,
        content: "Materi edukasi dengan gambar hasil unggah file oleh operator.",
        category: "Pemilahan Sampah",
        imageUrl: firstUrl,
        status: "PUBLISHED",
      },
    });
    assert.equal(createEdu.status, 201);
    const eduId = createEdu.body.data.id;
    const eduSlug = createEdu.body.data.slug;
    createdEducationIds.push(eduId);
    assert.equal(createEdu.body.data.imageUrl, firstUrl);

    // Pastikan API publik mengembalikan imageUrl yang sama
    const pubDetail = await apiJson(`/api/v1/public/education/${eduSlug}`);
    assert.equal(pubDetail.status, 200);
    assert.equal(pubDetail.body.data.imageUrl, firstUrl);

    // 3. Unggah gambar WebP pengganti & perbarui materi -> file PNG lama terhapus
    const secondUpload = await uploadFile(VALID_WEBP_BUFFER, {
      filename: "poster-baru.webp",
      mimeType: "image/webp",
      token: operatorToken,
    });
    assert.equal(secondUpload.status, 201);
    const secondUrl = secondUpload.body.data.imageUrl;
    uploadedUrls.push(secondUrl);
    assert.match(secondUrl, /^\/uploads\/education\/[a-f0-9-]+\.webp$/);

    const replaceRes = await apiJson(`/api/v1/operator/education/${eduId}`, {
      method: "PATCH",
      token: operatorToken,
      body: { imageUrl: secondUrl },
    });
    assert.equal(replaceRes.status, 200);
    assert.equal(replaceRes.body.data.imageUrl, secondUrl);

    const fetchOldAfterReplace = await fetch(`${baseUrl}${firstUrl}`);
    assert.equal(fetchOldAfterReplace.status, 404);
    const fetchNewAfterReplace = await fetch(`${baseUrl}${secondUrl}`);
    assert.equal(fetchNewAfterReplace.status, 200);

    // 4. Hapus gambar materi (imageUrl: null) -> file WebP ikut terhapus
    const removeRes = await apiJson(`/api/v1/operator/education/${eduId}`, {
      method: "PATCH",
      token: operatorToken,
      body: { imageUrl: null },
    });
    assert.equal(removeRes.status, 200);
    assert.equal(removeRes.body.data.imageUrl, null);

    const fetchSecondAfterRemove = await fetch(`${baseUrl}${secondUrl}`);
    assert.equal(fetchSecondAfterRemove.status, 404);
  });
});
