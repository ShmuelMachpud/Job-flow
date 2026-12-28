import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Link from '@mui/material/Link'

// Opens the page with the company's jobs, on the company's own site
export function CareersLink({ url, companyName }: { url: string; companyName: string }) {
  return (
    <Link
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`דף המשרות של ${companyName}`}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
    >
      לדף המשרות
      <OpenInNewIcon sx={{ fontSize: '1rem' }} />
    </Link>
  )
}
