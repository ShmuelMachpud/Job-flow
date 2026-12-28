// Job boards that are known by name. Everything that is true for any job board is not here. The client has the same
// list.

interface JobBoard {
  host: string;
  // How its name may be written, in lower case and without spaces or hyphens.
  names: string[];
  // Finds the job's number in a link to a job.
  findJobId: (url: URL) => string | undefined;
  jobUrl: string;
  // Jobs are applied for on the board itself, and not on the company's site.
  appliesOnBoard?: boolean;
}

const JOB_BOARDS: JobBoard[] = [
  {
    host: "jobs.ti-space.com",
    names: ["jobspace"],
    findJobId: ({ pathname }) => /^\/jobs\/(\d+)\/?$/.exec(pathname)?.[1],
    jobUrl: "https://jobs.ti-space.com/jobs/",
  },
  {
    host: "hiremetech.com",
    names: ["hiremetech", "hireme"],
    // The site adds the language and the country, such as /he-il
    findJobId: ({ pathname }) =>
      /^(?:\/[a-z]{2}-[a-z]{2})?\/job\/(\d+)\/?$/i.exec(pathname)?.[1],
    jobUrl: "https://hiremetech.com/job/",
  },
  {
    host: "alljobs.co.il",
    names: ["alljobs", "alljobs.co.il", "אולג'ובס"],
    // A phone gets another link to the same job, with the number in the path
    findJobId: ({ pathname, search }) =>
      /^\/m\/p\/jobs\/(\d+)\/?$/i.exec(pathname)?.[1] ??
      (/^\/search\/uploadsingle\.aspx$/i.test(pathname)
        ? /[?&]jobid=(\d+)(?:&|$)/i.exec(search)?.[1]
        : undefined),
    jobUrl: "https://www.alljobs.co.il/Search/UploadSingle.aspx?JobID=",
    appliesOnBoard: true,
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

// The link to apply for the job of this link, when that is on the board itself. Null for any other link.
export function getBoardApplyUrl(url: string | null): string | null {
  const found = url === null ? null : findBoardJob(url);
  return found?.board.appliesOnBoard ? found.url : null;
}

function getJobPageUrl(url: string): string | null {
  return findBoardJob(url)?.url ?? null;
}

function findBoardJob(url: string): { board: JobBoard; url: string } | null {
  if (!URL.canParse(url)) return null;
  const parsed = new URL(url);
  const board = JOB_BOARDS.find(({ host }) => host === parsed.hostname.replace(/^www\./, ""));
  const id = board?.findJobId(parsed);
  return board && id ? { board, url: board.jobUrl + id } : null;
}

// The site of the board with this name, or null when it is not a known one.
export function getJobBoardHost(name: string): string | null {
  const plainName = name.toLowerCase().replace(/[\s-]/g, "");
  return JOB_BOARDS.find(({ names }) => names.includes(plainName))?.host ?? null;
}
