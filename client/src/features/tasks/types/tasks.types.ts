import type { EventType } from '../../timeline/types/timeline.types.ts'

export interface TaskInput {
  title: string
  // YYYY-MM-DD
  dueDate: string
  // HH:MM, or null for any time that day
  dueTime: string | null
  // A message that is ready to be copied and sent
  messageText: string | null
  // A task belongs to a job, to a contact or to neither, and never to both
  jobId: number | null
  contactId: number | null
}

export interface Task extends TaskInput {
  id: number
  jobRole: string | null
  // The job's workplace
  jobCompanyName: string | null
  jobViaCompanyName: string | null
  // The contact of the task's job
  jobContactId: number | null
  // The task's own contact, or its job's
  contactName: string | null
  contactCompanyName: string | null
  // What the task follows: its job's stage, or the last event of its own contact
  lastEventType: EventType | null
  lastEventDate: string | null
  // The day it was done, or null while it is open
  doneDate: string | null
}

// The job or the contact that a task belongs to
export interface TaskLink {
  type: 'job' | 'contact'
  id: number
  name: string
}
