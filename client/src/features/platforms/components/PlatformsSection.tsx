import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Link from '@mui/material/Link'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { usePlatforms } from '../hooks/usePlatforms.ts'
import type { Platform } from '../types/platforms.types.ts'
import { getErrorText } from '../utils/platformErrors.ts'
import { DeletePlatformDialog } from './DeletePlatformDialog.tsx'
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
          <Typography variant="h6" component="h2">
            פלטפורמות
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            המקומות שבהם מחפשים משרות ומגייסים
          </Typography>
        </div>
        {state.status === 'ready' && (
          <Button variant="contained" onClick={() => setDialog({ type: 'add' })}>
            הוספה
          </Button>
        )}
      </Stack>

      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void retry()}>
              ניסיון נוסף
            </Button>
          }
        >
          {getErrorText(state.error, 'לא הצלחנו לטעון את הפלטפורמות.')}
        </Alert>
      )}

      {state.status === 'ready' && state.platforms.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>עוד לא הוספת פלטפורמות.</Typography>
      )}

      {state.status === 'ready' && state.platforms.length > 0 && (
        <Paper variant="outlined">
          <List disablePadding>
            {state.platforms.map((platform, index) => (
              <ListItem key={platform.id} divider={index < state.platforms.length - 1}>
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
                <Button
                  size="small"
                  aria-label={`עריכת ${platform.name}`}
                  onClick={() => setDialog({ type: 'edit', platform })}
                >
                  עריכה
                </Button>
                <Button
                  size="small"
                  color="error"
                  aria-label={`מחיקת ${platform.name}`}
                  onClick={() => setDialog({ type: 'delete', platform })}
                >
                  מחיקה
                </Button>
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
        <DeletePlatformDialog
          platform={dialog.platform}
          onDelete={() => remove(dialog.platform.id)}
          onClose={closeDialog}
        />
      )}
    </Stack>
  )
}
