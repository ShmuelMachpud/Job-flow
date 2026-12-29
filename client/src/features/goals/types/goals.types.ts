export type GoalAction = 'cv_sent' | 'message_sent' | 'recruiter_call' | 'interview'
export type GoalPeriod = 'day' | 'week'

export interface GoalInput {
  // What to do, counted from the timeline. A message includes follow-up messages
  action: GoalAction
  // How many times in each period
  target: number
  period: GoalPeriod
  // null counts every platform
  platformId: number | null
}

// A day or a week that is over
export interface PastPeriod {
  // The day, or the week's Sunday
  startDate: string
  // The target at the time
  target: number
  done: number
}

export interface Goal extends GoalInput {
  id: number
  platformName: string | null
  // How many times it was done in the current day or week
  done: number
  // The last ones since the goal was added, the newest first
  history: PastPeriod[]
}
