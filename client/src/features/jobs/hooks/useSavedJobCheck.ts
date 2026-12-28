import { useState } from 'react'
import type { JobInput } from '../types/jobs.types.ts'
import { findSavedJob, type SavedJobMatch } from '../utils/savedJob.ts'
import { useJobs } from './useJobs.ts'

// Stops a new job that is already saved. A job that is only similar is saved when the user tries again.
export function useSavedJobCheck() {
  const { state } = useJobs()
  const [match, setMatch] = useState<SavedJobMatch | null>(null)

  const canSaveJob = (input: JobInput): boolean => {
    const found = findSavedJob(input, state.status === 'ready' ? state.items : [])
    setMatch(found)
    return found === null || (!found.sameLink && found.job.id === match?.job.id)
  }

  return { match, canSaveJob }
}
