import type { RequestHandler } from "express";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import {
  addPublication,
  editPublication,
  getPublication,
  listPublications,
  removePublication,
} from "../service/publications.service.js";
import { parseNewPublicationInput } from "../utils/newPublicationInput.js";
import { parsePublicationInput } from "../utils/publicationInput.js";

export const getPublications: RequestHandler = async (_req, res) => {
  const publications = await listPublications(getAuthenticatedUser(res).id);
  res.json({ publications });
};

export const getPublicationById: RequestHandler = async (req, res) => {
  const publication = await getPublication(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.json({ publication });
};

export const createPublication: RequestHandler = async (req, res) => {
  const input = parseNewPublicationInput(req.body);
  const publication = await addPublication(getAuthenticatedUser(res).id, input);
  res.status(201).json({ publication });
};

export const updatePublication: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const input = parsePublicationInput(req.body);
  const publication = await editPublication(getAuthenticatedUser(res).id, id, input);
  res.json({ publication });
};

export const deletePublication: RequestHandler = async (req, res) => {
  await removePublication(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};
