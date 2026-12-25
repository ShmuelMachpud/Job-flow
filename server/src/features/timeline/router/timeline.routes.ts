import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import {
  createContactEvent,
  createJobEvent,
  deleteEvent,
  getContactEvents,
  getJobEvents,
  updateEvent,
} from "../controller/timeline.controller.js";

export const timelineRouter = Router();

timelineRouter.use(requireAuth);

timelineRouter.get("/contacts/:contactId", getContactEvents);
timelineRouter.post("/contacts/:contactId", createContactEvent);
timelineRouter.get("/jobs/:jobId", getJobEvents);
timelineRouter.post("/jobs/:jobId", createJobEvent);
timelineRouter.put("/:id", updateEvent);
timelineRouter.delete("/:id", deleteEvent);
