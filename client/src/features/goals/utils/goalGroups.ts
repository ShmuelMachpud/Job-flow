import { groupBy } from '../../../shared/utils/groupBy.ts'
import { addDays } from '../../../shared/utils/date.ts'
import type { Goal, GoalAction, GoalPeriod } from '../types/goals.types.ts'

interface GoalPart {
  id: number
  platformName: string | null
  target: number
  done: number
}

// All the goals of a group in one day or week
export interface GroupPeriod {
  startDate: string
  target: number
  done: number
  // What is done beyond one goal does not make up for another
  percent: number
  parts: GoalPart[]
}

// The same thing to do on several platforms
export interface GoalGroup {
  key: string
  action: GoalAction
  period: GoalPeriod
  goals: Goal[]
  current: Omit<GroupPeriod, 'startDate'>
  // The newest first
  history: GroupPeriod[]
}

export function getPercent({ done, target }: Pick<GoalPart, 'done' | 'target'>): number {
  return Math.min(100, (done / target) * 100)
}

function sumParts(parts: GoalPart[]): Omit<GroupPeriod, 'startDate'> {
  const sum = (getValue: (part: GoalPart) => number) =>
    parts.reduce((total, part) => total + getValue(part), 0)
  const target = sum((part) => part.target)
  return {
    target,
    done: sum((part) => part.done),
    percent: (sum((part) => Math.min(part.done, part.target)) / target) * 100,
    parts,
  }
}

function toHistory(goals: Goal[]): GroupPeriod[] {
  const byDate = groupBy(
    goals.flatMap(({ id, platformName, history }) =>
      history.map((past) => ({ id, platformName, ...past })),
    ),
    ({ startDate }) => startDate,
  )
  return [...byDate]
    .map(([startDate, parts]) => ({ startDate, ...sumParts(parts) }))
    .toSorted((a, b) => b.startDate.localeCompare(a.startDate))
}

export function groupGoals(goals: Goal[]): GoalGroup[] {
  // A goal for every platform already counts what the goals of one platform do, so it stays alone
  const groups = groupBy(goals, ({ id, action, period, platformId }) =>
    platformId === null ? String(id) : `${action}-${period}`,
  )
  return [...groups].map(([key, items]) => ({
    key,
    action: items[0].action,
    period: items[0].period,
    goals: items,
    current: sumParts(items),
    history: toHistory(items),
  }))
}

// The start of the last days or weeks, the current one last
export function getLastPeriods(period: GoalPeriod, count: number): string[] {
  const start = period === 'day' ? 0 : -new Date().getDay()
  const days = period === 'day' ? 1 : 7
  return Array.from({ length: count }, (_, index) => addDays(start - (count - 1 - index) * days))
}
