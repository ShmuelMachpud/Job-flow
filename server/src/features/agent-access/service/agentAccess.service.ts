import { createHash } from "node:crypto";
import { config } from "../../../shared/config/config.js";
import { withTransaction, type Queryable } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { createSecretToken, hashSecretToken } from "../../../shared/utils/secretToken.js";
import {
  deleteConnection,
  deleteExpired,
  deleteReusedConnection,
  findConnections,
  findIdentity,
  insertCode,
  insertConnection,
  insertToken,
  takeCode,
  takeRefreshToken,
  touchConnection,
} from "../dal/agentAccess.dal.js";
import type {
  AgentConnection,
  AgentIdentity,
  AuthorizationRequest,
  TokenResponse,
} from "../types/agentAccess.types.js";
import { OAuthError } from "../utils/oauthError.js";

const CODE_LIFETIME_MS = 5 * 60 * 1000;
const ACCESS_LIFETIME_MS = 60 * 60 * 1000;
// Starts over each time the agent refreshes, so a connection ends by itself only when it is not used.
const REFRESH_LIFETIME_MS = 90 * 24 * 60 * 60 * 1000;

// Returns where to send the user, with a code that the agent exchanges for tokens.
export async function approveRequest(
  userId: number,
  request: AuthorizationRequest,
): Promise<string> {
  const code = createSecretToken();
  await insertCode(
    hashSecretToken(code),
    {
      userId,
      clientId: request.client.clientId,
      clientName: request.client.name,
      redirectUri: request.redirectUri,
      codeChallenge: request.codeChallenge,
    },
    new Date(Date.now() + CODE_LIFETIME_MS),
  );
  return buildRedirectUrl(request, { code });
}

export function denyRequest(request: AuthorizationRequest): string {
  return buildRedirectUrl(request, { error: "access_denied" });
}

export async function exchangeCode(input: {
  code: string;
  clientId: string;
  redirectUri: string;
  codeVerifier: string;
}): Promise<TokenResponse> {
  const code = await takeCode(hashSecretToken(input.code));
  const challenge = createHash("sha256").update(input.codeVerifier).digest("base64url");
  if (
    !code ||
    code.clientId !== input.clientId ||
    code.redirectUri !== input.redirectUri ||
    code.codeChallenge !== challenge
  ) {
    throw new OAuthError("invalid_grant", "The code is not valid");
  }
  return withTransaction(async (db) => {
    await deleteExpired(db);
    return addTokens(db, await insertConnection(db, code));
  });
}

export async function refreshTokens(refreshToken: string, clientId: string): Promise<TokenResponse> {
  const result = await withTransaction(async (db) => {
    const token = await takeRefreshToken(db, hashSecretToken(refreshToken), clientId);
    if (!token || token.reused) return { token, tokens: null };
    return { token, tokens: await addTokens(db, token.connectionId) };
  });
  if (result.tokens) return result.tokens;
  if (result.token) await deleteReusedConnection(result.token.connectionId);
  throw new OAuthError("invalid_grant", "The refresh token is not valid");
}

export async function getAgentIdentity(accessToken: string): Promise<AgentIdentity | null> {
  const identity = await findIdentity(hashSecretToken(accessToken));
  if (identity) await touchConnection(identity.connectionId);
  return identity;
}

export function listConnections(userId: number): Promise<AgentConnection[]> {
  return findConnections(userId);
}

export async function removeConnection(userId: number, id: number): Promise<void> {
  if (!(await deleteConnection(userId, id))) throw new HttpError(404, "Connection not found");
}

async function addTokens(db: Queryable, connectionId: number): Promise<TokenResponse> {
  const accessToken = createSecretToken();
  const refreshToken = createSecretToken();
  await insertToken(db, connectionId, {
    tokenHash: hashSecretToken(accessToken),
    kind: "access",
    expiresAt: new Date(Date.now() + ACCESS_LIFETIME_MS),
  });
  await insertToken(db, connectionId, {
    tokenHash: hashSecretToken(refreshToken),
    kind: "refresh",
    expiresAt: new Date(Date.now() + REFRESH_LIFETIME_MS),
  });
  return {
    access_token: accessToken,
    token_type: "Bearer",
    expires_in: ACCESS_LIFETIME_MS / 1000,
    refresh_token: refreshToken,
  };
}

function buildRedirectUrl(
  { redirectUri, state }: AuthorizationRequest,
  answer: Record<string, string>,
): string {
  const url = new URL(redirectUri);
  for (const [name, value] of Object.entries(answer)) url.searchParams.set(name, value);
  if (state !== null) url.searchParams.set("state", state);
  // Lets the agent check which server answered (RFC 9207)
  url.searchParams.set("iss", config.publicUrl);
  return url.href;
}
