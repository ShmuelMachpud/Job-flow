// network: posts, people and jobs, such as LinkedIn. job_board: only jobs, which the board itself publishes.
export const PLATFORM_TYPES = ["network", "job_board"] as const;
export type PlatformType = (typeof PLATFORM_TYPES)[number];

export interface PlatformInput {
  name: string;
  url: string | null;
  type: PlatformType;
}

export interface Platform extends PlatformInput {
  id: number;
}
