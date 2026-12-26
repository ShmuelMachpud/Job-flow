import { useState } from 'react'
import CircularProgress from '@mui/material/CircularProgress'
import Link from '@mui/material/Link'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { RowActions } from '../../../shared/components/RowActions.tsx'
import { usePlatforms } from '../hooks/usePlatforms.ts'
import type { Platform } from '../types/platforms.types.ts'
import { getErrorText } from '../utils/platformErrors.ts'
import { PlatformFormDialog } from './PlatformFormDialog.tsx'

type OpenDialog =
  | { type: 'add' }
  | { type: 'edit'; platform: Platform }
  | { type: 'delete'; platform: Platform }

export function PlatformsSection() {
  const { state, retry, add, edit, remove } = usePlatforms()
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const closeDialog = () => setDialog(null)

  return (
    <Stack component="section" spacing={2}>
      <Stack
        direction="row"
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: 'center' }}
      >
        <div>
          <Typography variant="h2">פלטפורמות</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            המקומות שבהם מחפשים משרות ומגייסים
          </Typography>
        </div>
        {state.status === 'ready' && (
          <AddButton label="הוספה" onClick={() => setDialog({ type: 'add' })} />
        )}
      </Stack>

      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את הפלטפורמות.')}
          onRetry={retry}
        />
      )}

      {state.status === 'ready' && state.items.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>עוד לא הוספת פלטפורמות.</Typography>
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <Paper variant="outlined">
          <List disablePadding>
            {state.items.map((platform, index) => (
              <ListItem key={platform.id} divider={index < state.items.length - 1} sx={{ gap: 2 }}>
                <Monogram name={platform.name} />
                <ListItemText
                  primary={<bdi>{platform.name}</bdi>}
                  secondary={
                    platform.url && (
                      <Link href={platform.url} target="_blank" rel="noopener noreferrer">
                        <bdi>{platform.url}</bdi>
                      </Link>
                    )
                  }
                  sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                />
                <RowActions
                  name={platform.name}
                  onEdit={() => setDialog({ type: 'edit', platform })}
                  onDelete={() => setDialog({ type: 'delete', platform })}
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {dialog?.type === 'add' && (
        <PlatformFormDialog platform={null} onSave={add} onClose={closeDialog} />
      )}
      {dialog?.type === 'edit' && (
        <PlatformFormDialog
          platform={dialog.platform}
          onSave={(input) => edit(dialog.platform.id, input)}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteDialog
          title="מחיקת פלטפורמה"
          getErrorText={getErrorText}
          onDelete={() => remove(dialog.platform.id)}
          onClose={closeDialog}
        >
          למחוק את <bdi>{dialog.platform.name}</bdi>? המשרות שנמצאו בה יישארו, בלי פלטפורמה.
        </DeleteDialog>
      )}
    </Stack>
  )
}
