import type { RequestHandler } from "express";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import {
  addPlatform,
  editPlatform,
  listPlatforms,
  removePlatform,
} from "../service/platforms.service.js";
import { parsePlatformInput } from "../utils/platformInput.js";

export const getPlatforms: RequestHandler = async (_req, res) => {
  const platforms = await listPlatforms(getAuthenticatedUser(res).id);
  res.json({ platforms });
};

export const createPlatform: RequestHandler = async (req, res) => {
  const input = parsePlatformInput(req.body);
  const platform = await addPlatform(getAuthenticatedUser(res).id, input);
  res.status(201).json({ platform });
};

export const updatePlatform: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const input = parsePlatformInput(req.body);
  const platform = await editPlatform(getAuthenticatedUser(res).id, id, input);
  res.json({ platform });
};

export const deletePlatform: RequestHandler = async (req, res) => {
  await removePlatform(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};
