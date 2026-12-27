import { McpServer } from "@modelcontextprotocol/server";
import { getInstructions } from "../utils/instructions.js";
import { registerReadTools } from "./readTools.js";
import { registerSaveTools } from "./saveTools.js";
import { registerUpdateTools } from "./updateTools.js";

// What an agent can do for one user. There is no tool that deletes.
export function createAgentServer(userId: number): McpServer {
  const server = new McpServer(
    { name: "job-flow", title: "Job-flow", version: "1.0.0" },
    { instructions: getInstructions() },
  );
  registerReadTools(server, userId);
  registerSaveTools(server, userId);
  registerUpdateTools(server, userId);
  return server;
}
