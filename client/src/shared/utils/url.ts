import { cleanJobSpaceUrl } from './jobSpace.ts'

// Lets the user type "linkedin.com" without https://. Returns null when the text is not a web address.
export function normalizeUrl(text: string): string | null {
  // Chrome accepts spaces in a host name, but the server does not
  if (/\s/.test(text)) return null
  const withScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`
  if (!URL.canParse(withScheme)) return null
  const { protocol, hostname } = new URL(withScheme)
  const isWebAddress = (protocol === 'http:' || protocol === 'https:') && hostname.includes('.')
  return isWebAddress ? cleanJobSpaceUrl(withScheme) : null
}
