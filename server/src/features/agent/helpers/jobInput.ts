import type { JobInput } from "../../jobs/types/jobs.types.js";
import type { AgentJobChanges, AgentNewJob } from "../types/agent.types.js";
import { isUnknownText } from "../utils/unknownText.js";
import type { RecordResolver } from "./recordResolver.js";

type Workplace = Partial<Pick<JobInput, "companyId" | "companyName" | "viaCompanyId">>;

// Turns the company names that the agent gives into the job's own fields. A name that the agent did not
// mention stays out, so that an update keeps what the job has.
export async function resolveJobCompanies(
  resolver: RecordResolver,
  job: AgentNewJob | AgentJobChanges,
): Promise<Workplace> {
  const { workplaceName, workplaceDescription, recruiterCompanyName } = job;
  const fields: Workplace = {};

  if (workplaceName?.trim()) {
    fields.companyId = (await resolver.getCompany(workplaceName, "employer")).id;
    fields.companyName = null;
  } else if (workplaceName !== undefined || workplaceDescription !== undefined) {
    fields.companyId = null;
    fields.companyName = isUnknownText(workplaceDescription) ? null : (workplaceDescription ?? null);
  }

  if (recruiterCompanyName?.trim()) {
    fields.viaCompanyId = (await resolver.getCompany(recruiterCompanyName, "recruiter")).id;
  } else if (recruiterCompanyName !== undefined) {
    fields.viaCompanyId = null;
  }
  return fields;
}
