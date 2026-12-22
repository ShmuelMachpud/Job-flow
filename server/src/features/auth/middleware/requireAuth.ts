import type { RequestHandler, Response } from "express";
import { HttpError } from "../../../shared/errors/httpError.js";
import type { User } from "../../users/types/users.types.js";
import { getSessionUser } from "../service/auth.service.js";
import { readSessionCookie } from "../utils/sessionCookie.js";

// Put this before any route that needs a signed-in user.
export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = readSessionCookie(req);
  const user = token ? await getSessionUser(token) : null;
  if (!user) throw new HttpError(401, "Not signed in");

  res.locals.user = user;
  next();
};

// Only for routes behind requireAuth.
export function getAuthenticatedUser(res: Response): User {
  return res.locals.user as User;
}
