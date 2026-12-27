import type { McpServer } from "@modelcontextprotocol/server";
import { getOverview, getRecord, searchRecords } from "../service/agentRead.service.js";
import { recordSchema, searchSchema } from "../types/agent.types.js";
import { toToolResult } from "../utils/toolResult.js";

const annotations = { readOnlyHint: true, openWorldHint: false };

export function registerReadTools(server: McpServer, userId: number): void {
  server.registerTool(
    "get_overview",
    {
      title: "סקירה כללית",
      description:
        "Today's date, the user's platforms and CVs, open jobs with their stage, open tasks, and contacts " +
        "whose LinkedIn link is missing. Call it once before saving, and to answer what is open or what to do next.",
      annotations,
    },
    () => toToolResult(() => getOverview(userId)),
  );

  server.registerTool(
    "search_records",
    {
      title: "חיפוש",
      description:
        "Finds jobs, publications, contacts and companies. Call it before saving anything, to use what already exists.",
      inputSchema: searchSchema,
      annotations,
    },
    ({ terms }) => toToolResult(() => searchRecords(userId, terms)),
  );

  server.registerTool(
    "get_record",
    {
      title: "פתיחת רשומה",
      description:
        "Everything about one job, publication or contact, with the timeline and tasks of a job or a contact.",
      inputSchema: recordSchema,
      annotations,
    },
    (record) => toToolResult(() => getRecord(userId, record)),
  );
}
