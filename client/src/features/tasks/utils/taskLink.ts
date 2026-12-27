import type { Task, TaskLink } from '../types/tasks.types.ts'

export function getTaskLink(task: Task): TaskLink | null {
  if (task.jobId !== null) return { type: 'job', id: task.jobId, name: task.jobRole ?? '' }
  if (task.contactId !== null) {
    return { type: 'contact', id: task.contactId, name: task.contactName ?? '' }
  }
  return null
}

// A contact's tasks include the ones of the contact's jobs
export function belongsTo(task: Task, { type, id }: Pick<TaskLink, 'type' | 'id'>): boolean {
  return type === 'job' ? task.jobId === id : task.contactId === id || task.jobContactId === id
}
