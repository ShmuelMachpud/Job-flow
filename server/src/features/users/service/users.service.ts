import { addDefaultPlatforms } from "../../platforms/service/platforms.service.js";
import { upsertGoogleUser } from "../dal/users.dal.js";
import type { GoogleProfile, User } from "../types/users.types.js";

// Creates the user on their first sign-in, and refreshes their details on later ones.
export async function saveGoogleUser(profile: GoogleProfile): Promise<User> {
  const { user, isNew } = await upsertGoogleUser(profile);
  if (isNew) await addDefaultPlatforms(user.id);
  return user;
}
