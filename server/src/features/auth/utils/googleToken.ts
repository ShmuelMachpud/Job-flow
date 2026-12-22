import { OAuth2Client, type TokenPayload } from "google-auth-library";
import { config } from "../../../shared/config/config.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import type { GoogleProfile } from "../../users/types/users.types.js";

const googleClient = new OAuth2Client();

export async function verifyGoogleToken(idToken: string): Promise<GoogleProfile> {
  if (!config.googleClientId) {
    throw new HttpError(503, "Google sign-in is not configured");
  }

  // Fetched (and cached) first, so that failing to reach Google is not reported as a bad token.
  await googleClient.getFederatedSignonCertsAsync();

  let payload: TokenPayload | undefined;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken, audience: config.googleClientId });
    payload = ticket.getPayload();
  } catch {
    throw new HttpError(401, "Invalid Google token");
  }

  if (!payload?.email || !payload.email_verified) {
    throw new HttpError(401, "The Google account has no verified email");
  }

  return {
    googleSub: payload.sub,
    email: payload.email,
    name: payload.name ?? payload.email,
    pictureUrl: payload.picture ?? null,
  };
}
