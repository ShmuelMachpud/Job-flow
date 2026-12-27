import { useEffect, useState } from 'react'
import type { CollectionState } from '../../../shared/hooks/useCollection.ts'
import * as agentAccessApi from '../api/agentAccess.api.ts'
import type { AgentConnection } from '../types/agentAccess.types.ts'

type ConnectionsState = CollectionState<AgentConnection>

async function load(signal?: AbortSignal): Promise<ConnectionsState> {
  try {
    return { status: 'ready', items: await agentAccessApi.fetchConnections(signal) }
  } catch (error) {
    return { status: 'error', error }
  }
}

// Not useCollection, because a connection is added and changed only by the agent
export function useAgentConnections() {
  const [state, setState] = useState<ConnectionsState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal).then((next) => {
      if (!controller.signal.aborted) setState(next)
    })
    return () => controller.abort()
  }, [])

  const retry = async () => {
    setState({ status: 'loading' })
    setState(await load())
  }

  const disconnect = async (id: number) => {
    await agentAccessApi.deleteConnection(id)
    setState((current) =>
      current.status === 'ready'
        ? { status: 'ready', items: current.items.filter((item) => item.id !== id) }
        : current,
    )
  }

  return { state, retry, disconnect }
}
