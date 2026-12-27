import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import * as cvsApi from '../api/cvs.api.ts'
import type { Cv, NewCvInput } from '../types/cvs.types.ts'

// Only the name can be edited: a new file is a new CV
const collectionApi: CollectionApi<Cv, NewCvInput, { name: string }> = {
  fetchAll: cvsApi.fetchCvs,
  create: cvsApi.createCv,
  update: (id, { name }) => cvsApi.renameCv(id, name),
  remove: cvsApi.deleteCv,
  // Newest first
  compare: (a, b) => b.id - a.id,
}

export function useCvs() {
  return useCollection(collectionApi)
}
