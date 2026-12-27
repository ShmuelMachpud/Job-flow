import type { RequestHandler } from "express";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import { addCv, getFile, listCvs, removeCv, renameCv } from "../service/cvs.service.js";
import { getFileHeaders } from "../utils/cvFile.js";
import { parseCvName, parseNewCvInput } from "../utils/cvInput.js";

export const getCvs: RequestHandler = async (_req, res) => {
  const cvs = await listCvs(getAuthenticatedUser(res).id);
  res.json({ cvs });
};

export const createCv: RequestHandler = async (req, res) => {
  const input = parseNewCvInput(req.query, req.body);
  const cv = await addCv(getAuthenticatedUser(res).id, input);
  res.status(201).json({ cv });
};

export const updateCv: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const cv = await renameCv(getAuthenticatedUser(res).id, id, parseCvName(req.body));
  res.json({ cv });
};

export const deleteCv: RequestHandler = async (req, res) => {
  await removeCv(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};

export const getCvFile: RequestHandler = async (req, res) => {
  const file = await getFile(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.set(getFileHeaders(file)).send(file.content);
};
