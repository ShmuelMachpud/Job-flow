import type { PickedItem } from '../../../shared/components/PickerField.tsx'
import { normalizeUrl } from '../../../shared/utils/url.ts'
import type { Platform } from '../../platforms/types/platforms.types.ts'

function getSite(url: string | null): string | null {
  const normalized = url && normalizeUrl(url.trim())
  return normalized ? new URL(normalized).hostname.replace(/^www\./, '') : null
}

// The platform whose site the job's link is on, such as LinkedIn for il.linkedin.com
export function findPlatformByUrl(url: string, platforms: Platform[]): PickedItem | null {
  const site = getSite(url)
  if (site === null) return null
  const found = platforms.find((platform) => {
    const platformSite = getSite(platform.url)
    return platformSite !== null && (site === platformSite || site.endsWith(`.${platformSite}`))
  })
  return found ? { id: found.id, name: found.name } : null
}
