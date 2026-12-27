import { HttpError } from "../../../shared/errors/httpError.js";
import { isOwnPlatform } from "../../platforms/service/platforms.service.js";
import { deleteGoal, findGoal, findGoals, insertGoal, updateGoal } from "../dal/goals.dal.js";
import type { Goal, GoalInput } from "../types/goals.types.js";

export function listGoals(userId: number): Promise<Goal[]> {
  return findGoals(userId);
}

export async function addGoal(userId: number, input: GoalInput): Promise<Goal> {
  await checkPlatform(userId, input.platformId);
  return getGoal(userId, await insertGoal(userId, input));
}

export async function editGoal(userId: number, id: number, input: GoalInput): Promise<Goal> {
  await checkPlatform(userId, input.platformId);
  await updateGoal(userId, id, input);
  return getGoal(userId, id);
}

export async function removeGoal(userId: number, id: number): Promise<void> {
  if (!(await deleteGoal(userId, id))) throw new HttpError(404, "Goal not found");
}

async function getGoal(userId: number, id: number): Promise<Goal> {
  const goal = await findGoal(userId, id);
  // The same answer for a missing goal and for another user's goal.
  if (!goal) throw new HttpError(404, "Goal not found");
  return goal;
}

// The foreign key alone would accept another user's platform.
async function checkPlatform(userId: number, platformId: number | null): Promise<void> {
  if (platformId !== null && !(await isOwnPlatform(userId, platformId))) {
    throw new HttpError(400, "platformId does not match a platform");
  }
}
