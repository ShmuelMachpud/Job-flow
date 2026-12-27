import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import * as goalsApi from '../api/goals.api.ts'
import type { Goal, GoalInput } from '../types/goals.types.ts'

const collectionApi: CollectionApi<Goal, GoalInput> = {
  fetchAll: goalsApi.fetchGoals,
  create: goalsApi.createGoal,
  update: goalsApi.updateGoal,
  remove: goalsApi.deleteGoal,
  // Daily before weekly
  compare: (a, b) => a.period.localeCompare(b.period) || a.id - b.id,
}

export function useGoals() {
  return useCollection(collectionApi)
}
