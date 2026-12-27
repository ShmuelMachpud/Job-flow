import { useEffect, useState } from 'react'
import * as contactsApi from '../api/contacts.api.ts'
import type { Contact, ContactInput } from '../types/contacts.types.ts'

type ContactState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'ready'; contact: Contact }

async function loadContact(id: string, signal?: AbortSignal): Promise<ContactState> {
  try {
    return { status: 'ready', contact: await contactsApi.fetchContact(id, signal) }
  } catch (error) {
    return { status: 'error', error }
  }
}

// id comes from the page's address, so it may not match a contact
export function useContact(id: string) {
  const [state, setState] = useState<ContactState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    void loadContact(id, controller.signal).then((next) => {
      if (!controller.signal.aborted) setState(next)
    })
    return () => controller.abort()
  }, [id])

  // Loads the contact again while the page stays as it is
  const refresh = async () => setState(await loadContact(id))

  const retry = async () => {
    setState({ status: 'loading' })
    await refresh()
  }

  const edit = async (contactId: number, input: ContactInput) => {
    const contact = await contactsApi.updateContact(contactId, input)
    setState({ status: 'ready', contact })
  }

  return { state, retry, refresh, edit }
}
