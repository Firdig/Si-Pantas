import { Router } from "express";
import * as uploadsController from "./uploads.controller.js";
import { uploadSingleImage } from "../../middlewares/upload.js";

const router = Router();

router.post("/education", uploadSingleImage, uploadsController.uploadEducationImage);

export default router;
