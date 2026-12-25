import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import * as jobsApi from '../api/jobs.api.ts'
import type { Job, NewJobInput } from '../types/jobs.types.ts'

// Sorts after every real date
const NO_DATE = '9999-12-31'

const collectionApi: CollectionApi<Job, NewJobInput> = {
  fetchAll: jobsApi.fetchJobs,
  create: jobsApi.createJob,
  update: jobsApi.updateJob,
  remove: jobsApi.deleteJob,
  // The nearest follow-up first, then the newest job
  compare: (a, b) =>
    (a.followUpDate ?? NO_DATE).localeCompare(b.followUpDate ?? NO_DATE) || b.id - a.id,
}

export function useJobs() {
  return useCollection(collectionApi)
}
