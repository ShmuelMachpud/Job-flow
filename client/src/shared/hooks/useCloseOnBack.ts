import { createContext, useContext, useEffect, useRef } from 'react'

// Adds a dialog to the open ones, and returns the function that takes it out
export type RegisterDialog = (close: () => void) => () => void

export const OpenDialogsContext = createContext<RegisterDialog | null>(null)

// Makes the browser's "back" close the dialog instead of leaving the page
export function useCloseOnBack(onClose: () => void) {
  const register = useContext(OpenDialogsContext)
  const latest = useRef(onClose)

  useEffect(() => {
    latest.current = onClose
  })
  useEffect(() => register?.(() => latest.current()), [register])
}
