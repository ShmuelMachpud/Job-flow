import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'

interface LoadErrorProps {
  text: string
  onRetry: () => Promise<void>
}

export function LoadError({ text, onRetry }: LoadErrorProps) {
  return (
    <Alert
      severity="error"
      action={
        <Button color="inherit" size="small" onClick={() => void onRetry()}>
          ניסיון נוסף
        </Button>
      }
    >
      {text}
    </Alert>
  )
}
