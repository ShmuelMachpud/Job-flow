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
  // The contact of the task's job
  jobContactId: number | null
  // The task's own contact, or its job's
  contactName: string | null
  // The day it was done, or null while it is open
  doneDate: string | null
}

// The job or the contact that a task belongs to
export interface TaskLink {
  type: 'job' | 'contact'
  id: number
  name: string
}
