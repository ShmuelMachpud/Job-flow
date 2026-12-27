import type { RequestHandler } from "express";
import { toInputFields } from "../../../shared/utils/inputFields.js";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import {
  addTask,
  completeTask,
  editTask,
  listTasks,
  removeTask,
  reopenTask,
} from "../service/tasks.service.js";
import { parseTaskInput } from "../utils/taskInput.js";

export const getTasks: RequestHandler = async (_req, res) => {
  const tasks = await listTasks(getAuthenticatedUser(res).id);
  res.json({ tasks });
};

export const createTask: RequestHandler = async (req, res) => {
  const input = parseTaskInput(req.body);
  const task = await addTask(getAuthenticatedUser(res).id, input);
  res.status(201).json({ task });
};

export const updateTask: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const input = parseTaskInput(req.body);
  const task = await editTask(getAuthenticatedUser(res).id, id, input);
  res.json({ task });
};

export const markDone: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const { event } = toInputFields(req.body);
  const task = await completeTask(getAuthenticatedUser(res).id, id, event);
  res.json({ task });
};

export const markOpen: RequestHandler = async (req, res) => {
  const task = await reopenTask(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.json({ task });
};

export const deleteTask: RequestHandler = async (req, res) => {
  await removeTask(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};
