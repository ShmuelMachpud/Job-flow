import { Detail, DetailList } from '../../../shared/components/DetailList.tsx'
import type { Company } from '../types/companies.types.ts'
import { formatLastChecked } from '../utils/followedCompanies.ts'
import { CareersLink } from './CareersLink.tsx'

// Shows nothing for a company that is not followed
export function CompanyDetails({ company }: { company: Company }) {
  if (company.careersUrl === null) return null
  return (
    <DetailList minColumnWidth={220}>
      <Detail label="דף המשרות">
        <CareersLink url={company.careersUrl} companyName={company.name} />
      </Detail>
      <Detail label="נבדק לאחרונה">{formatLastChecked(company.lastCheckedDate)}</Detail>
    </DetailList>
  )
}
