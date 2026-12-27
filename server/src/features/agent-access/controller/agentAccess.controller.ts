import type { ErrorRequestHandler, RequestHandler } from "express";
import {
  readBoolean,
  toInputFields,
  type InputFields,
} from "../../../shared/utils/inputFields.js";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import {
  approveRequest,
  denyRequest,
  exchangeCode,
  listConnections,
  refreshTokens,
  removeConnection,
} from "../service/agentAccess.service.js";
import { registerClient } from "../utils/agentClient.js";
import { isOwnResource, parseAuthorizationRequest } from "../utils/authorizationRequest.js";
import { authorizationServerMetadata, resourceMetadata } from "../utils/metadata.js";
import { OAuthError } from "../utils/oauthError.js";
import { isLoopback } from "../utils/redirectUri.js";

export const getResourceMetadata: RequestHandler = (_req, res) => {
  res.json(resourceMetadata);
};

export const getAuthorizationServerMetadata: RequestHandler = (_req, res) => {
  res.json(authorizationServerMetadata);
};

export const register: RequestHandler = (req, res) => {
  const { clientId, name, redirectUris } = registerClient(req.body);
  res.status(201).json({
    client_id: clientId,
    client_name: name,
    redirect_uris: redirectUris,
    token_endpoint_auth_method: "none",
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
  });
};

// For the approval page: who asks, and where the approval goes.
export const getAuthorization: RequestHandler = (req, res) => {
  const { client, redirectUri } = parseAuthorizationRequest(req.query);
  res.json({
    authorization: {
      clientName: client.name,
      redirectHost: new URL(redirectUri).host,
      onThisComputer: isLoopback(redirectUri),
    },
  });
};

export const answerAuthorization: RequestHandler = async (req, res) => {
  const fields = toInputFields(req.body);
  const request = parseAuthorizationRequest(fields.request);
  const redirectUrl = readBoolean(fields, "approved")
    ? await approveRequest(getAuthenticatedUser(res).id, request)
    : denyRequest(request);
  res.json({ redirectUrl });
};

export const createTokens: RequestHandler = async (req, res) => {
  const fields = toInputFields(req.body);
  const clientId = readParameter(fields, "client_id");
  if (!isOwnResource(fields.resource)) {
    throw new OAuthError("invalid_target", "resource is not valid");
  }

  res.set("Cache-Control", "no-store");
  switch (fields.grant_type) {
    case "authorization_code":
      res.json(
        await exchangeCode({
          code: readParameter(fields, "code"),
          clientId,
          redirectUri: readParameter(fields, "redirect_uri"),
          codeVerifier: readParameter(fields, "code_verifier"),
        }),
      );
      return;
    case "refresh_token":
      res.json(await refreshTokens(readParameter(fields, "refresh_token"), clientId));
      return;
    default:
      throw new OAuthError("unsupported_grant_type", "grant_type is not supported");
  }
};

export const handleOAuthError: ErrorRequestHandler = (err, _req, res, next) => {
  if (!(err instanceof OAuthError)) {
    next(err);
    return;
  }
  res.status(400).json({ error: err.code, error_description: err.message });
};

export const getConnections: RequestHandler = async (_req, res) => {
  const connections = await listConnections(getAuthenticatedUser(res).id);
  res.json({ connections });
};

export const deleteConnection: RequestHandler = async (req, res) => {
  await removeConnection(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};

function readParameter(fields: InputFields, name: string): string {
  const value = fields[name];
  if (typeof value !== "string" || value === "") {
    throw new OAuthError("invalid_request", `${name} is required`);
  }
  return value;
}
