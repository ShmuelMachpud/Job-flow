import { toInputFields } from "../../../shared/utils/inputFields.js";
import type { AgentClient } from "../types/agentAccess.types.js";
import { OAuthError } from "./oauthError.js";
import { isAllowedRedirectUri } from "./redirectUri.js";

const DEFAULT_NAME = "סוכן AI";
const MAX_NAME_LENGTH = 100;
const MAX_REDIRECT_URIS = 10;
const MAX_REDIRECT_URI_LENGTH = 500;

// Registering is open to everyone, so nothing is saved: the client id itself holds the client's details.
// It is not a secret, and its details are checked again each time.
export function registerClient(body: unknown): AgentClient {
  const { client_name: name, redirect_uris: redirectUris } = toInputFields(body);
  const details = readDetails(name, redirectUris);
  if (!details) {
    throw new OAuthError("invalid_redirect_uri", "redirect_uris has an address that is not allowed");
  }
  const clientId = Buffer.from(JSON.stringify([details.name, ...details.redirectUris])).toString(
    "base64url",
  );
  return { clientId, ...details };
}

// Returns null when the id is not one that registerClient could have given.
export function readClientId(clientId: string): AgentClient | null {
  let content: unknown;
  try {
    content = JSON.parse(Buffer.from(clientId, "base64url").toString());
  } catch {
    return null;
  }
  if (!Array.isArray(content)) return null;
  const [name, ...redirectUris] = content;
  const details = readDetails(name, redirectUris);
  return details && { clientId, ...details };
}

function readDetails(name: unknown, redirectUris: unknown): Omit<AgentClient, "clientId"> | null {
  const valid =
    Array.isArray(redirectUris) &&
    redirectUris.length > 0 &&
    redirectUris.length <= MAX_REDIRECT_URIS &&
    redirectUris.every(
      (uri) =>
        typeof uri === "string" &&
        uri.length <= MAX_REDIRECT_URI_LENGTH &&
        isAllowedRedirectUri(uri),
    );
  if (!valid) return null;
  const text = typeof name === "string" ? name.trim().slice(0, MAX_NAME_LENGTH) : "";
  return { name: text || DEFAULT_NAME, redirectUris };
}
