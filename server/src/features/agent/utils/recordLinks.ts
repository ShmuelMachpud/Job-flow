import { config } from "../../../shared/config/config.js";

type LinkedKind = "jobs" | "publications" | "contacts" | "companies";

// The record's page in the client, for the agent to give to the user.
export function getLink(kind: LinkedKind, id: number): string {
  return `${config.publicUrl}/${kind}/${id}`;
}
