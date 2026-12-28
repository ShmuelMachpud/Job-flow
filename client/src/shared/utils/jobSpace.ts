// Job Space (jobs.ti-space.com) is a job board. The server cleans its links in the same way.

const JOB_SPACE_HOST = 'jobs.ti-space.com'

// The links to its jobs carry details that change with each visit. Without them, the same job always has the
// same link. Any other link stays as it is.
export function cleanJobSpaceUrl(url: string): string {
  const { hostname, pathname } = new URL(url)
  const path = hostname === JOB_SPACE_HOST && /^\/jobs\/\d+(?=\/?$)/.exec(pathname)?.[0]
  return path ? `https://${JOB_SPACE_HOST}${path}` : url
}
