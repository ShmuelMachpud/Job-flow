import { useEffect, useState } from 'react'
import * as publicationsApi from '../api/publications.api.ts'
import type { Publication, PublicationInput } from '../types/publications.types.ts'

type PublicationState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'ready'; publication: Publication }

async function loadPublication(id: string, signal?: AbortSignal): Promise<PublicationState> {
  try {
    return { status: 'ready', publication: await publicationsApi.fetchPublication(id, signal) }
  } catch (error) {
    return { status: 'error', error }
  }
}

// id comes from the page's address, so it may not match a publication
export function usePublication(id: string) {
  const [state, setState] = useState<PublicationState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    void loadPublication(id, controller.signal).then((next) => {
      if (!controller.signal.aborted) setState(next)
    })
    return () => controller.abort()
  }, [id])

  // Loads the publication again while the page stays as it is
  const refresh = async () => setState(await loadPublication(id))

  const retry = async () => {
    setState({ status: 'loading' })
    await refresh()
  }

  const edit = async (publicationId: number, input: PublicationInput) => {
    const publication = await publicationsApi.updatePublication(publicationId, input)
    setState({ status: 'ready', publication })
  }

  return { state, retry, refresh, edit }
}
