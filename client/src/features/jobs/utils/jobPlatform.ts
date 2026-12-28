import type { PickedItem } from '../../../shared/components/PickerField.tsx'
import { getJobBoardHost } from '../../../shared/utils/jobBoards.ts'
import { normalizeUrl } from '../../../shared/utils/url.ts'
import type { Platform } from '../../platforms/types/platforms.types.ts'

function getSite(url: string | null): string | null {
  const normalized = url && normalizeUrl(url.trim())
  return normalized ? new URL(normalized).hostname.replace(/^www\./, '') : null
}

// Whether the link is on the platform's site, such as il.linkedin.com for LinkedIn
export function isOnPlatformSite(url: string | null, platform: Platform): boolean {
  const site = getSite(url)
  const platformSite = getSite(platform.url) ?? getJobBoardHost(platform.name)
  return (
    site !== null &&
    platformSite !== null &&
    (site === platformSite || site.endsWith(`.${platformSite}`))
  )
}

export function findPlatformByUrl(url: string, platforms: Platform[]): PickedItem | null {
  const found = platforms.find((platform) => isOnPlatformSite(url, platform))
  return found ? { id: found.id, name: found.name } : null
}
