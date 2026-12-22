import { parseCookie } from "cookie";
import type { CookieOptions, Request, Response } from "express";
import { config } from "../../../shared/config/config.js";
import type { NewSession } from "../types/auth.types.js";

const COOKIE_NAME = "job_flow_session";

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: config.isProduction,
  path: "/",
};

export function readSessionCookie(req: Request): string | undefined {
  return parseCookie(req.headers.cookie ?? "")[COOKIE_NAME];
}

export function setSessionCookie(res: Response, session: NewSession): void {
  res.cookie(COOKIE_NAME, session.token, { ...cookieOptions, expires: session.expiresAt });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}
