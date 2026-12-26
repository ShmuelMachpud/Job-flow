import { useState } from 'react'
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { RowActions } from '../../../shared/components/RowActions.tsx'
import { useCompanies } from '../hooks/useCompanies.ts'
import type { Company } from '../types/companies.types.ts'
import { getErrorText } from '../utils/companyErrors.ts'
import { COMPANY_TYPE_LABELS } from '../utils/companyLabels.ts'
import { CompanyFormDialog } from './CompanyFormDialog.tsx'

type OpenDialog =
  | { type: 'add' }
  | { type: 'edit'; company: Company }
  | { type: 'delete'; company: Company }

export function CompaniesPage() {
  const { state, retry, add, edit, remove } = useCompanies()
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const closeDialog = () => setDialog(null)

  const addButton = <AddButton label="חברה חדשה" onClick={() => setDialog({ type: 'add' })} />

  return (
    <Page
      title="חברות"
      actions={state.status === 'ready' && state.items.length > 0 && addButton}
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את החברות.')}
          onRetry={retry}
        />
      )}

      {state.status === 'ready' && state.items.length === 0 && (
        <EmptyState
          icon={<BusinessOutlinedIcon />}
          title="עוד לא הוספת חברות"
          text="אפשר להוסיף חברה כאן, או תוך כדי הוספת משרה או איש קשר."
          action={addButton}
        />
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <Paper variant="outlined">
          <List disablePadding>
            {state.items.map((company, index) => (
              <ListItem key={company.id} divider={index < state.items.length - 1} sx={{ gap: 2 }}>
                <Monogram name={company.name} />
                <ListItemText
                  primary={<bdi>{company.name}</bdi>}
                  secondary={COMPANY_TYPE_LABELS[company.type]}
                  sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                />
                <RowActions
                  name={company.name}
                  onEdit={() => setDialog({ type: 'edit', company })}
                  onDelete={() => setDialog({ type: 'delete', company })}
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {dialog?.type === 'add' && (
        <CompanyFormDialog company={null} onSave={add} onClose={closeDialog} />
      )}
      {dialog?.type === 'edit' && (
        <CompanyFormDialog
          company={dialog.company}
          onSave={(input) => edit(dialog.company.id, input)}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteDialog
          title="מחיקת חברה"
          getErrorText={getErrorText}
          onDelete={() => remove(dialog.company.id)}
          onClose={closeDialog}
        >
          למחוק את <bdi>{dialog.company.name}</bdi>? אנשי הקשר והמשרות שלה יישארו, בלי חברה.
        </DeleteDialog>
      )}
    </Page>
  )
}
