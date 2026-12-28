import { formatDate } from '../../../shared/utils/date.ts'
import type { Publication } from '../types/publications.types.ts'

// Who published it and when. Shows nothing when both are missing.
export function PublicationSource({ publication }: { publication: Publication }) {
  const { publishedBy, publishedDate } = publication
  if (publishedBy === null) return publishedDate && `פורסם ב-${formatDate(publishedDate)}`

  return (
    <>
      פורסם על ידי <bdi>{publishedBy}</bdi>
      {publishedDate && ` · ${formatDate(publishedDate)}`}
    </>
  )
}
