// Job Space (jobs.ti-space.com) is a board of jobs collected from the companies' own sites. A job there has no
// publisher, and is applied for on the company's site. The server has the same rules.

export const JOB_SPACE_NAME = 'Job Space'
const JOB_SPACE_HOST = 'jobs.ti-space.com'

// The links to its jobs carry details that change with each visit. Without them, the same job always has the
// same link. Any other link stays as it is.
export function cleanJobSpaceUrl(url: string): string {
  const { hostname, pathname } = new URL(url)
  const path = hostname === JOB_SPACE_HOST && /^\/jobs\/\d+(?=\/?$)/.exec(pathname)?.[0]
  return path ? `https://${JOB_SPACE_HOST}${path}` : url
}

export function isJobSpace({ name, url }: { name: string; url?: string | null }): boolean {
  return (
    // However the name is written, such as "jobspace"
    name.toLowerCase().replace(/[\s-]/g, '') === 'jobspace' ||
    (!!url && URL.canParse(url) && new URL(url).hostname === JOB_SPACE_HOST)
  )
}
