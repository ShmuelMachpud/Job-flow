import { HttpError } from "../../../shared/errors/httpError.js";
import { isOwnCv } from "../../cvs/service/cvs.service.js";
import type { TimelineEventInput } from "../types/timeline.types.js";

// The foreign key alone would accept another user's CV.
export async function checkEventCv(
  userId: number,
  { cvId }: Pick<TimelineEventInput, "cvId">,
): Promise<void> {
  if (cvId !== null && !(await isOwnCv(userId, cvId))) {
    throw new HttpError(400, "cvId does not match a CV");
  }
}
