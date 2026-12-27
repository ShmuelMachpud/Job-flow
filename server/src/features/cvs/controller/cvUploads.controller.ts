import type { Request, RequestHandler } from "express";
import { isCvUploadAllowed, uploadCv, uploadNotAllowed } from "../service/cvUploads.service.js";

// Before the body is read, so that a stranger cannot make the server take in files.
export const requireCvUpload: RequestHandler = async (req, _res, next) => {
  if (!(await isCvUploadAllowed(readToken(req)))) throw uploadNotAllowed();
  next();
};

export const receiveCv: RequestHandler = async (req, res) => {
  const cv = await uploadCv(readToken(req), req.body);
  res.status(201).json({ cv });
};

function readToken(req: Request): string {
  return /^Bearer ([\w-]+)$/i.exec(req.headers.authorization ?? "")?.[1] ?? "";
}
