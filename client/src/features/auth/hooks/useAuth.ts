import { useEffect, useState } from 'react'
import { forgetCollections } from '../../../shared/hooks/useCollection.ts'
import * as authApi from '../api/auth.api.ts'
import type { AuthState } from '../types/auth.types.ts'

async function loadAuthState(signal?: AbortSignal): Promise<AuthState> {
  try {
    const user = await authApi.fetchCurrentUser(signal)
    return user ? { status: 'signed-in', user } : { status: 'signed-out' }
  } catch {
    return { status: 'error' }
  }
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    void loadAuthState(controller.signal).then((next) => {
      if (!controller.signal.aborted) setState(next)
    })
    return () => controller.abort()
  }, [])

  const retry = async () => {
    setState({ status: 'loading' })
    setState(await loadAuthState())
  }

  const signIn = async (credential: string) => {
    const user = await authApi.signInWithGoogle(credential)
    setState({ status: 'signed-in', user })
  }

  const signOut = async () => {
    await authApi.signOut()
    forgetCollections()
    setState({ status: 'signed-out' })
  }

  return { state, retry, signIn, signOut }
}
