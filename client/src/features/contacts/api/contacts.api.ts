import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type { Contact, ContactInput } from '../types/contacts.types.ts'

const BASE_URL = '/api/contacts'

export async function fetchContacts(signal?: AbortSignal): Promise<Contact[]> {
  const body = await requestJson<{ contacts: Contact[] }>('GET', BASE_URL, { signal })
  return body.contacts
}

export async function fetchContact(id: string, signal?: AbortSignal): Promise<Contact> {
  const url = `${BASE_URL}/${encodeURIComponent(id)}`
  const body = await requestJson<{ contact: Contact }>('GET', url, { signal })
  return body.contact
}

export async function createContact(input: ContactInput): Promise<Contact> {
  const body = await requestJson<{ contact: Contact }>('POST', BASE_URL, { body: input })
  return body.contact
}

export async function updateContact(id: number, input: ContactInput): Promise<Contact> {
  const body = await requestJson<{ contact: Contact }>('PUT', `${BASE_URL}/${id}`, {
    body: input,
  })
  return body.contact
}

export async function deleteContact(id: number): Promise<void> {
  await requestDelete(`${BASE_URL}/${id}`)
}
