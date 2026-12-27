import type { Queryable } from "../../../shared/db/db.js";
import { raiseLinkedinStatus, resetLinkedinStatus } from "../../contacts/dal/contacts.dal.js";
import type { LinkedinStatus } from "../../contacts/types/contacts.types.js";
import type { ConnectionEventType, TimelineEvent } from "../types/timeline.types.js";
import { isConnectionEvent } from "../utils/connectionEvent.js";

// Keep the contact's LinkedIn status in step with the connection events. The other events do nothing here.

const STATUSES: Record<ConnectionEventType, LinkedinStatus> = {
  connection_requested: "requested",
  connection_accepted: "connected",
};

export async function applyConnectionEvent(
  db: Queryable,
  userId: number,
  { type, contactId }: TimelineEvent,
): Promise<void> {
  if (contactId === null || !isConnectionEvent(type)) return;
  await raiseLinkedinStatus(db, userId, contactId, STATUSES[type]);
}

// After the event was deleted or changed.
export async function revertConnectionEvent(
  db: Queryable,
  userId: number,
  { type, contactId }: TimelineEvent,
): Promise<void> {
  if (contactId === null || !isConnectionEvent(type)) return;
  await resetLinkedinStatus(db, userId, contactId, STATUSES[type]);
}
