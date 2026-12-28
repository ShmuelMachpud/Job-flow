import type { RequestHandler } from "express";
import { readBoolean, toInputFields } from "../../../shared/utils/inputFields.js";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import {
  addContactEvent,
  addJobEvent,
  editEvent,
  listContactEvents,
  listJobEvents,
  removeEvent,
} from "../service/timeline.service.js";
import { CONTACT_EVENT_TYPES, JOB_RECORD_TYPES } from "../types/timeline.types.js";
import { parseTimelineEventInput } from "../utils/timelineEventInput.js";

export const getContactEvents: RequestHandler = async (req, res) => {
  const contactId = parseId(req.params.contactId);
  const events = await listContactEvents(getAuthenticatedUser(res).id, contactId);
  res.json({ events });
};

export const createContactEvent: RequestHandler = async (req, res) => {
  const contactId = parseId(req.params.contactId);
  const input = parseTimelineEventInput(req.body, CONTACT_EVENT_TYPES);
  const event = await addContactEvent(getAuthenticatedUser(res).id, contactId, input);
  res.status(201).json({ event });
};

export const getJobEvents: RequestHandler = async (req, res) => {
  const jobId = parseId(req.params.jobId);
  const events = await listJobEvents(getAuthenticatedUser(res).id, jobId);
  res.json({ events });
};

export const createJobEvent: RequestHandler = async (req, res) => {
  const jobId = parseId(req.params.jobId);
  const input = parseTimelineEventInput(req.body, JOB_RECORD_TYPES);
  const finishTasks = readBoolean(toInputFields(req.body), "finishTasks");
  const event = await addJobEvent(getAuthenticatedUser(res).id, jobId, input, finishTasks);
  res.status(201).json({ event });
};

export const updateEvent: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const event = await editEvent(getAuthenticatedUser(res).id, id, req.body);
  res.json({ event });
};

export const deleteEvent: RequestHandler = async (req, res) => {
  await removeEvent(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};
