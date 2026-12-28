import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import type { Theme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useBeforeUnload } from 'react-router'
import { useCloseOnBack } from '../hooks/useCloseOnBack.ts'
import { DiscardDialog } from './DiscardDialog.tsx'

interface FormDialogProps {
  title: string
  // The form's fields
  children: ReactNode
  canSave: boolean
  getErrorText: (err: unknown, fallback: string) => string
  // Returns false when a field is not valid, which keeps the dialog open
  onSubmit: () => Promise<boolean>
  // Another way to finish, which closes the dialog without the form's fields
  extraAction?: { label: string; run: () => Promise<void> }
  onClose: () => void
}

function isOption(target: EventTarget): boolean {
  return target instanceof Element && target.closest('[role="option"]') !== null
}

export function FormDialog({
  title,
  children,
  canSave,
  getErrorText,
  onSubmit,
  extraAction,
  onClose,
}: FormDialogProps) {
  const isPhone = useMediaQuery<Theme>((theme) => theme.breakpoints.down('sm'))
  const formRef = useRef<HTMLFormElement>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Grows each time that a field stops the form from being saved
  const [invalidCount, setInvalidCount] = useState(0)
  const [changed, setChanged] = useState(false)
  const [discarding, setDiscarding] = useState(false)

  // The field may be scrolled out of view, and then it looks as if nothing happened
  useEffect(() => {
    if (invalidCount === 0) return
    const problem = formRef.current?.querySelector<HTMLElement>(
      '[aria-invalid="true"], .MuiDialogContent-root [role="alert"]',
    )
    problem?.focus({ preventScroll: true })
    problem?.scrollIntoView({ block: 'center' })
  }, [invalidCount])

  const save = async (run: () => Promise<boolean>) => {
    setSaving(true)
    setError(null)
    try {
      if (await run()) {
        onClose()
        return
      }
      setInvalidCount((count) => count + 1)
    } catch (err) {
      console.error(err)
      setError(getErrorText(err, 'השמירה נכשלה. אפשר לנסות שוב.'))
    }
    setSaving(false)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    // React passes a submit up to the form that this dialog was opened from
    event.stopPropagation()

    // PickerField marks a typed name that was not picked or added, so that it is not lost
    const unfinished = [...formRef.current!.querySelectorAll('input')].filter(
      (input) => input.validity.customError,
    )
    if (unfinished.length > 0) {
      // Makes each field show what is missing
      for (const input of unfinished) input.checkValidity()
      setInvalidCount((count) => count + 1)
      return
    }
    void save(onSubmit)
  }

  const requestClose = () => {
    if (saving) return
    if (discarding) setDiscarding(false)
    else if (changed) setDiscarding(true)
    else onClose()
  }
  useCloseOnBack(requestClose)
  // Leaving the site or reloading it: the browser asks by itself
  useBeforeUnload((event) => {
    if (changed) event.preventDefault()
  })

  // Select fields have no change event of their own. React passes these up from their lists too.
  const handleOption = (event: MouseEvent | KeyboardEvent) => {
    if ('key' in event && event.key !== 'Enter' && event.key !== ' ') return
    if (isOption(event.target)) setChanged(true)
  }

  return (
    <>
      <Dialog open onClose={requestClose} fullWidth fullScreen={isPhone} maxWidth="xs">
        {/* A flex column, so that a long form scrolls between the title and the buttons */}
        <Box
          component="form"
          ref={formRef}
          onSubmit={handleSubmit}
          onChange={() => setChanged(true)}
          onClick={handleOption}
          onKeyDown={handleOption}
          noValidate
          sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flexGrow: 1 }}
        >
          <DialogTitle>{title}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {children}
            </Stack>
          </DialogContent>
          {/* Next to the buttons, where it is always in view */}
          {error && (
            <Alert severity="error" sx={{ mx: 3, mt: 1 }}>
              {error}
            </Alert>
          )}
          <DialogActions>
            <Button onClick={requestClose} disabled={saving}>
              ביטול
            </Button>
            {extraAction && (
              <Button
                onClick={() => void save(() => extraAction.run().then(() => true))}
                disabled={saving}
              >
                {extraAction.label}
              </Button>
            )}
            <Button type="submit" variant="contained" disabled={saving || !canSave}>
              שמירה
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
      {discarding && <DiscardDialog onDiscard={onClose} onClose={() => setDiscarding(false)} />}
    </>
  )
}
