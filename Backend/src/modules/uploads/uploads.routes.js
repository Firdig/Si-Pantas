import { Router } from "express";
import * as uploadsController from "./uploads.controller.js";
import { uploadSingleImage } from "../../middlewares/upload.js";

const router = Router();

router.post("/education", uploadSingleImage, uploadsController.uploadEducationImage);
router.post("/waste-points", uploadSingleImage, uploadsController.uploadWastePointPhoto);
router.post("/reports", uploadSingleImage, uploadsController.uploadReportPhoto);

export default router;
