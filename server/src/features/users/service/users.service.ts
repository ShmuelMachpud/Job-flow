import { upsertGoogleUser } from "../dal/users.dal.js";
import type { GoogleProfile, User } from "../types/users.types.js";

// Creates the user on their first sign-in, and refreshes their details on later ones.
export function saveGoogleUser(profile: GoogleProfile): Promise<User> {
  return upsertGoogleUser(profile);
}
