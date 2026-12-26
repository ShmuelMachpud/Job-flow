import { normalizeUrl } from '../../../shared/utils/url.ts'

// Reads the text and the link that were typed. Returns null when the link is not valid.
export function readSource(
  typedText: string,
  typedUrl: string,
): { text: string | null; url: string | null } | null {
  let text = typedText.trim()
  let url = typedUrl.trim()
  // Only a link was pasted into the text
  if (url === '' && /^https?:\/\/\S+$/i.test(text)) {
    url = text
    text = ''
  }

  const normalizedUrl = url ? normalizeUrl(url) : null
  if (url && !normalizedUrl) return null
  return { text: text || null, url: normalizedUrl }
}
