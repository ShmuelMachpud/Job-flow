import type { User } from '../types/auth.types.ts'

// Returns null when nobody is signed in
export async function fetchCurrentUser(signal?: AbortSignal): Promise<User | null> {
  const res = await fetch('/api/users/me', { signal })
  if (res.status === 401) return null
  return readUser(res)
}

export async function signInWithGoogle(credential: string): Promise<User> {
  const res = await fetch('/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  })
  return readUser(res)
}

export async function signOut(): Promise<void> {
  const res = await fetch('/api/auth/logout', { method: 'POST' })
  if (!res.ok) throw new Error(`Sign-out failed: ${res.status}`)
}

async function readUser(res: Response): Promise<User> {
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  const body = (await res.json()) as { user: User }
  return body.user
}
