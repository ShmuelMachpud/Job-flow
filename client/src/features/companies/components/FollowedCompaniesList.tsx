import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import Paper from '@mui/material/Paper'
import { Link as RouterLink } from 'react-router'
import { Fact, FactList } from '../../../shared/components/FactList.tsx'
import { formatLastChecked, type FollowedCompany } from '../utils/followedCompanies.ts'
import { CareersLink } from './CareersLink.tsx'
import { CheckedButton } from './CheckedButton.tsx'

interface FollowedCompaniesListProps {
  companies: FollowedCompany[]
  savingId: number | null
  onCheck: (company: FollowedCompany) => void
}

// The table's place on phones
export function FollowedCompaniesList({
  companies,
  savingId,
  onCheck,
}: FollowedCompaniesListProps) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <List disablePadding>
        {companies.map((company, index) => (
          <ListItem
            key={company.id}
            divider={index < companies.length - 1}
            sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1, py: 1.5 }}
          >
            <Link
              component={RouterLink}
              to={`/companies/${company.id}`}
              underline="hover"
              sx={{ fontWeight: 600, color: 'text.primary', overflowWrap: 'anywhere' }}
            >
              <bdi>{company.name}</bdi>
            </Link>
            <FactList>
              <Fact label="נבדק לאחרונה">{formatLastChecked(company.lastCheckedDate)}</Fact>
            </FactList>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <CareersLink url={company.careersUrl} companyName={company.name} />
              <CheckedButton company={company} saving={savingId === company.id} onCheck={onCheck} />
            </Box>
          </ListItem>
        ))}
      </List>
    </Paper>
  )
}
