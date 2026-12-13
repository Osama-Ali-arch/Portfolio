import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";
import * as uploadController from "../controllers/upload.controller.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  upload.single("file"),
  asyncHandler(uploadController.uploadFile)
);
router.post(
  "/multiple",
  authMiddleware,
  upload.array("files", 10),
  asyncHandler(uploadController.uploadFiles)
);
router.delete(
  "/",
  authMiddleware,
  asyncHandler(uploadController.deleteUpload)
);

export default router;
