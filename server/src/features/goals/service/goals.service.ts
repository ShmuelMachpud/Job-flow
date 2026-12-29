import { withTransaction } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { isOwnPlatform } from "../../platforms/service/platforms.service.js";
import {
  deleteGoal,
  deleteGoalTargets,
  findGoal,
  findGoals,
  insertGoal,
  saveGoalTarget,
  updateGoal,
} from "../dal/goals.dal.js";
import type { Goal, GoalInput } from "../types/goals.types.js";

export function listGoals(userId: number): Promise<Goal[]> {
  return findGoals(userId);
}

export async function addGoal(userId: number, input: GoalInput): Promise<Goal> {
  await checkPlatform(userId, input.platformId);
  const id = await withTransaction(async (client) => {
    const goalId = await insertGoal(client, userId, input);
    await saveGoalTarget(client, goalId, input.target);
    return goalId;
  });
  return getGoal(userId, id);
}

export async function editGoal(userId: number, id: number, input: GoalInput): Promise<Goal> {
  await checkPlatform(userId, input.platformId);
  await withTransaction(async (client) => {
    const old = await updateGoal(client, userId, id, input);
    if (!old) return;
    // The old targets were for something else to do
    if (!isSameAction(old, input)) await deleteGoalTargets(client, id);
    await saveGoalTarget(client, id, input.target);
  });
  return getGoal(userId, id);
}

export async function removeGoal(userId: number, id: number): Promise<void> {
  if (!(await deleteGoal(userId, id))) throw new HttpError(404, "Goal not found");
}

function isSameAction(a: GoalInput, b: GoalInput): boolean {
  return a.action === b.action && a.period === b.period && a.platformId === b.platformId;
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
