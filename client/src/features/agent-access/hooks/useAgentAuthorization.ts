import { useEffect, useState } from 'react'
import * as agentAccessApi from '../api/agentAccess.api.ts'
import type { AgentAuthorization } from '../types/agentAccess.types.ts'

type AuthorizationState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'ready'; authorization: AgentAuthorization }

export function useAgentAuthorization(search: string) {
  const [state, setState] = useState<AuthorizationState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    agentAccessApi.fetchAuthorization(search, controller.signal).then(
      (authorization) => setState({ status: 'ready', authorization }),
      (error: unknown) => {
        if (!controller.signal.aborted) setState({ status: 'error', error })
      },
    )
    return () => controller.abort()
  }, [search])

  const answer = (approved: boolean) => agentAccessApi.answerAuthorization(search, approved)

  return { state, answer }
}
