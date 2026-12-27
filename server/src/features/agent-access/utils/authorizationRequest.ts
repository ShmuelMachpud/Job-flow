import { config } from "../../../shared/config/config.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { toInputFields } from "../../../shared/utils/inputFields.js";
import type { AuthorizationRequest } from "../types/agentAccess.types.js";
import { readClientId } from "./agentClient.js";
import { matchesRedirectUri } from "./redirectUri.js";

export const MCP_URL = `${config.publicUrl}/mcp`;

// The query that the agent opened the approval page with. An invalid one is never sent back to the agent.
export function parseAuthorizationRequest(query: unknown): AuthorizationRequest {
  const fields = toInputFields(query);

  const client = typeof fields.client_id === "string" ? readClientId(fields.client_id) : null;
  if (!client) throw new HttpError(400, "client_id is not valid");

  const redirectUri = fields.redirect_uri;
  if (
    typeof redirectUri !== "string" ||
    !client.redirectUris.some((registered) => matchesRedirectUri(redirectUri, registered))
  ) {
    throw new HttpError(400, "redirect_uri is not valid");
  }

  const { response_type: responseType, code_challenge: codeChallenge, state } = fields;
  if (responseType !== "code") throw new HttpError(400, "response_type must be code");
  // The SHA-256 of a secret that only the agent has (PKCE)
  if (
    fields.code_challenge_method !== "S256" ||
    typeof codeChallenge !== "string" ||
    !/^[\w-]{43}$/.test(codeChallenge)
  ) {
    throw new HttpError(400, "An S256 code_challenge is required");
  }
  if (!isOwnResource(fields.resource)) throw new HttpError(400, "resource is not valid");

  return { client, redirectUri, codeChallenge, state: typeof state === "string" ? state : null };
}

// An agent may name the server that it wants access to. There is only one here.
export function isOwnResource(resource: unknown): boolean {
  return resource === undefined || resource === MCP_URL;
}
