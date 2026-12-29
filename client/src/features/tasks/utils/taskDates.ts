import { addDays, formatDate, getToday, getTomorrow } from '../../../shared/utils/date.ts'
import { CLOSED_STAGES } from '../../timeline/types/timeline.types.ts'
import type { Task } from '../types/tasks.types.ts'

export interface TaskGroup {
  title: string
  tasks: Task[]
  // The title already says the date of all of them
  sameDay?: boolean
  // Something to do by now
  due?: boolean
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
    { title: 'באיחור', tasks: open.filter((task) => task.dueDate < today), due: true },
    {
      title: 'היום',
      tasks: open.filter((task) => task.dueDate === today),
      sameDay: true,
      due: true,
    },
    { title: 'מחר', tasks: open.filter((task) => task.dueDate === tomorrow), sameDay: true },
    {
      title: 'ב-7 הימים הקרובים',
      tasks: open.filter((task) => task.dueDate > tomorrow && task.dueDate <= weekEnd),
    },
    { title: 'אחרי זה', tasks: open.filter((task) => task.dueDate > weekEnd) },
  ].filter((group) => group.tasks.length > 0)
}

// The days that an open task can be moved to in one press
export function getMoveOptions({ dueDate }: Task): { label: string; date: string }[] {
  return [
    { label: 'העברה להיום', date: getToday() },
    { label: 'העברה למחר', date: getTomorrow() },
    { label: 'העברה לעוד שבוע', date: addDays(7) },
  ].filter(({ date }) => date !== dueDate)
}
