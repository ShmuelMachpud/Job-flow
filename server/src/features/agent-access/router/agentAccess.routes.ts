import express, { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import {
  answerAuthorization,
  createTokens,
  deleteConnection,
  getAuthorization,
  getAuthorizationServerMetadata,
  getConnections,
  getResourceMetadata,
  handleOAuthError,
  register,
} from "../controller/agentAccess.controller.js";

// At fixed addresses, where agents look for them.
export const wellKnownRouter = Router();

wellKnownRouter.get("/oauth-protected-resource", getResourceMetadata);
wellKnownRouter.get("/oauth-protected-resource/mcp", getResourceMetadata);
wellKnownRouter.get("/oauth-authorization-server", getAuthorizationServerMetadata);

export const oauthRouter = Router();

// For the agent. It has no session cookie.
oauthRouter.post("/register", register);
oauthRouter.post("/token", express.urlencoded({ extended: false }), createTokens);
// For the approval page
oauthRouter.get("/authorization", requireAuth, getAuthorization);
oauthRouter.post("/authorization", requireAuth, answerAuthorization);
oauthRouter.use(handleOAuthError);

export const agentConnectionsRouter = Router();

agentConnectionsRouter.use(requireAuth);

agentConnectionsRouter.get("/", getConnections);
agentConnectionsRouter.delete("/:id", deleteConnection);
