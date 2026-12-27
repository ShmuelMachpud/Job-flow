import { toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler } from "@modelcontextprotocol/server";
import type { RequestHandler } from "express";
import { getAgent } from "../../agent-access/middleware/requireAgentAuth.js";
import { createAgentServer } from "../tools/agentServer.js";

// Speaks MCP (https://modelcontextprotocol.io). Nothing is kept between requests, so a restart of the server
// does not disconnect anyone.
export const handleAgentRequest: RequestHandler = async (req, res) => {
  const { userId } = getAgent(res);
  const handler = createMcpHandler(() => createAgentServer(userId), { onerror: logError });
  await toNodeHandler(handler, { onerror: logError })(req, res, req.body);
};

function logError(err: Error): void {
  console.error("Agent request failed:", err);
}
