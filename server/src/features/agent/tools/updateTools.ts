import type { McpServer } from "@modelcontextprotocol/server";
import { finishTask, updateEvent, updateTask } from "../service/agentActivity.service.js";
import {
  updateCompany,
  updateContact,
  updateJob,
  updatePublication,
} from "../service/agentUpdate.service.js";
import {
  companyChangesSchema,
  completeTaskSchema,
  contactChangesSchema,
  eventChangesSchema,
  jobChangesSchema,
  publicationChangesSchema,
  taskChangesSchema,
} from "../types/agent.types.js";
import { toToolResult } from "../utils/toolResult.js";

// These replace what the user has, so the agent's app may ask the user first.
const annotations = {
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: true,
  openWorldHint: false,
};

const PARTIAL = "Send only the fields to change. The others keep their values, and null clears a field.";

export function registerUpdateTools(server: McpServer, userId: number): void {
  server.registerTool(
    "update_publication",
    {
      title: "עדכון פרסום",
      description: `Changes a publication's own details. ${PARTIAL}`,
      inputSchema: publicationChangesSchema,
      annotations,
    },
    (input) => toToolResult(() => updatePublication(userId, input)),
  );

  server.registerTool(
    "update_job",
    {
      title: "עדכון משרה",
      description:
        `Changes a job's details. ${PARTIAL} The stage changes with record_event, and the link, text and publisher ` +
        "belong to the job's publication.",
      inputSchema: jobChangesSchema,
      annotations,
    },
    (input) => toToolResult(() => updateJob(userId, input)),
  );

  server.registerTool(
    "update_contact",
    {
      title: "עדכון איש קשר",
      description: `Changes a contact's details. ${PARTIAL} Moving linkedinStatus a step forward is also recorded in the history, as today's.`,
      inputSchema: contactChangesSchema,
      annotations,
    },
    (input) => toToolResult(() => updateContact(userId, input)),
  );

  server.registerTool(
    "update_company",
    {
      title: "עדכון חברה",
      description:
        `Changes a company's details everywhere it is used. ${PARTIAL} After saving a job, add its workplace's ` +
        "careersUrl here if it is missing and you know it for sure. The company's id is in the saved job and in " +
        "search_records.",
      inputSchema: companyChangesSchema,
      annotations,
    },
    (input) => toToolResult(() => updateCompany(userId, input)),
  );

  server.registerTool(
    "update_event",
    {
      title: "תיקון רישום בציר הזמן",
      description: `Corrects an event that was recorded wrong. ${PARTIAL}`,
      inputSchema: eventChangesSchema,
      annotations,
    },
    (input) => toToolResult(() => updateEvent(userId, input)),
  );

  server.registerTool(
    "update_task",
    {
      title: "עדכון משימה",
      description: `Changes a task, such as moving it to another date or linking it to its job. ${PARTIAL}`,
      inputSchema: taskChangesSchema,
      annotations,
    },
    (input) => toToolResult(() => updateTask(userId, input)),
  );

  server.registerTool(
    "complete_task",
    {
      title: "סימון משימה שבוצעה",
      description:
        "Marks a task as done. With an event, also records it in the timeline of the task's job or contact, so do not " +
        "record it again with record_event.",
      inputSchema: completeTaskSchema,
      annotations: { ...annotations, destructiveHint: false, idempotentHint: false },
    },
    (input) => toToolResult(() => finishTask(userId, input)),
  );
}
