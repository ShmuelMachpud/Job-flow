import { McpServer } from "@modelcontextprotocol/server";
import type { AgentIdentity } from "../../agent-access/types/agentAccess.types.js";
import { getInstructions } from "../utils/instructions.js";
import { registerCvTools } from "./cvTools.js";
import { registerReadTools } from "./readTools.js";
import { registerSaveTools } from "./saveTools.js";
import { registerUpdateTools } from "./updateTools.js";

// What an agent can do for one user. There is no tool that deletes.
export function createAgentServer({ userId, connectionId }: AgentIdentity): McpServer {
  const server = new McpServer(
    { name: "job-flow", title: "Job-flow", version: "1.0.0" },
    { instructions: getInstructions() },
  );
  registerReadTools(server, userId);
  registerSaveTools(server, userId);
  registerUpdateTools(server, userId);
  registerCvTools(server, userId, connectionId);
  return server;
}
