import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type { TimelineEventInput } from '../../timeline/types/timeline.types.ts'
import type { Task, TaskInput } from '../types/tasks.types.ts'

const BASE_URL = '/api/tasks'

export async function fetchTasks(signal?: AbortSignal): Promise<Task[]> {
  const body = await requestJson<{ tasks: Task[] }>('GET', BASE_URL, { signal })
  return body.tasks
}

export async function createTask(input: TaskInput): Promise<Task> {
  const body = await requestJson<{ task: Task }>('POST', BASE_URL, { body: input })
  return body.task
}

export async function updateTask(id: number, input: TaskInput): Promise<Task> {
  const body = await requestJson<{ task: Task }>('PUT', `${BASE_URL}/${id}`, { body: input })
  return body.task
}

// The event is recorded in the timeline of the task's job or contact
export async function completeTask(id: number, event: TimelineEventInput | null): Promise<Task> {
  const body = await requestJson<{ task: Task }>('POST', `${BASE_URL}/${id}/done`, {
    body: { event },
  })
  return body.task
}

export async function reopenTask(id: number): Promise<Task> {
  const body = await requestJson<{ task: Task }>('POST', `${BASE_URL}/${id}/reopen`)
  return body.task
}

export async function deleteTask(id: number): Promise<void> {
  await requestDelete(`${BASE_URL}/${id}`)
}
