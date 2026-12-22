export type HealthStatus = 'ok' | 'database-down' | 'unreachable'

export async function fetchHealth(signal?: AbortSignal): Promise<HealthStatus> {
  try {
    const res = await fetch('/api/health', { signal })
    const body: unknown = await res.json()
    if (typeof body !== 'object' || body === null || !('database' in body)) {
      return 'unreachable'
    }
    return res.ok && body.database === 'up' ? 'ok' : 'database-down'
  } catch (err) {
    if (signal?.aborted) throw err
    // Network failure, or a non-JSON reply from the proxy when the server is not running
    return 'unreachable'
  }
}
