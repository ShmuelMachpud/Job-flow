// A shorter list is seen at a glance
export const MIN_ITEMS_TO_SEARCH = 6

// Whether every typed word is in one of the texts
export function matchesSearch(search: string, texts: (string | null)[]): boolean {
  const content = texts.join('\n').toLowerCase()
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => content.includes(word))
}
