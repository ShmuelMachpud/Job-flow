import { useEffect, useState } from 'react'
import * as platformsApi from '../api/platforms.api.ts'
import type { Platform, PlatformInput } from '../types/platforms.types.ts'

type PlatformsState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'ready'; platforms: Platform[] }

function sortByName(platforms: Platform[]): Platform[] {
  return platforms.toSorted((a, b) => a.name.localeCompare(b.name, 'he'))
}

async function loadPlatforms(signal?: AbortSignal): Promise<PlatformsState> {
  try {
    const platforms = await platformsApi.fetchPlatforms(signal)
    return { status: 'ready', platforms: sortByName(platforms) }
  } catch (error) {
    return { status: 'error', error }
  }
}

export function usePlatforms() {
  const [state, setState] = useState<PlatformsState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    void loadPlatforms(controller.signal).then((next) => {
      if (!controller.signal.aborted) setState(next)
    })
    return () => controller.abort()
  }, [])

  const change = (update: (platforms: Platform[]) => Platform[]) => {
    setState((current) =>
      current.status === 'ready'
        ? { status: 'ready', platforms: sortByName(update(current.platforms)) }
        : current,
    )
  }

  const retry = async () => {
    setState({ status: 'loading' })
    setState(await loadPlatforms())
  }

  const add = async (input: PlatformInput) => {
    const created = await platformsApi.createPlatform(input)
    change((platforms) => [...platforms, created])
  }

  const edit = async (id: number, input: PlatformInput) => {
    const updated = await platformsApi.updatePlatform(id, input)
    change((platforms) => platforms.map((p) => (p.id === id ? updated : p)))
  }

  const remove = async (id: number) => {
    await platformsApi.deletePlatform(id)
    change((platforms) => platforms.filter((p) => p.id !== id))
  }

  return { state, retry, add, edit, remove }
}
