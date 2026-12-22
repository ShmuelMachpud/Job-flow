import type { User } from "../../users/types/users.types.js";

export interface NewSession {
  token: string;
  expiresAt: Date;
}

export interface SignInResult {
  user: User;
  session: NewSession;
}
