import CheckIcon from '@mui/icons-material/Check'
import Button from '@mui/material/Button'
import { getToday } from '../../../shared/utils/date.ts'
import type { FollowedCompany } from '../utils/followedCompanies.ts'

interface CheckedButtonProps {
  company: FollowedCompany
  saving: boolean
  onCheck: (company: FollowedCompany) => void
}

// Records that the user looked at the company's jobs today
export function CheckedButton({ company, saving, onCheck }: CheckedButtonProps) {
  const checkedToday = company.lastCheckedDate === getToday()
  return (
    <Button
      size="small"
      variant="outlined"
      startIcon={<CheckIcon />}
      disabled={saving || checkedToday}
      onClick={() => onCheck(company)}
      aria-label={`${checkedToday ? 'נבדק היום' : 'בדקתי היום'}: ${company.name}`}
      sx={{ flexShrink: 0 }}
    >
      {checkedToday ? 'נבדק היום' : 'בדקתי היום'}
    </Button>
  )
}
