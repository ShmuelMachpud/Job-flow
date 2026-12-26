import { normalizeUrl } from '../../../shared/utils/url.ts'

export interface QuickAddValues {
  text: string
  url: string
  publishedBy: string
  role: string
}

export const EMPTY_QUICK_ADD: QuickAddValues = { text: '', url: '', publishedBy: '', role: '' }

export interface QuickAddInput {
  text: string | null
  url: string | null
  publishedBy: string | null
  // Set when the publication is a job
  role: string | null
}

// Returns null when the link is not valid
export function readQuickAdd(values: QuickAddValues): QuickAddInput | null {
  let text = values.text.trim()
  let typedUrl = values.url.trim()
  // Only a link was pasted into the text
  if (typedUrl === '' && /^https?:\/\/\S+$/i.test(text)) {
    typedUrl = text
    text = ''
  }

  const url = typedUrl ? normalizeUrl(typedUrl) : null
  if (typedUrl && !url) return null
  return {
    text: text || null,
    url,
    publishedBy: values.publishedBy.trim() || null,
    role: values.role.trim() || null,
  }
}
