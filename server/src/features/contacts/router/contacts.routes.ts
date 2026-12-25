import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import {
  createContact,
  deleteContact,
  getContactById,
  getContacts,
  updateContact,
} from "../controller/contacts.controller.js";

export const contactsRouter = Router();

contactsRouter.use(requireAuth);

contactsRouter.get("/", getContacts);
contactsRouter.post("/", createContact);
contactsRouter.get("/:id", getContactById);
contactsRouter.put("/:id", updateContact);
contactsRouter.delete("/:id", deleteContact);
