import { CLOSED_JOB_STAGES } from "../../timeline/types/timeline.types.js";
import type {
  PublicationContact,
  PublicationJob,
  PublicationRow,
  PublicationStatus,
} from "../types/publications.types.js";

export function getPublicationStatus(
  { notRelevant, closed, publishedDate }: PublicationRow,
  jobs: PublicationJob[],
  contacts: PublicationContact[],
): PublicationStatus {
  if (notRelevant) return "not_relevant";
  if (jobs.length > 0 ? jobs.every(isClosed) : closed) return "closed";

  // Being in touch with a contact before the publication came out does not count.
  const inTouch = contacts.some(
    ({ lastEvent }) => lastEvent && (publishedDate === null || lastEvent.date >= publishedDate),
  );
  return inTouch || jobs.some((job) => job.stage !== null) ? "in_progress" : "new";
}

function isClosed({ stage }: PublicationJob): boolean {
  return CLOSED_JOB_STAGES.some((closed) => closed === stage);
}
