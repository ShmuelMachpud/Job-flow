import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type { AgentAuthorization, AgentConnection } from '../types/agentAccess.types.ts'

const CONNECTIONS_URL = '/api/agent-connections'
const AUTHORIZATION_URL = '/api/oauth/authorization'

export async function fetchConnections(signal?: AbortSignal): Promise<AgentConnection[]> {
  const body = await requestJson<{ connections: AgentConnection[] }>('GET', CONNECTIONS_URL, {
    signal,
  })
  return body.connections
}

export async function deleteConnection(id: number): Promise<void> {
  await requestDelete(`${CONNECTIONS_URL}/${id}`)
}

// search is the query of the page's address, which the agent wrote
export async function fetchAuthorization(
  search: string,
  signal?: AbortSignal,
): Promise<AgentAuthorization> {
  const body = await requestJson<{ authorization: AgentAuthorization }>(
    'GET',
    `${AUTHORIZATION_URL}${search}`,
    { signal },
  )
  return body.authorization
}

// Returns the address that takes the user back to the agent
export async function answerAuthorization(search: string, approved: boolean): Promise<string> {
  const request = Object.fromEntries(new URLSearchParams(search))
  const body = await requestJson<{ redirectUrl: string }>('POST', AUTHORIZATION_URL, {
    body: { request, approved },
  })
  return body.redirectUrl
}
