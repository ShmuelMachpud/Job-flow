import type { McpServer } from "@modelcontextprotocol/server";
import { startCvUpload } from "../service/agentCv.service.js";
import { newCvSchema } from "../types/agent.types.js";
import { toToolResult } from "../utils/toolResult.js";

export function registerCvTools(server: McpServer, userId: number, connectionId: number): void {
  server.registerTool(
    "add_cv",
    {
      title: "העלאת קורות חיים",
      description:
        "Adds a CV file that you have in this chat, such as one that you wrote or that the user attached, as a new version. " +
        "Answers with a command that uploads it, to run in your code environment. Never replaces an existing version.",
      inputSchema: newCvSchema,
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    (input) => toToolResult(() => startCvUpload(userId, connectionId, input)),
  );
}
