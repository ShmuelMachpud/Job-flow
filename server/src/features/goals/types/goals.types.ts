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

// A day or a week that is over.
export interface PastPeriod {
  // The day, or the week's Sunday, as YYYY-MM-DD.
  startDate: string;
  // The target at the time.
  target: number;
  done: number;
}

export interface Goal extends GoalInput {
  id: number;
  platformName: string | null;
  // How many times it was done in the current day or week.
  done: number;
  // The last ones since the goal was added, the newest first.
  history: PastPeriod[];
}
