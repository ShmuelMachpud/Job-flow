// network: posts, people and jobs, such as LinkedIn. job_board: only jobs, which the board itself publishes.
export type PlatformType = 'network' | 'job_board'

export interface PlatformInput {
  name: string
  url: string | null
  type: PlatformType
}

export interface Platform extends PlatformInput {
  id: number
}
