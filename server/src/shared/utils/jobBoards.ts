// Job boards that are known by name. Everything that is true for any job board is not here. The client has the same
// list.

interface JobBoard {
  host: string;
  // How its name may be written, in lower case and without spaces or hyphens.
  names: string[];
  // Finds the job's number in the path of a link to a job.
  jobPath: RegExp;
  jobUrl: string;
}

const JOB_BOARDS: JobBoard[] = [
  {
    host: "jobs.ti-space.com",
    names: ["jobspace"],
    jobPath: /^\/jobs\/(\d+)\/?$/,
    jobUrl: "https://jobs.ti-space.com/jobs/",
  },
  {
    host: "hiremetech.com",
    names: ["hiremetech", "hireme"],
    // The site adds the language and the country, such as /he-il
    jobPath: /^(?:\/[a-z]{2}-[a-z]{2})?\/job\/(\d+)\/?$/i,
    jobUrl: "https://hiremetech.com/job/",
  },
];

// The same job can have links with another language or with details that change with each visit. This gives it
// one link. Any other link stays as it is.
export function cleanJobUrl(url: string): string {
  return getJobPageUrl(url) ?? url;
}

// Whether the link is to one job on a known board, and not to a general page.
export function isJobPageUrl(url: string | null): url is string {
  return url !== null && getJobPageUrl(url) !== null;
}

function getJobPageUrl(url: string): string | null {
  if (!URL.canParse(url)) return null;
  const { hostname, pathname } = new URL(url);
  const board = JOB_BOARDS.find(({ host }) => host === hostname.replace(/^www\./, ""));
  const id = board?.jobPath.exec(pathname)?.[1];
  return board && id ? board.jobUrl + id : null;
}

// The site of the board with this name, or null when it is not a known one.
export function getJobBoardHost(name: string): string | null {
  const plainName = name.toLowerCase().replace(/[\s-]/g, "");
  return JOB_BOARDS.find(({ names }) => names.includes(plainName))?.host ?? null;
}
