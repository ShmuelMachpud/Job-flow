import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import {
  createContactEvent,
  deleteEvent,
  getContactEvents,
  updateEvent,
} from "../controller/timeline.controller.js";

export const timelineRouter = Router();

timelineRouter.use(requireAuth);

timelineRouter.get("/contacts/:contactId", getContactEvents);
timelineRouter.post("/contacts/:contactId", createContactEvent);
timelineRouter.put("/:id", updateEvent);
timelineRouter.delete("/:id", deleteEvent);
