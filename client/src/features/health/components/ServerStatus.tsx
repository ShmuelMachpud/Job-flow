import { useEffect, useState } from 'react'
import Alert, { type AlertColor } from '@mui/material/Alert'
import { fetchHealth } from '../api/health.api.ts'
import type { HealthStatus } from '../types/health.types.ts'

const messages: Record<HealthStatus, { severity: AlertColor; text: string }> = {
  ok: { severity: 'success', text: 'השרת ומסד הנתונים מחוברים' },
  'database-down': { severity: 'warning', text: 'השרת פועל, אבל אין חיבור למסד הנתונים' },
  unreachable: { severity: 'error', text: 'אין חיבור לשרת' },
}

export function ServerStatus() {
  const [status, setStatus] = useState<HealthStatus | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchHealth(controller.signal).then(setStatus, () => {
      // Aborted on unmount
    })
    return () => controller.abort()
  }, [])

  if (status === null) return <Alert severity="info">בודק חיבור לשרת…</Alert>

  const { severity, text } = messages[status]
  return <Alert severity={severity}>{text}</Alert>
}
