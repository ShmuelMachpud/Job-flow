import { useState } from 'react'
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import { Link } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { SearchField } from '../../../shared/components/SearchField.tsx'
import { useListParam } from '../../../shared/hooks/useListParam.ts'
import { matchesSearch, MIN_ITEMS_TO_SEARCH } from '../../../shared/utils/search.ts'
import { PeopleTabs } from '../../navigation/components/PeopleTabs.tsx'
import { useCompanies } from '../hooks/useCompanies.ts'
import { getErrorText } from '../utils/companyErrors.ts'
import { COMPANY_TYPE_LABELS } from '../utils/companyLabels.ts'
import { CompanyFormDialog } from './CompanyFormDialog.tsx'

export function CompaniesPage() {
  const { state, retry, add } = useCompanies()
  const [adding, setAdding] = useState(false)

  const [search, setSearch] = useListParam('search')
  const all = state.status === 'ready' ? state.items : []
  const shown = all.filter((item) => matchesSearch(search, [item.name]))

  const addButton = <AddButton label="חברה חדשה" onClick={() => setAdding(true)} />

  return (
    <Page
      kind="company"
      title="אנשים וחברות"
      subtitle="מקומות עבודה וחברות שמגייסות"
      subtitleOnPhone={false}
      actions={all.length > 0 && addButton}
      headerFooter={<PeopleTabs value="companies" />}
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError text={getErrorText(state.error, 'לא הצלחנו לטעון את החברות.')} onRetry={retry} />
      )}

      {state.status === 'ready' && state.items.length === 0 && (
        <EmptyState
          icon={<BusinessOutlinedIcon />}
          title="עוד לא הוספת חברות"
          text="אפשר להוסיף חברה כאן, או תוך כדי הוספת משרה או איש קשר."
          action={addButton}
        />
      )}

      {(all.length >= MIN_ITEMS_TO_SEARCH || search !== '') && (
        <SearchField label="חיפוש לפי שם" value={search} onChange={setSearch} />
      )}

      {all.length > 0 && shown.length === 0 && (
        <EmptyState icon={<BusinessOutlinedIcon />} title="לא נמצאו חברות" />
      )}

      {shown.length > 0 && (
        <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
          <List disablePadding>
            {shown.map((company, index) => (
              <ListItem key={company.id} disablePadding divider={index < shown.length - 1}>
                <ListItemButton
                  component={Link}
                  to={`/companies/${company.id}`}
                  sx={{ gap: 2, py: 1.5 }}
                >
                  <Monogram name={company.name} />
                  <ListItemText
                    primary={<bdi>{company.name}</bdi>}
                    secondary={COMPANY_TYPE_LABELS[company.type]}
                    sx={{ m: 0, minWidth: 0, overflowWrap: 'anywhere' }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {adding && <CompanyFormDialog company={null} onSave={add} onClose={() => setAdding(false)} />}
    </Page>
  )
}
