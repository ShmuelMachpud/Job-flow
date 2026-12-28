import { useListParam } from '../../../shared/hooks/useListParam.ts'
import { parseSort, toggleSort, toSortText } from '../../../shared/utils/sort.ts'
import { JOB_STAGE_LABELS } from '../../timeline/utils/eventLabels.ts'
import type { JobStage } from '../../timeline/types/timeline.types.ts'
import type { Job } from '../types/jobs.types.ts'
import { isFitFilterValue, NOT_APPLIED_LABEL, type FitFilterValue } from '../utils/jobLabels.ts'
import {
  DEFAULT_JOB_SORT,
  getPlatformKey,
  isSentFilter,
  JOB_SORT_KEYS,
  JOB_SORT_LABELS,
  matchesSent,
  sortJobs,
  type JobSortKey,
  type SentFilter,
} from '../utils/jobTable.ts'

// none is for the jobs that the user has not applied to
export type StageFilter = JobStage | 'none' | 'all'

const STAGE_FILTER_LABELS: Record<StageFilter, string> = {
  all: 'הכול',
  none: NOT_APPLIED_LABEL,
  ...JOB_STAGE_LABELS,
}

function isStageFilter(value: string): value is StageFilter {
  return Object.hasOwn(STAGE_FILTER_LABELS, value)
}

// How the list of jobs is filtered and sorted, kept in the page's address
export function useJobFilters() {
  const [sentParam, setSentParam] = useListParam('sent')
  const [from, setFrom] = useListParam('from')
  const [to, setTo] = useListParam('to')
  const [stageParam, setStageParam] = useListParam('stage')
  const [fitParam, setFitParam] = useListParam('fit')
  const [platformParam, setPlatformParam] = useListParam('platform')
  const [sortParam, setSortParam] = useListParam('sort')

  const sent = isSentFilter(sentParam) ? sentParam : 'all'
  const stage = isStageFilter(stageParam) ? stageParam : 'all'
  const fit = isFitFilterValue(fitParam) ? fitParam : 'all'
  const platform = platformParam || 'all'
  const sort = parseSort(sortParam, JOB_SORT_KEYS, DEFAULT_JOB_SORT)

  const setSent = (value: SentFilter) => {
    setSentParam(value === 'all' ? '' : value)
    if (value !== 'range') {
      setFrom('')
      setTo('')
    }
  }
  const setStage = (value: StageFilter) => setStageParam(value === 'all' ? '' : value)
  const setFit = (value: FitFilterValue) => setFitParam(value === 'all' ? '' : value)

  const setPlatform = (value: string) => setPlatformParam(value === 'all' ? '' : value)

  const sortText = toSortText(sort)

  // For counting the jobs of each stage
  const applyAllButStage = (jobs: Job[]) =>
    jobs.filter(
      (job) =>
        matchesSent(job, sent, from, to) &&
        (fit === 'all' || (job.fit ?? 'none') === fit) &&
        (platform === 'all' || getPlatformKey(job) === platform),
    )

  return {
    sent,
    setSent,
    from,
    setFrom,
    to,
    setTo,
    stage,
    setStage,
    fit,
    setFit,
    platform,
    setPlatform,
    sort,
    toggleSort: (key: JobSortKey) => setSortParam(toSortText(toggleSort(sort, key))),
    // Only the orders that the list of orders has
    sortText: (Object.hasOwn(JOB_SORT_LABELS, sortText)
      ? sortText
      : toSortText(DEFAULT_JOB_SORT)) as keyof typeof JOB_SORT_LABELS,
    setSortText: setSortParam,
    // Without the stage, which is always in view
    foldedCount: [sent, fit, platform].filter((value) => value !== 'all').length,
    isFiltered: sent !== 'all' || stage !== 'all' || fit !== 'all' || platform !== 'all',
    clear: () => {
      setSent('all')
      setStage('all')
      setFit('all')
      setPlatform('all')
    },
    // Only the stages that the jobs are in, and the chosen one
    getStageLabels: (jobs: Job[]) =>
      Object.fromEntries(
        Object.entries(STAGE_FILTER_LABELS).filter(
          ([option]) =>
            option === 'all' ||
            option === stage ||
            jobs.some((job) => (job.stage ?? 'none') === option),
        ),
      ) as Record<StageFilter, string>,
    // From all the jobs, so that the chosen one has a name in both tabs
    getPlatformLabels: (allJobs: Job[]): Record<string, string> => ({
      all: 'הכול',
      ...Object.fromEntries(
        allJobs.map((job) => [getPlatformKey(job), job.platformName ?? 'בלי פלטפורמה']),
      ),
    }),
    applyAllButStage,
    apply: (jobs: Job[]) =>
      sortJobs(
        applyAllButStage(jobs).filter((job) => stage === 'all' || (job.stage ?? 'none') === stage),
        sort,
      ),
  }
}
