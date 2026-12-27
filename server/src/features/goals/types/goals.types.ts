export const GOAL_ACTIONS = ["cv_sent", "message_sent", "recruiter_call", "interview"] as const;
export type GoalAction = (typeof GOAL_ACTIONS)[number];

export const GOAL_PERIODS = ["day", "week"] as const;
export type GoalPeriod = (typeof GOAL_PERIODS)[number];

export interface GoalInput {
  // What to do, counted from the timeline. A message includes follow-up messages.
  action: GoalAction;
  // How many times in each period.
  target: number;
  period: GoalPeriod;
  // null counts every platform.
  platformId: number | null;
}

export interface Goal extends GoalInput {
  id: number;
  platformName: string | null;
  // How many times it was done in the current day or week.
  done: number;
}
