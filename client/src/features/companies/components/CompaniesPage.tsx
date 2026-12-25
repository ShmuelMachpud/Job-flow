import { useState } from 'react'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { PageHeader } from '../../../shared/components/PageHeader.tsx'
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

  return (
    <Stack spacing={3}>
      <PageHeader
        title="חברות"
        onAdd={state.status === 'ready' ? () => setDialog({ type: 'add' }) : undefined}
      />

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
        <Typography sx={{ color: 'text.secondary' }}>עוד לא הוספת חברות.</Typography>
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <Paper variant="outlined">
          <List disablePadding>
            {state.items.map((company, index) => (
              <ListItem key={company.id} divider={index < state.items.length - 1}>
                <ListItemText
                  primary={<bdi>{company.name}</bdi>}
                  secondary={COMPANY_TYPE_LABELS[company.type]}
                  sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                />
                <Button
                  size="small"
                  aria-label={`עריכת ${company.name}`}
                  onClick={() => setDialog({ type: 'edit', company })}
                >
                  עריכה
                </Button>
                <Button
                  size="small"
                  color="error"
                  aria-label={`מחיקת ${company.name}`}
                  onClick={() => setDialog({ type: 'delete', company })}
                >
                  מחיקה
                </Button>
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
    </Stack>
  )
}
