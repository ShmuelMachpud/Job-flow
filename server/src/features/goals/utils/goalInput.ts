import {
  readChoice,
  readOptionalId,
  readPositiveInteger,
  toInputFields,
} from "../../../shared/utils/inputFields.js";
import { GOAL_ACTIONS, GOAL_PERIODS, type GoalInput } from "../types/goals.types.js";

const MAX_TARGET = 1000;

export function parseGoalInput(body: unknown): GoalInput {
  const fields = toInputFields(body);
  return {
    action: readChoice(fields, "action", GOAL_ACTIONS),
    target: readPositiveInteger(fields, "target", MAX_TARGET),
    period: readChoice(fields, "period", GOAL_PERIODS),
    platformId: readOptionalId(fields, "platformId"),
  };
}
