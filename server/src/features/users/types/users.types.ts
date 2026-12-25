export interface User {
  id: number;
  email: string;
  name: string;
  pictureUrl: string | null;
}

export interface SavedUser {
  user: User;
  isNew: boolean;
}

export interface GoogleProfile {
  googleSub: string;
  email: string;
  name: string;
  pictureUrl: string | null;
}
