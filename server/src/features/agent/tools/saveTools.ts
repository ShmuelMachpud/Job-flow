import type { McpServer } from "@modelcontextprotocol/server";
import { addNewTask, recordEvent } from "../service/agentActivity.service.js";
import { addContact, addJob, savePublication } from "../service/agentSave.service.js";
import {
  addJobSchema,
  newContactSchema,
  newEventSchema,
  newPublicationSchema,
  newTaskSchema,
} from "../types/agent.types.js";
import { toToolResult } from "../utils/toolResult.js";

// These only add, and never change what is already there.
const annotations = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };

export function registerSaveTools(server: McpServer, userId: number): void {
  server.registerTool(
    "save_publication",
    {
      title: "שמירת פרסום",
      description:
        "Saves a post or an ad in one call, with its platform, publisher, contact, companies and jobs, all linked together. " +
        "Platforms and companies are matched by name, or added. Send an existing contact by id, and a new one with all the " +
        "details that the post gives. Refuses what already exists. Leave out what the post does not say.",
      inputSchema: newPublicationSchema,
      annotations,
    },
    (input) => toToolResult(() => savePublication(userId, input)),
  );

  server.registerTool(
    "add_job",
    {
      title: "הוספת משרה",
      description:
        "Adds one job: to a publication that is already saved, or on its own when it was not published anywhere, such as a " +
        "job that a friend told about. For a new post or ad, use save_publication.",
      inputSchema: addJobSchema,
      annotations,
    },
    (input) => toToolResult(() => addJob(userId, input)),
  );

  server.registerTool(
    "add_contact",
    {
      title: "הוספת איש קשר",
      description: "Adds a person who is not from a publication, and their company.",
      inputSchema: newContactSchema,
      annotations,
    },
    (input) => toToolResult(() => addContact(userId, input)),
  );

  server.registerTool(
    "record_event",
    {
      title: "רישום בציר הזמן",
      description:
        "Records something that happened with a job or a contact: a CV that is ready, a CV, a message or a LinkedIn " +
        "connection request that the user sent, an answer, a call, an interview, a rejection. This is how a job's stage changes. Only records: nothing is sent.",
      inputSchema: newEventSchema,
      annotations,
    },
    (input) => toToolResult(() => recordEvent(userId, input)),
  );

  server.registerTool(
    "add_task",
    {
      title: "הוספת משימה",
      description: "Adds something that the user has to do by a date, such as writing to a recruiter. " +
        "Link it to the job that it is about.",
      inputSchema: newTaskSchema,
      annotations,
    },
    (input) => toToolResult(() => addNewTask(userId, input)),
  );
}
