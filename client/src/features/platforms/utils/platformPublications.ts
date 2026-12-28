import { isOnPlatformSite } from '../../jobs/utils/jobPlatform.ts'
import type { Publication, PublicationJob } from '../../publications/types/publications.types.ts'
import type { Platform } from '../types/platforms.types.ts'

// The jobs of a publication that belong on the platform's page. A job board also has the jobs that are applied
// for on its site and were found elsewhere, such as in a LinkedIn post.
export function getPlatformJobs(publication: Publication, platform: Platform): PublicationJob[] {
  if (publication.platformId === platform.id) return publication.jobs
  if (platform.type !== 'job_board') return []
  return publication.jobs.filter(({ applyUrl }) => isOnPlatformSite(applyUrl, platform))
}

export function getPlatformPublications(
  publications: Publication[],
  platform: Platform,
): Publication[] {
  return publications.filter(
    (publication) =>
      publication.platformId === platform.id || getPlatformJobs(publication, platform).length > 0,
  )
}
