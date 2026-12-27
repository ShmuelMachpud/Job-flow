import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type { Goal, GoalInput } from '../types/goals.types.ts'

const BASE_URL = '/api/goals'

export async function fetchGoals(signal?: AbortSignal): Promise<Goal[]> {
  const body = await requestJson<{ goals: Goal[] }>('GET', BASE_URL, { signal })
  return body.goals
}

export async function createGoal(input: GoalInput): Promise<Goal> {
  const body = await requestJson<{ goal: Goal }>('POST', BASE_URL, { body: input })
  return body.goal
}

export async function updateGoal(id: number, input: GoalInput): Promise<Goal> {
  const body = await requestJson<{ goal: Goal }>('PUT', `${BASE_URL}/${id}`, { body: input })
  return body.goal
}

export async function deleteGoal(id: number): Promise<void> {
  await requestDelete(`${BASE_URL}/${id}`)
}
