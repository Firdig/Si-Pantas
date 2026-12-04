import * as usersService from "./users.service.js";
import { sendSuccess } from "../../utils/response.js";

export async function list(req, res) {
  const { items, meta } = await usersService.listUsers(req.validated.query);
  return sendSuccess(res, {
    message: "Daftar akun berhasil diambil",
    data: items,
    meta,
  });
}

export async function getById(req, res) {
  const user = await usersService.getUserById(req.validated.params.id);
  return sendSuccess(res, {
    message: "Detail akun berhasil diambil",
    data: user,
  });
}

export async function create(req, res) {
  const user = await usersService.createUser(req.validated.body, req.user.id);
  return sendSuccess(res, {
    statusCode: 201,
    message:
      user.role === "OPERATOR"
        ? "Akun Operator berhasil dibuat"
        : "Akun Kader berhasil dibuat",
    data: user,
  });
}

export async function update(req, res) {
  const user = await usersService.updateUser(req.validated.params.id, req.validated.body, req.user.id);
  return sendSuccess(res, {
    message: "Akun berhasil diperbarui",
    data: user,
  });
}
