import { groupBy } from '../../../shared/utils/groupBy.ts'
import {
  addDays,
  formatDate,
  formatDayAndMonth,
  formatDayName,
  getToday,
  getTomorrow,
} from '../../../shared/utils/date.ts'
import { CLOSED_STAGES } from '../../timeline/types/timeline.types.ts'
import type { Task } from '../types/tasks.types.ts'

export interface TaskGroup {
  title: string
  tasks: Task[]
  // The title already says the date of all of them
  sameDay?: boolean
  // Something small beside the title
  note?: string
  late?: boolean
  // What to say when there are no tasks
  emptyText?: string
}

export function formatDueDate(date: string): string {
  const today = getToday()
  if (date < today) return `באיחור מ-${formatDate(date)}`
  if (date === today) return 'היום'
  return date === getTomorrow() ? 'מחר' : formatDate(date)
}

// Whether the task's job is closed. The last event of a task with a job is the job's stage
export function isOfClosedJob({ jobId, lastEventType }: Task): boolean {
  return jobId !== null && CLOSED_STAGES.some((stage) => stage === lastEventType)
}

// Today's tasks and the late ones
export function isDue(task: Task): boolean {
  return task.doneDate === null && task.dueDate <= getToday() && !isOfClosedJob(task)
}

// The open tasks by when to do them, without the empty groups
export function groupOpenTasks(tasks: Task[]): TaskGroup[] {
  const today = getToday()
  const tomorrow = getTomorrow()
  const weekEnd = addDays(7)
  const open = tasks.filter((task) => task.doneDate === null)
  return [
    { title: 'באיחור', tasks: open.filter((task) => task.dueDate < today) },
    {
      title: 'היום',
      tasks: open.filter((task) => task.dueDate === today),
      sameDay: true,
    },
    { title: 'מחר', tasks: open.filter((task) => task.dueDate === tomorrow), sameDay: true },
    {
      title: 'ב-7 הימים הקרובים',
      tasks: open.filter((task) => task.dueDate > tomorrow && task.dueDate <= weekEnd),
    },
    { title: 'בהמשך', tasks: open.filter((task) => task.dueDate > weekEnd) },
  ].filter((group) => group.tasks.length > 0)
}

// The open tasks as a diary: the late ones, today also without tasks, and every other day that has tasks
export function groupTasksByDay(tasks: Task[]): TaskGroup[] {
  const today = getToday()
  const open = tasks.filter((task) => task.doneDate === null)
  const late = open.filter((task) => task.dueDate < today)
  const days = groupBy(
    open.filter((task) => task.dueDate > today),
    (task) => task.dueDate,
  )
  return [
    ...(late.length > 0 ? [{ title: 'באיחור', tasks: late, late: true }] : []),
    {
      title: 'היום',
      note: formatDayAndMonth(today),
      tasks: open.filter((task) => task.dueDate === today),
      sameDay: true,
      emptyText: late.length > 0 ? 'אין עוד משימות להיום' : 'אין משימות להיום',
    },
    ...[...days]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([date, dayTasks]) => ({
        title: date === getTomorrow() ? 'מחר' : formatDayName(date),
        note: formatDayAndMonth(date),
        tasks: dayTasks,
        sameDay: true,
      })),
  ]
}

// The days that an open task can be moved to in one press
export function getMoveOptions({ dueDate }: Task): { label: string; date: string }[] {
  return [
    { label: 'העברה להיום', date: getToday() },
    { label: 'העברה למחר', date: getTomorrow() },
    { label: 'העברה לעוד שבוע', date: addDays(7) },
  ].filter(({ date }) => date !== dueDate)
}
