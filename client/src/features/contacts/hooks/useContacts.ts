import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import * as contactsApi from '../api/contacts.api.ts'
import type { Contact, ContactInput } from '../types/contacts.types.ts'

const collectionApi: CollectionApi<Contact, ContactInput> = {
  fetchAll: contactsApi.fetchContacts,
  create: contactsApi.createContact,
  update: contactsApi.updateContact,
  remove: contactsApi.deleteContact,
  compare: (a, b) => a.name.localeCompare(b.name, 'he'),
}

export function useContacts() {
  return useCollection(collectionApi)
}
