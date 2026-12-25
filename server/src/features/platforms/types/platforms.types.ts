export interface Platform {
  id: number;
  name: string;
  url: string | null;
}

export interface PlatformInput {
  name: string;
  url: string | null;
}
