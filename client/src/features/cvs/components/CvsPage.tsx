import { useState } from 'react'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import { useSearchParams } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { RowActions } from '../../../shared/components/RowActions.tsx'
import { formatDate } from '../../../shared/utils/date.ts'
import { useCvs } from '../hooks/useCvs.ts'
import type { Cv } from '../types/cvs.types.ts'
import { getErrorText } from '../utils/cvErrors.ts'
import { CvLink } from './CvLink.tsx'
import { CvRenameDialog } from './CvRenameDialog.tsx'
import { CvUploadDialog } from './CvUploadDialog.tsx'

type OpenDialog = { type: 'add' } | { type: 'edit'; cv: Cv } | { type: 'delete'; cv: Cv }

export function CvsPage() {
  const { state, retry, add, edit, remove } = useCvs()
  // An agent that could not upload a file itself sends the user here, with the name it chose
  const [searchParams, setSearchParams] = useSearchParams()
  const suggestedName = searchParams.get('new')
  const [dialog, setDialog] = useState<OpenDialog | null>(
    suggestedName === null ? null : { type: 'add' },
  )
  const closeDialog = () => {
    setDialog(null)
    if (suggestedName !== null) setSearchParams({}, { replace: true })
  }

  const addButton = <AddButton label="העלאת קובץ" onClick={() => setDialog({ type: 'add' })} />

  return (
    <Page
      kind="cv"
      title="קורות חיים"
      subtitle="לגרסה מעודכנת מעלים קובץ חדש"
      actions={state.status === 'ready' && state.items.length > 0 && addButton}
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את קורות החיים.')}
          onRetry={retry}
        />
      )}

      {state.status === 'ready' && state.items.length === 0 && (
        <EmptyState
          icon={<DescriptionOutlinedIcon />}
          title="עוד לא העלית קורות חיים"
          text='מעלים כל גרסה פעם אחת, ובכל עדכון של "נשלחו קו"ח" בוחרים מה נשלח.'
          action={addButton}
        />
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <Paper variant="outlined">
          <List disablePadding>
            {state.items.map((cv, index) => (
              <ListItem key={cv.id} divider={index < state.items.length - 1} sx={{ gap: 2 }}>
                <Monogram name={null} fallback={<DescriptionOutlinedIcon />} />
                <ListItemText
                  primary={<CvLink id={cv.id} name={cv.name} />}
                  secondary={
                    <>
                      <bdi>{cv.fileName}</bdi> · {formatDate(cv.uploadedDate)}
                    </>
                  }
                  sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                />
                <RowActions
                  name={cv.name}
                  onEdit={() => setDialog({ type: 'edit', cv })}
                  onDelete={() => setDialog({ type: 'delete', cv })}
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {dialog?.type === 'add' && (
        <CvUploadDialog
          initialName={suggestedName ?? undefined}
          onSave={add}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'edit' && (
        <CvRenameDialog
          cv={dialog.cv}
          onSave={(name) => edit(dialog.cv.id, { name })}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteDialog
          title="מחיקת קורות חיים"
          getErrorText={getErrorText}
          onDelete={() => remove(dialog.cv.id)}
          onClose={closeDialog}
        >
          למחוק את <bdi>{dialog.cv.name}</bdi> מהרשימה? אם הקובץ כבר נשלח, עדיין אפשר יהיה לפתוח
          אותו מציר הזמן.
        </DeleteDialog>
      )}
    </Page>
  )
}
