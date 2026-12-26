import { useState, type FormEvent } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { ContactFormDialog } from '../../contacts/components/ContactFormDialog.tsx'
import { useContacts } from '../../contacts/hooks/useContacts.ts'
import { getErrorText } from '../utils/publicationErrors.ts'
import {
  EMPTY_QUICK_ADD,
  readQuickAdd,
  type QuickAddInput,
  type QuickAddValues,
} from '../utils/quickAdd.ts'
import { PublicationTypeField } from './PublicationTypeField.tsx'
import { PublisherField } from './PublisherField.tsx'

interface QuickAddPublicationProps {
  // Whether the platform already has a publication with this link or text
  isSaved: (input: QuickAddInput) => boolean
  onSave: (input: QuickAddInput) => Promise<void>
  // Opens the form that has all the fields
  onOpenFullForm: () => void
}

// Pastes a publication into the platform's page. The text or the link is enough.
export function QuickAddPublication({ isSaved, onSave, onOpenFullForm }: QuickAddPublicationProps) {
  const contacts = useContacts()
  const [newContactName, setNewContactName] = useState<string | null>(null)
  const [values, setValues] = useState(EMPTY_QUICK_ADD)
  const [urlInvalid, setUrlInvalid] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ severity: 'success' | 'info' | 'error'; text: string }>()

  const change = (changes: Partial<QuickAddValues>) => {
    setValues((current) => ({ ...current, ...changes }))
    setUrlInvalid(false)
    setMessage(undefined)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const input = readQuickAdd(values)
    if (!input) {
      setUrlInvalid(true)
      return
    }
    // With a role, the job joins the publication that is already saved
    if (input.role === null && isSaved(input)) {
      setMessage({ severity: 'info', text: 'הפרסום הזה כבר שמור כאן.' })
      return
    }

    setSaving(true)
    setMessage(undefined)
    try {
      await onSave(input)
      setValues(EMPTY_QUICK_ADD)
      setMessage({
        severity: 'success',
        text: input.role === null ? 'הפרסום נשמר.' : 'הפרסום והמשרה נשמרו.',
      })
    } catch (err) {
      console.error(err)
      setMessage({
        severity: 'error',
        text: getErrorText(err, 'השמירה נכשלה. אפשר לנסות שוב.'),
      })
    }
    setSaving(false)
  }

  // The other fields show up once there is something to save
  const { text, url, publisher, type, role } = values
  const started = text !== '' || url !== '' || publisher !== null || role !== ''
  const canSave =
    (text.trim() !== '' || url.trim() !== '') && (type === 'contact' || role.trim() !== '')

  return (
    <>
      <Paper
        variant="outlined"
        component="form"
        noValidate
        onSubmit={(event) => void handleSubmit(event)}
        sx={{ p: 2.5 }}
      >
        <Stack spacing={2}>
          <Typography variant="h2">הוספה מהירה</Typography>
          <TextField
            label="הדבקת טקסט או קישור"
            value={values.text}
            onChange={(event) => change({ text: event.target.value })}
            multiline
            minRows={2}
            maxRows={8}
            slotProps={{ htmlInput: { dir: 'auto', maxLength: 10000 } }}
          />
          <Collapse in={started} unmountOnExit>
            <PublicationTypeField
              type={values.type}
              role={values.role}
              small
              onTypeChange={(type) => change({ type })}
              onRoleChange={(role) => change({ role })}
            />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                gap: 2,
                pt: 2,
              }}
            >
              <TextField
                label="קישור"
                size="small"
                value={values.url}
                onChange={(event) => change({ url: event.target.value })}
                error={urlInvalid}
                helperText={urlInvalid ? 'הקישור לא תקין' : undefined}
                slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'url', maxLength: 1900 } }}
              />
              <PublisherField
                value={values.publisher}
                contacts={contacts.state}
                small
                onChange={(publisher) => change({ publisher })}
                onAddContact={setNewContactName}
              />
            </Box>
          </Collapse>
          <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
            <Button type="submit" variant="contained" disabled={saving || !canSave}>
              שמירה
            </Button>
            <Button onClick={onOpenFullForm}>טופס מלא</Button>
          </Stack>
          {message && <Alert severity={message.severity}>{message.text}</Alert>}
        </Stack>
      </Paper>
      {/* Outside the form, because React passes a submit in a dialog up to the form around it */}
      {newContactName !== null && (
        <ContactFormDialog
          contact={null}
          initialName={newContactName}
          onSave={async (input) => change({ publisher: await contacts.add(input) })}
          onClose={() => setNewContactName(null)}
        />
      )}
    </>
  )
}
