import Link from '@mui/material/Link'
import type { Submission } from '../types/submissions.types.ts'
import { SUBMIT_METHOD_LABELS } from '../utils/submissionLabels.ts'

// The method and its detail, such as "מייל · jobs@example.com"
export function SubmissionText({ submission }: { submission: Submission }) {
  const { submitMethod, submitTo } = submission
  if (submitMethod === null) return null

  return (
    <>
      {SUBMIT_METHOD_LABELS[submitMethod]}
      {submitTo && (
        <>
          {' · '}
          <SubmitTo method={submitMethod} text={submitTo} />
        </>
      )}
    </>
  )
}

function SubmitTo({ method, text }: { method: Submission['submitMethod']; text: string }) {
  if (method === 'website') {
    return (
      <Link href={text} target="_blank" rel="noopener noreferrer">
        לעמוד ההגשה
      </Link>
    )
  }
  // The detail is free text, so it is not always an address
  if (method === 'email' && /^[^\s@?&]+@[^\s@?&]+$/.test(text)) {
    return (
      <Link href={`mailto:${text}`}>
        <bdi>{text}</bdi>
      </Link>
    )
  }
  return <bdi>{text}</bdi>
}
