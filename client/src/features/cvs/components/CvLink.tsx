import Link from '@mui/material/Link'
import { getCvFileUrl } from '../api/cvs.api.ts'

// Opens the file: a PDF in a new tab, and a Word file as a download
export function CvLink({ id, name }: { id: number; name: string }) {
  return (
    <Link href={getCvFileUrl(id)} target="_blank" rel="noopener noreferrer">
      <bdi>{name}</bdi>
    </Link>
  )
}
