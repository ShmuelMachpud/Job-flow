export interface Sort<K extends string> {
  key: K
  direction: 'asc' | 'desc'
}

// In the page's address a sort is the column, with a minus when it is descending
export function parseSort<K extends string>(
  text: string,
  keys: readonly K[],
  fallback: Sort<K>,
): Sort<K> {
  const key = keys.find((option) => option === text.replace(/^-/, ''))
  return key ? { key, direction: text.startsWith('-') ? 'desc' : 'asc' } : fallback
}

export function toSortText({ key, direction }: Sort<string>): string {
  return direction === 'desc' ? `-${key}` : key
}

// The same column again turns the order around
export function toggleSort<K extends string>(sort: Sort<K>, key: K): Sort<K> {
  return { key, direction: sort.key === key && sort.direction === 'asc' ? 'desc' : 'asc' }
}

// Items with no value come last in both directions
export function sortItems<T>(
  items: T[],
  direction: 'asc' | 'desc',
  getValue: (item: T) => string | null,
): T[] {
  const sign = direction === 'asc' ? 1 : -1
  return items.toSorted((a, b) => {
    const [first, second] = [getValue(a), getValue(b)]
    if (first === null || second === null) return Number(first === null) - Number(second === null)
    return sign * first.localeCompare(second, 'he')
  })
}
