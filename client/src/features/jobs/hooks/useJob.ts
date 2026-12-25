import { useEffect, useState } from 'react'
import * as jobsApi from '../api/jobs.api.ts'
import type { Job, JobInput } from '../types/jobs.types.ts'

type JobState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'ready'; job: Job }

async function loadJob(id: string, signal?: AbortSignal): Promise<JobState> {
  try {
    return { status: 'ready', job: await jobsApi.fetchJob(id, signal) }
  } catch (error) {
    return { status: 'error', error }
  }
}

// id comes from the page's address, so it may not match a job
export function useJob(id: string) {
  const [state, setState] = useState<JobState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    void loadJob(id, controller.signal).then((next) => {
      if (!controller.signal.aborted) setState(next)
    })
    return () => controller.abort()
  }, [id])

  // Loads the job again while the page stays as it is
  const refresh = async () => setState(await loadJob(id))

  const retry = async () => {
    setState({ status: 'loading' })
    await refresh()
  }

  const edit = async (jobId: number, input: JobInput) => {
    const job = await jobsApi.updateJob(jobId, input)
    setState({ status: 'ready', job })
  }

  return { state, retry, refresh, edit }
}
