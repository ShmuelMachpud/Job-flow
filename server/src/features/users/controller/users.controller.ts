import type { RequestHandler } from "express";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";

export const getMe: RequestHandler = (_req, res) => {
  res.json({ user: getAuthenticatedUser(res) });
};
