import type { ReactNode } from 'react'
import { useTaskCollection } from '../hooks/useTaskCollection.ts'
import { TasksContext } from '../hooks/useTasks.ts'

// Holds the user's tasks for the whole app, because the navigation counts them too
export function TasksProvider({ children }: { children: ReactNode }) {
  return <TasksContext value={useTaskCollection()}>{children}</TasksContext>
}
