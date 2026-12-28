import * as z from "zod";
import { COMPANY_TYPES } from "../../companies/types/companies.types.js";
import { CONTACT_TYPES, LINKEDIN_STATUSES } from "../../contacts/types/contacts.types.js";
import { EMPLOYMENT_SCOPES, JOB_FITS, WORK_MODES } from "../../jobs/types/jobs.types.js";
import { PLATFORM_TYPES } from "../../platforms/types/platforms.types.js";
import { PUBLICATION_TYPES } from "../../publications/types/publications.types.js";
import { SUBMIT_METHODS } from "../../submissions/types/submissions.types.js";
import { JOB_RECORD_TYPES } from "../../timeline/types/timeline.types.js";

// What the agent can send. The descriptions are the agent's instructions for each field. Lengths, links and
// dates are checked by the same parsers that check what the client sends.

// The highest integer in PostgreSQL
const id = z.number().int().positive().max(2_147_483_647);
const date = z.string().describe("YYYY-MM-DD");
const text = z.string().nullish();

const isNew = z
  .boolean()
  .optional()
  .describe("Only after an answer said that a similar one exists, and it is really a different one");

const contactFields = {
  companyName: text.describe(
    "The company the person works for. Linked to the existing company with this name, or added",
  ),
  companyType: z
    .enum(COMPANY_TYPES)
    .nullish()
    .describe("Used only when the company is added now. recruiter: it recruits for other companies"),
  jobTitle: text.describe("As written, such as 'Talent Acquisition Coordinator'"),
  type: z
    .enum(CONTACT_TYPES)
    .nullish()
    .describe(
      "hiring_manager: the job is in their own team. company_recruiter: a recruiter or HR employee of a company, " +
        "also when that company places its people at clients. external_recruiter: a freelance recruiter or a " +
        "placement agency's. employee_or_acquaintance: anyone else",
    ),
  phone: text,
  email: text,
  linkedinUrl: text.describe("Link to the person's profile"),
  linkedinStatus: z.enum(LINKEDIN_STATUSES).nullish().describe("Whether the user is connected to them. For a request that they just sent or that was accepted, use record_event"),
};

export const newContactSchema = z.strictObject({ name: z.string(), ...contactFields, isNew });
export type AgentNewContact = z.infer<typeof newContactSchema>;

export const contactRefSchema = z.union([
  z.strictObject({ id: id.describe("An existing contact") }),
  newContactSchema,
]);
export type AgentContactRef = z.infer<typeof contactRefSchema>;

export const contactChangesSchema = z.strictObject({
  id,
  name: z.string().optional(),
  ...contactFields,
});
export type AgentContactChanges = z.infer<typeof contactChangesSchema>;

const eventFields = {
  date: date.optional().describe("YYYY-MM-DD. Today when missing. A planned interview has its future date"),
  note: text.describe("Needed for a note. For a message, what was written"),
  submitMethod: z
    .enum(SUBMIT_METHODS)
    .nullish()
    .describe("How a CV or a message was sent. A message has only linkedin_message, whatsapp_or_phone, email, other"),
  submitTo: text.describe("To which address or person it was sent. For website, a link"),
  cvId: id.nullish().describe("Only for cv_ready and cv_sent: which CV, from get_overview or add_cv"),
};

const eventType = z
  .enum(JOB_RECORD_TYPES)
  .describe(
    "For a job, all of these. The first eleven set the job's stage, and rejected, no_response and not_relevant " +
      "close it. cv_ready: the CV is prepared and not sent yet. cv_received: they confirmed that they got the CV, also " +
      "automatically, with no other answer yet. connection_requested and connection_accepted: a LinkedIn connection request, which also sets the contact's linkedinStatus. For a contact, only message_sent, cv_sent, " +
      "replied, call, note and the connection types",
  );

const eventSchema = z.strictObject({ type: eventType, ...eventFields });

export const newEventSchema = z.strictObject({
  jobId: id.optional().describe("Give a jobId or a contactId. A job's event also shows on its contact"),
  contactId: id.optional(),
  type: eventType,
  ...eventFields,
});
export type AgentNewEvent = z.infer<typeof newEventSchema>;

export const eventChangesSchema = z.strictObject({
  jobId: id.optional().describe("The job or the contact that the event belongs to"),
  contactId: id.optional(),
  id: id.describe("The event's id, from get_record"),
  type: eventType.optional(),
  ...eventFields,
});
export type AgentEventChanges = z.infer<typeof eventChangesSchema>;

const jobFields = {
  workplaceName: text.describe(
    "The company where the job itself is, only when its name is known. Never the company that only recruits",
  ),
  workplaceDescription: text.describe(
    "When the workplace is not named: what the post says that it is, such as 'ארגון ביטחוני'. Leave out when it says " +
      "nothing. Never write that it is unknown, or what the project is",
  ),
  recruiterCompanyName: text.describe(
    "The agency, outsourcing or other company that recruits for the workplace, when it is not the workplace",
  ),
  submitMethod: z.enum(SUBMIT_METHODS).nullish().describe("How the post says to apply"),
  submitTo: text.describe("The address, number or person to apply to. For website, a link. For a job from a job board, the apply link on the company's own site, or nothing when the board takes the applications itself. For a post that leads to a job board, the link to the job there, not a shortened one"),
  location: text,
  workMode: z.enum(WORK_MODES).nullish(),
  employmentScope: z.enum(EMPLOYMENT_SCOPES).nullish(),
  experienceLevel: text.describe("Such as '3+ שנים'"),
  requirements: text.describe("Every requirement and advantage that the post lists, one per line. Always fill in when it lists any"),
  fit: z
    .enum(JOB_FITS)
    .nullish()
    .describe(
      "How well the job fits the user. Only when the user said it or you gave them your opinion, with the reasons in " +
        "notes. Leave out when it was not assessed",
    ),
  notes: text.describe("Anything else that matters and has no field of its own"),
};

