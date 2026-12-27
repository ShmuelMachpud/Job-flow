import type { Contact } from "../../contacts/types/contacts.types.js";
import type { Job } from "../../jobs/types/jobs.types.js";

// What an answer reminds the agent to complete. A null is left out of the answer.

export function toNote(...reminders: (string | null)[]): { note?: string } {
  const note = reminders.filter((reminder) => reminder !== null).join("\n");
  return note ? { note } : {};
}

export function getRequirementsReminder(jobs: Job[]): string | null {
  const missing = jobs.filter((job) => job.requirements === null);
  if (missing.length === 0) return null;
  const list = missing.map(({ id, role }) => `id ${id}, ${role}`).join("; ");
  return `Saved without requirements: ${list}. If the post lists any, add them now with update_job.`;
}

// Only the profile link is worth a question of its own. The rest is asked along with it.
export function getContactReminder(contacts: Contact[]): string | null {
  const missing = contacts.filter(isWithoutProfile);
  if (missing.length === 0) return null;
  const list = missing
    .map((contact) => {
      const alsoMissing = [!contact.email && "email", !contact.phone && "phone"].filter(Boolean);
      const details = ["LinkedIn profile link", ...alsoMissing].join(", ");
      return `id ${contact.id}, ${contact.name} (${details})`;
    })
    .join("; ");
  return (
    `Contacts with missing details: ${list}. If they are anywhere in this chat, add them now with update_contact. ` +
    "Otherwise ask the user in one short question, first of all for the profile link, and add what they answer. " +
    "Never guess a detail, and do not ask again for what the user does not have."
  );
}

export function isWithoutProfile({ linkedinUrl }: Contact): boolean {
  return linkedinUrl === null;
}
