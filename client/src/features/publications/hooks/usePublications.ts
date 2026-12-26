import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import * as publicationsApi from '../api/publications.api.ts'
import type { Publication, NewPublicationInput } from '../types/publications.types.ts'

const collectionApi: CollectionApi<Publication, NewPublicationInput> = {
  fetchAll: publicationsApi.fetchPublications,
  create: publicationsApi.createPublication,
  update: publicationsApi.updatePublication,
  remove: publicationsApi.deletePublication,
  // The last one added first
  compare: (a, b) => b.id - a.id,
}

export function usePublications() {
  return useCollection(collectionApi)
}