const contactOfJob = contactRefSchema.describe("Whom to contact about the job");

const newJobFields = {
  role: z.string().describe("The job title, without the company"),
  ...jobFields,
  contact: contactOfJob
    .optional()
    .describe("Whom to contact about the job, when it is not the publication's contact or publisher"),
  firstEvent: eventSchema
    .optional()
    .describe("Only when the user said that they already applied or wrote to someone"),
  isNew,
};

const newJobSchema = z.strictObject(newJobFields);
export type AgentNewJob = z.infer<typeof newJobSchema>;

export const addJobSchema = z.strictObject({
  publicationId: id.optional().describe("The publication that the job is in"),
  ...newJobFields,
});
export type AgentAddJob = z.infer<typeof addJobSchema>;

export const jobChangesSchema = z.strictObject({
  id,
  role: z.string().optional(),
  ...jobFields,
  contact: contactOfJob.nullish(),
});
export type AgentJobChanges = z.infer<typeof jobChangesSchema>;

const publicationFields = {
  url: text.describe("Link to the post or the ad itself. Leave out when it is not known"),
  text: text.describe("The full text of the post, copied word for word"),
  publishedDate: date.nullish().describe("YYYY-MM-DD, counted back from today when it says '2 days ago'"),
  publisherName: text.describe("The name of a page or a group that published it. For a person, use publisher. Leave out for a job from a job board, such as Job Space or HireMeTech"),
};

export const newPublicationSchema = z.strictObject({
  platformName: z
    .string()
    .describe("Where it was published, such as LinkedIn. One of the platforms in get_overview, or a new one"),
  platformType: z
    .enum(PLATFORM_TYPES)
    .nullish()
    .describe(
      "Used only when the platform is added now. job_board: a site that only lists jobs. network: posts and people too, such as LinkedIn",
    ),
  type: z
    .enum(PUBLICATION_TYPES)
    .describe("job: it offers jobs. contact: only a person worth contacting. other: an event, a group, a tip"),
  ...publicationFields,
  publisher: contactRefSchema.optional().describe("The person who published it"),
  contact: contactRefSchema
    .optional()
    .describe(
      "Whom to contact, when it is not the publisher. When the post only sends people to a job on a job board, such " +
        "as HireMeTech, its publisher is not the contact, unless the post says to write to them. Then send them here too",
    ),
  jobs: z.array(newJobSchema).max(20).optional().describe("Every job that it offers. Needed for type job"),
});
export type AgentNewPublication = z.infer<typeof newPublicationSchema>;

export const publicationChangesSchema = z.strictObject({
  id,
  platformName: z.string().optional(),
  type: z.enum(PUBLICATION_TYPES).optional(),
  ...publicationFields,
  publisher: contactRefSchema.nullish(),
  contact: contactRefSchema.nullish(),
  notRelevant: z.boolean().optional(),
  closed: z.boolean().optional().describe("Only for a publication without jobs"),
});
export type AgentPublicationChanges = z.infer<typeof publicationChangesSchema>;

export const companyChangesSchema = z.strictObject({
  id,
  name: z.string().optional(),
  type: z.enum(COMPANY_TYPES).optional(),
  careersUrl: text.describe(
    "The page on the company's own site that lists its open jobs. Never the link of one job, or a page on a job board. " +
      "A company that has it is in the user's list of companies to follow",
  ),
  lastCheckedDate: date
    .nullish()
    .describe(
      "YYYY-MM-DD, never in the future. The last time that the user, or you for them, looked for jobs in that page. " +
        "Saving a job from another place is not a check",
    ),
});
export type AgentCompanyChanges = z.infer<typeof companyChangesSchema>;

const taskFields = {
  messageText: text.describe("A message that the user can copy and send"),
  jobId: id.nullish().describe("The job that the task is about. It also shows on the job's contact"),
  contactId: id.nullish().describe("Only when the task is not about a job. Never together with a jobId"),
  dueTime: z
    .string()
    .nullish()
    .describe("HH:MM, 24 hours, Israel time. Only when the user gave a time, and then not in the title"),
};

export const newTaskSchema = z.strictObject({ title: z.string(), dueDate: date, ...taskFields });

export const taskChangesSchema = z.strictObject({
  id,
  title: z.string().optional(),
  dueDate: date.optional(),
  ...taskFields,
});
export type AgentTaskChanges = z.infer<typeof taskChangesSchema>;

export const completeTaskSchema = z.strictObject({
  id,
  event: eventSchema
    .optional()
    .describe("What to record in the timeline of the task's job or contact, such as message_sent"),
});
export type AgentTaskCompletion = z.infer<typeof completeTaskSchema>;

export const newCvSchema = z.strictObject({
  name: z
    .string()
    .describe("How the user will recognize this version, such as the company or the role it was made for"),
  fileName: z.string().describe("The file's own name: a .pdf, .doc or .docx file of up to 5 MB"),
});

export const searchSchema = z.strictObject({
  terms: z
    .array(z.string())
    .min(1)
    .max(20)
    .describe("Names, a role, a company, an email, a link. A record that has any one of them is found"),
});

export const recordSchema = z.strictObject({
  kind: z.enum(["job", "publication", "contact"]),
  id,
});
export type AgentRecordRef = z.infer<typeof recordSchema>;
