import { useState } from 'react'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import { useNavigate, useParams } from 'react-router'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { deleteCompany } from '../api/companies.api.ts'
import { useCompany } from '../hooks/useCompany.ts'
import { getErrorText } from '../utils/companyErrors.ts'
import { COMPANY_TYPE_LABELS } from '../utils/companyLabels.ts'
import { CompanyDetails } from './CompanyDetails.tsx'
import { CompanyFormDialog } from './CompanyFormDialog.tsx'
import { CompanyLinks } from './CompanyLinks.tsx'

export function CompanyPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { state, retry, edit } = useCompany(id)
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  const closeDialog = () => setDialog(null)

  const company = state.status === 'ready' ? state.company : null

  return (
    <Page
      kind="company"
      backTo="/companies"
      title={company && <bdi>{company.name}</bdi>}
      subtitle={company && COMPANY_TYPE_LABELS[company.type]}
      actions={
        company && (
          <>
            <Button
              variant="outlined"
              startIcon={<EditOutlinedIcon />}
              onClick={() => setDialog('edit')}
            >
              עריכה
            </Button>
            <Button
              color="inherit"
              startIcon={<DeleteOutlinedIcon />}
              onClick={() => setDialog('delete')}
            >
              מחיקה
            </Button>
          </>
        )
      }
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError text={getErrorText(state.error, 'לא הצלחנו לטעון את החברה.')} onRetry={retry} />
      )}

      {state.status === 'ready' && (
        <>
          <CompanyDetails company={state.company} />
          {/* The key loads the jobs again after a new name, because they show it */}
          <CompanyLinks key={state.company.name} companyId={state.company.id} />

          {dialog === 'edit' && (
            <CompanyFormDialog
              company={state.company}
              onSave={(input) => edit(state.company.id, input)}
              onClose={closeDialog}
            />
          )}
          {dialog === 'delete' && (
            <DeleteDialog
              title="מחיקת חברה"
              getErrorText={getErrorText}
              onDelete={async () => {
                await deleteCompany(state.company.id)
                await navigate('/companies', { replace: true })
              }}
              onClose={closeDialog}
            >
              למחוק את <bdi>{state.company.name}</bdi>? אנשי הקשר והמשרות שלה יישארו, בלי חברה.
            </DeleteDialog>
          )}
        </>
      )}
    </Page>
  )
}
