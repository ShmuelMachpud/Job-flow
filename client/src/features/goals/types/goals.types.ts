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

export interface Goal extends GoalInput {
  id: number
  platformName: string | null
  // How many times it was done in the current day or week
  done: number
}
