import type { ConnectionEventType } from "../../timeline/types/timeline.types.js";
import type { LinkedinStatus } from "../types/contacts.types.js";

// What happened when a contact's LinkedIn status changed. From not connected straight to connected is null,
// because they may have been connected for years.
export function getConnectionStep(
  before: LinkedinStatus,
  after: LinkedinStatus,
): ConnectionEventType | null {
  if (before === "not_connected" && after === "requested") return "connection_requested";
  if (before === "requested" && after === "connected") return "connection_accepted";
  return null;
}
