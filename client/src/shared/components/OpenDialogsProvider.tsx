import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import { useBlocker } from 'react-router'
import { OpenDialogsContext, type RegisterDialog } from '../hooks/useCloseOnBack.ts'

// Knows which dialogs are open, so that the browser's "back" closes the last one. The router has one blocker
// for the whole app, and dialogs can open from other dialogs.
export function OpenDialogsProvider({ children }: { children: ReactNode }) {
  const closers = useRef<(() => void)[]>([])

  const register = useCallback<RegisterDialog>((close) => {
    closers.current.push(close)
    return () => {
      closers.current = closers.current.filter((other) => other !== close)
    }
  }, [])

  const blocker = useBlocker(
    useCallback(
      ({ historyAction }: { historyAction: string }) =>
        historyAction === 'POP' && closers.current.length > 0,
      [],
    ),
  )

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    blocker.reset()
    closers.current.at(-1)?.()
  }, [blocker])

  return <OpenDialogsContext value={register}>{children}</OpenDialogsContext>
}
