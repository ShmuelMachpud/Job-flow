import express, { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import { createCv, deleteCv, getCvFile, getCvs, updateCv } from "../controller/cvs.controller.js";
import { MAX_CV_FILE_SIZE } from "../utils/cvInput.js";

export const cvsRouter = Router();

cvsRouter.use(requireAuth);

cvsRouter.get("/", getCvs);
// The body is the file itself.
cvsRouter.post(
  "/",
  express.raw({ type: "application/octet-stream", limit: MAX_CV_FILE_SIZE }),
  createCv,
);
cvsRouter.put("/:id", updateCv);
cvsRouter.delete("/:id", deleteCv);
cvsRouter.get("/:id/file", getCvFile);
