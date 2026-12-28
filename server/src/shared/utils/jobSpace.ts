// Job Space (jobs.ti-space.com) is a board of jobs collected from the companies' own sites. A job there has no
// publisher, and is applied for on the company's site.

export const JOB_SPACE_NAME = "Job Space";
const JOB_SPACE_HOST = "jobs.ti-space.com";

// The links to its jobs carry details that change with each visit. Without them, the same job always has the
// same link. Any other link stays as it is.
export function cleanJobSpaceUrl(url: string): string {
  if (!isJobSpaceUrl(url)) return url;
  const path = /^\/jobs\/\d+(?=\/?$)/.exec(new URL(url).pathname)?.[0];
  return path ? `https://${JOB_SPACE_HOST}${path}` : url;
}

export function isJobSpaceUrl(url: string | null): boolean {
  return url !== null && URL.canParse(url) && new URL(url).hostname === JOB_SPACE_HOST;
}

// However the name is written, such as "jobspace"
export function isJobSpaceName(name: string): boolean {
  return name.toLowerCase().replace(/[\s-]/g, "") === "jobspace";
}
