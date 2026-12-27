import { createContext, useContext, useEffect } from 'react'
import { isDue } from '../utils/taskDates.ts'
import type { useTaskCollection } from './useTaskCollection.ts'

export const TasksContext = createContext<ReturnType<typeof useTaskCollection> | null>(null)

export function useTasks() {
  const tasks = useContext(TasksContext)
  if (!tasks) throw new Error('useTasks needs a TasksProvider')
  return tasks
}

// Loads the tasks again when the component appears, because other pages can change what they show
export function useFreshTasks() {
  const tasks = useTasks()
  const { refresh } = tasks

  useEffect(() => {
    void refresh()
    // Only once: refresh is a new function on every render
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])

  return tasks
}

// How many tasks are waiting today, with the late ones
export function useDueTaskCount(): number {
  const { state } = useTasks()
  return state.status === 'ready' ? state.items.filter(isDue).length : 0
}
