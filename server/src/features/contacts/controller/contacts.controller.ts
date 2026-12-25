import type { RequestHandler } from "express";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import {
  addContact,
  editContact,
  getContact,
  listContacts,
  removeContact,
} from "../service/contacts.service.js";
import { parseContactInput } from "../utils/contactInput.js";

export const getContacts: RequestHandler = async (_req, res) => {
  const contacts = await listContacts(getAuthenticatedUser(res).id);
  res.json({ contacts });
};

export const getContactById: RequestHandler = async (req, res) => {
  const contact = await getContact(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.json({ contact });
};

export const createContact: RequestHandler = async (req, res) => {
  const input = parseContactInput(req.body);
  const contact = await addContact(getAuthenticatedUser(res).id, input);
  res.status(201).json({ contact });
};

export const updateContact: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const input = parseContactInput(req.body);
  const contact = await editContact(getAuthenticatedUser(res).id, id, input);
  res.json({ contact });
};

export const deleteContact: RequestHandler = async (req, res) => {
  await removeContact(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};
