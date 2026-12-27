import type { RequestHandler, Response } from "express";
import { getAgentIdentity } from "../service/agentAccess.service.js";
import type { AgentIdentity } from "../types/agentAccess.types.js";
import { RESOURCE_METADATA_URL } from "../utils/metadata.js";

// Like requireAuth, for an agent that acts for a user. The header tells the agent where to ask for access.
export const requireAgentAuth: RequestHandler = async (req, res, next) => {
  const token = /^Bearer ([\w-]+)$/i.exec(req.headers.authorization ?? "")?.[1];
  const identity = token ? await getAgentIdentity(token) : null;
  if (!identity) {
    const error = token ? 'error="invalid_token", ' : "";
    res
      .status(401)
      .set("WWW-Authenticate", `Bearer ${error}resource_metadata="${RESOURCE_METADATA_URL}"`)
      .json({ error: "invalid_token", error_description: "Not connected" });
    return;
  }

  res.locals.agent = identity;
  next();
};

// Only for routes behind requireAgentAuth.
export function getAgent(res: Response): AgentIdentity {
  return res.locals.agent as AgentIdentity;
}
