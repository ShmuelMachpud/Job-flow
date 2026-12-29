import type { GoalAction, GoalPeriod } from '../types/goals.types.ts'

export const GOAL_ACTION_LABELS: Record<GoalAction, string> = {
  cv_sent: 'שליחת קו"ח',
  message_sent: 'שליחת הודעות',
  recruiter_call: 'שיחות עם מגייסים',
  interview: 'ראיונות',
}

export const GOAL_PERIOD_LABELS: Record<GoalPeriod, string> = {
  day: 'כל יום',
  week: 'כל שבוע, מיום ראשון',
}

export const PREVIOUS_PERIOD_LABELS: Record<GoalPeriod, string> = {
  day: 'אתמול',
  week: 'שבוע שעבר',
}

export const CURRENT_PERIOD_LABELS: Record<GoalPeriod, string> = {
  day: 'היום',
  week: 'השבוע',
}
