import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import { Link as RouterLink } from 'react-router'
import { DataTable, type Column } from '../../../shared/components/DataTable.tsx'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import type { Sort } from '../../../shared/utils/sort.ts'
import {
  formatLastChecked,
  type FollowedCompany,
  type FollowedSortKey,
} from '../utils/followedCompanies.ts'
import { CareersLink } from './CareersLink.tsx'
import { CheckedButton } from './CheckedButton.tsx'

interface FollowedCompaniesTableProps {
  companies: FollowedCompany[]
  sort: Sort<FollowedSortKey>
  onSort: (key: FollowedSortKey) => void
  savingId: number | null
  onCheck: (company: FollowedCompany) => void
}

export function FollowedCompaniesTable({
  companies,
  sort,
  onSort,
  savingId,
  onCheck,
}: FollowedCompaniesTableProps) {
  const columns: Column<FollowedCompany, FollowedSortKey>[] = [
    {
      key: 'name',
      title: 'חברה',
      render: (company) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Monogram name={company.name} />
          <Link
            component={RouterLink}
            to={`/companies/${company.id}`}
            underline="hover"
            sx={{ fontWeight: 600, color: 'text.primary' }}
          >
            <bdi>{company.name}</bdi>
          </Link>
        </Box>
      ),
    },
    {
      key: 'checked',
      title: 'נבדק לאחרונה',
      width: '24%',
      render: (company) => formatLastChecked(company.lastCheckedDate),
    },
    {
      key: 'careers',
      title: 'דף המשרות',
      width: '20%',
      unsortable: true,
      render: (company) => <CareersLink url={company.careersUrl} companyName={company.name} />,
    },
    {
      key: 'action',
      title: 'עדכון',
      width: '18%',
      unsortable: true,
      render: (company) => (
        <CheckedButton company={company} saving={savingId === company.id} onCheck={onCheck} />
      ),
    },
  ]

  return (
    <DataTable
      label="חברות למעקב"
      items={companies}
      columns={columns}
      sort={sort}
      onSort={onSort}
      getLink={(company) => `/companies/${company.id}`}
    />
  )
}
