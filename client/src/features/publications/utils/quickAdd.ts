import { normalizeUrl } from '../../../shared/utils/url.ts'
import type { PublicationType, Publisher } from '../types/publications.types.ts'

export interface QuickAddValues {
  text: string
  url: string
  publisher: Publisher | null
  type: PublicationType
  role: string
}

export const EMPTY_QUICK_ADD: QuickAddValues = {
  text: '',
  url: '',
  publisher: null,
  type: 'job',
  role: '',
}

export interface QuickAddInput {
  text: string | null
  url: string | null
  publisher: Publisher | null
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
    publisher: values.publisher,
    role: values.type === 'job' ? values.role.trim() || null : null,
  }
}
