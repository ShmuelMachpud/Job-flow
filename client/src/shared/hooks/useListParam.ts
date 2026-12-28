import { useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'

// What a list is filtered by, kept in the page's address so that "back" returns to the same list.
// An empty value is not in the address.
export function useListParam(name: string): [string, (value: string) => void] {
  const [params, setParams] = useSearchParams()
  const { key } = useLocation()
  const navigationType = useNavigationType()
  const inAddress = params.get(name) ?? ''
  // The address changes a moment later, which is too late for a text field
  const [value, setValue] = useState(inAddress)

  // Moving to the same page again, such as from the navigation, starts from the address.
  // The changes below only replace it.
  const [shownKey, setShownKey] = useState(key)
  if (key !== shownKey) {
    setShownKey(key)
    if (navigationType !== 'REPLACE') setValue(inAddress)
  }

  const change = (next: string) => {
    setValue(next)
    // The router's own copy can be older, right after another filter changed
    const changed = new URLSearchParams(window.location.search)
    if (next === '') changed.delete(name)
    else changed.set(name, next)
    setParams(changed, { replace: true, preventScrollReset: true })
  }

  return [value, change]
}
