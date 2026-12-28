import { useEffect, useState } from 'react'

// Changes is what editing an item takes, when it is not the same as for a new one
export interface CollectionApi<T, Input, Changes = Input> {
  fetchAll: (signal?: AbortSignal) => Promise<T[]>
  create: (input: Input) => Promise<T>
  update: (id: number, input: Changes) => Promise<T>
  remove: (id: number) => Promise<void>
  compare: (a: T, b: T) => number
}

export type CollectionState<T> =
  { status: 'loading' } | { status: 'error'; error: unknown } | { status: 'ready'; items: T[] }

// The last list of each api, to show at once when the user comes back to a page. The page then has its full
// height, so that the browser can return to the same place in it.
let lastItems = new WeakMap<object, unknown[]>()

// For signing out, so that another user does not see the lists
export function forgetCollections() {
  lastItems = new WeakMap()
}

async function load<T, Input, Changes>(
  api: CollectionApi<T, Input, Changes>,
  signal?: AbortSignal,
): Promise<CollectionState<T>> {
  try {
    return { status: 'ready', items: (await api.fetchAll(signal)).toSorted(api.compare) }
  } catch (error) {
    return { status: 'error', error }
  }
}

// Loads a list from the server and keeps it up to date as items change.
// The api must be the same object on every render, because a new one loads the list again.
export function useCollection<T extends { id: number }, Input, Changes = Input>(
  api: CollectionApi<T, Input, Changes>,
) {
  const [state, setState] = useState<CollectionState<T>>(() => {
    const items = lastItems.get(api) as T[] | undefined
    return items ? { status: 'ready', items } : { status: 'loading' }
  })

  useEffect(() => {
    const controller = new AbortController()
    void load(api, controller.signal).then((next) => {
      if (!controller.signal.aborted) setState(next)
    })
    return () => controller.abort()
  }, [api])

  useEffect(() => {
    if (state.status === 'ready') lastItems.set(api, state.items)
  }, [api, state])

  const change = (update: (items: T[]) => T[]) => {
    setState((current) =>
      current.status === 'ready'
        ? { status: 'ready', items: update(current.items).toSorted(api.compare) }
        : current,
    )
  }

  // Loads the list again while the page stays as it is
  const refresh = async () => setState(await load(api))

  const retry = async () => {
    setState({ status: 'loading' })
    await refresh()
  }

  // Shows an item that was changed on the server in some other way than edit
  const replace = (updated: T) => {
    change((items) => items.map((item) => (item.id === updated.id ? updated : item)))
  }

  const add = async (input: Input): Promise<T> => {
    const created = await api.create(input)
    change((items) => [...items, created])
    return created
  }

  const edit = async (id: number, input: Changes): Promise<T> => {
    const updated = await api.update(id, input)
    replace(updated)
    return updated
  }

  const remove = async (id: number): Promise<void> => {
    await api.remove(id)
    change((items) => items.filter((item) => item.id !== id))
  }

  return { state, retry, refresh, add, edit, replace, remove }
}
