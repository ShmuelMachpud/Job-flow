import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import * as publicationsApi from '../api/publications.api.ts'
import type { Publication, PublicationInput } from '../types/publications.types.ts'

const collectionApi: CollectionApi<Publication, PublicationInput> = {
  fetchAll: publicationsApi.fetchPublications,
  create: publicationsApi.createPublication,
  update: publicationsApi.updatePublication,
  remove: publicationsApi.deletePublication,
  // Newest first. The ones without a date are last.
  compare: (a, b) =>
    (b.publishedDate ?? '').localeCompare(a.publishedDate ?? '') || b.id - a.id,
}

export function usePublications() {
  return useCollection(collectionApi)
}
