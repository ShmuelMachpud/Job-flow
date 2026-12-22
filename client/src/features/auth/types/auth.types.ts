export interface User {
  id: number
  email: string
  name: string
  pictureUrl: string | null
}

export type AuthState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; user: User }
