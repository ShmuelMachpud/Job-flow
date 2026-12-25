import type { RequestHandler } from "express";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import {
  addContactEvent,
  editEvent,
  listContactEvents,
  removeEvent,
} from "../service/timeline.service.js";
import { parseTimelineEventInput } from "../utils/timelineEventInput.js";

export const getContactEvents: RequestHandler = async (req, res) => {
  const contactId = parseId(req.params.contactId);
  const events = await listContactEvents(getAuthenticatedUser(res).id, contactId);
  res.json({ events });
};

export const createContactEvent: RequestHandler = async (req, res) => {
  const contactId = parseId(req.params.contactId);
  const input = parseTimelineEventInput(req.body);
  const event = await addContactEvent(getAuthenticatedUser(res).id, contactId, input);
  res.status(201).json({ event });
};

export const updateEvent: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const input = parseTimelineEventInput(req.body);
  const event = await editEvent(getAuthenticatedUser(res).id, id, input);
  res.json({ event });
};

export const deleteEvent: RequestHandler = async (req, res) => {
  await removeEvent(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};
