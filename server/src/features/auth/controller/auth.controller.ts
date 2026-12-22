import type { RequestHandler } from "express";
import { HttpError } from "../../../shared/errors/httpError.js";
import { signInWithGoogle, signOut } from "../service/auth.service.js";
import { clearSessionCookie, readSessionCookie, setSessionCookie } from "../utils/sessionCookie.js";

export const googleSignIn: RequestHandler = async (req, res) => {
  // The ID token that Google's sign-in button gives the client
  const credential: unknown = req.body?.credential;
  if (typeof credential !== "string" || credential === "") {
    throw new HttpError(400, "credential is required");
  }

  const { user, session } = await signInWithGoogle(credential);
  setSessionCookie(res, session);
  res.json({ user });
};

export const logout: RequestHandler = async (req, res) => {
  const token = readSessionCookie(req);
  if (token) await signOut(token);
  clearSessionCookie(res);
  res.status(204).end();
};
