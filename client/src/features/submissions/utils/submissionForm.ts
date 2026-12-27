import { normalizeUrl } from '../../../shared/utils/url.ts'
import type { Submission, SubmissionValues } from '../types/submissions.types.ts'

export const EMPTY_SUBMISSION: SubmissionValues = { submitMethod: '', submitTo: '' }

export function getSubmissionValues({ submitMethod, submitTo }: Submission): SubmissionValues {
  return { submitMethod: submitMethod ?? '', submitTo: submitTo ?? '' }
}

export function isValidSubmission({ submitMethod, submitTo }: SubmissionValues): boolean {
  const text = submitTo.trim()
  return submitMethod !== 'website' || text === '' || normalizeUrl(text) !== null
}

// A link that is not valid becomes null, so check it first
export function toSubmission({ submitMethod, submitTo }: SubmissionValues): Submission {
  if (submitMethod === '') return { submitMethod: null, submitTo: null }
  const text = submitTo.trim()
  return { submitMethod, submitTo: submitMethod === 'website' ? normalizeUrl(text) : text || null }
}
