import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import * as platformsApi from '../api/platforms.api.ts'
import type { Platform, PlatformInput } from '../types/platforms.types.ts'

const collectionApi: CollectionApi<Platform, PlatformInput> = {
  fetchAll: platformsApi.fetchPlatforms,
  create: platformsApi.createPlatform,
  update: platformsApi.updatePlatform,
  remove: platformsApi.deletePlatform,
  compare: (a, b) => a.name.localeCompare(b.name, 'he'),
}

export function usePlatforms() {
  return useCollection(collectionApi)
}
