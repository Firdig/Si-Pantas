import { Router } from "express";
import * as educationController from "./education.controller.js";
import {
  createEducationSchema,
  getEducationSchema,
  listEducationSchema,
  updateEducationSchema,
} from "./education.validation.js";
import { validate } from "../../middlewares/validate.js";

const router = Router();

router.get("/", validate(listEducationSchema), educationController.list);
router.post("/", validate(createEducationSchema), educationController.create);
router.get("/:id", validate(getEducationSchema), educationController.getById);
router.patch("/:id", validate(updateEducationSchema), educationController.update);

export default router;
