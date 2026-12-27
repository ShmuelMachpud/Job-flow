import { saveGoogleUser } from "../../users/service/users.service.js";
import type { User } from "../../users/types/users.types.js";
import {
  deleteExpiredSessions,
  deleteSession,
  findUserBySession,
  insertSession,
} from "../dal/auth.dal.js";
import type { SignInResult } from "../types/auth.types.js";
import { verifyGoogleToken } from "../utils/googleToken.js";
import { createSecretToken, hashSecretToken } from "../../../shared/utils/secretToken.js";

const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

export async function signInWithGoogle(idToken: string): Promise<SignInResult> {
  const user = await saveGoogleUser(await verifyGoogleToken(idToken));

  const token = createSecretToken();
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
  await deleteExpiredSessions();
  await insertSession(hashSecretToken(token), user.id, expiresAt);

  return { user, session: { token, expiresAt } };
}

export function getSessionUser(token: string): Promise<User | null> {
  return findUserBySession(hashSecretToken(token));
}

export function signOut(token: string): Promise<void> {
  return deleteSession(hashSecretToken(token));
}
