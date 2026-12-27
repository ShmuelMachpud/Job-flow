import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import type { TimelineEventInput } from '../../timeline/types/timeline.types.ts'
import * as tasksApi from '../api/tasks.api.ts'
import type { Task, TaskInput } from '../types/tasks.types.ts'

const collectionApi: CollectionApi<Task, TaskInput> = {
  fetchAll: tasksApi.fetchTasks,
  create: tasksApi.createTask,
  update: tasksApi.updateTask,
  remove: tasksApi.deleteTask,
  // On each day, the ones with a time come first
  compare: (a, b) =>
    a.dueDate.localeCompare(b.dueDate) ||
    (a.dueTime ?? '24:00').localeCompare(b.dueTime ?? '24:00') ||
    a.id - b.id,
}

// Only for TasksProvider. Everything else uses useTasks, so that all of it shows the same tasks.
export function useTaskCollection() {
  const collection = useCollection(collectionApi)

  const complete = async (id: number, event: TimelineEventInput | null) => {
    collection.replace(await tasksApi.completeTask(id, event))
  }

  const reopen = async (id: number) => {
    collection.replace(await tasksApi.reopenTask(id))
  }

  return { ...collection, complete, reopen }
}
