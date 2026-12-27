import type { RequestHandler } from "express";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import { addGoal, editGoal, listGoals, removeGoal } from "../service/goals.service.js";
import { parseGoalInput } from "../utils/goalInput.js";

export const getGoals: RequestHandler = async (_req, res) => {
  const goals = await listGoals(getAuthenticatedUser(res).id);
  res.json({ goals });
};

export const createGoal: RequestHandler = async (req, res) => {
  const input = parseGoalInput(req.body);
  const goal = await addGoal(getAuthenticatedUser(res).id, input);
  res.status(201).json({ goal });
};

export const updateGoal: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const input = parseGoalInput(req.body);
  const goal = await editGoal(getAuthenticatedUser(res).id, id, input);
  res.json({ goal });
};

export const deleteGoal: RequestHandler = async (req, res) => {
  await removeGoal(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};
