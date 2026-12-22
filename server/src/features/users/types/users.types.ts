export interface User {
  id: number;
  email: string;
  name: string;
  pictureUrl: string | null;
}

export interface GoogleProfile {
  googleSub: string;
  email: string;
  name: string;
  pictureUrl: string | null;
}
