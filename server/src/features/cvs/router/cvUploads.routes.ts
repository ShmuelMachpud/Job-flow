import express, { Router } from "express";
import { receiveCv, requireCvUpload } from "../controller/cvUploads.controller.js";
import { MAX_CV_FILE_SIZE } from "../utils/cvInput.js";

// For an agent that got a token from add_cv. The body is the file itself.
export const cvUploadsRouter = Router();

cvUploadsRouter.post(
  "/",
  requireCvUpload,
  express.raw({ type: "application/octet-stream", limit: MAX_CV_FILE_SIZE }),
  receiveCv,
);
