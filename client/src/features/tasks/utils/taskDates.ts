import { addDays, formatDate, getToday, getTomorrow } from '../../../shared/utils/date.ts'
import type { Task } from '../types/tasks.types.ts'

export interface TaskGroup {
  title: string
  tasks: Task[]
}

export function formatDueDate(date: string): string {
  const today = getToday()
  if (date < today) return `באיחור מ-${formatDate(date)}`
  if (date === today) return 'היום'
  return date === getTomorrow() ? 'מחר' : formatDate(date)
}

// Today's tasks and the late ones
export function isDue({ doneDate, dueDate }: Task): boolean {
  return doneDate === null && dueDate <= getToday()
}

// The open tasks by when to do them, without the empty groups
export function groupOpenTasks(tasks: Task[]): TaskGroup[] {
  const today = getToday()
  const tomorrow = getTomorrow()
  const weekEnd = addDays(7)
  const open = tasks.filter((task) => task.doneDate === null)
  return [
    { title: 'באיחור', tasks: open.filter((task) => task.dueDate < today) },
    { title: 'היום', tasks: open.filter((task) => task.dueDate === today) },
    { title: 'מחר', tasks: open.filter((task) => task.dueDate === tomorrow) },
    {
      title: 'ב-7 הימים הקרובים',
      tasks: open.filter((task) => task.dueDate > tomorrow && task.dueDate <= weekEnd),
    },
    { title: 'בהמשך', tasks: open.filter((task) => task.dueDate > weekEnd) },
  ].filter((group) => group.tasks.length > 0)
}
