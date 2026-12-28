import type { Queryable } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { findCompanies, insertCompany } from "../../companies/dal/companies.dal.js";
import type { Company, CompanyType } from "../../companies/types/companies.types.js";
import { parseCompanyInput } from "../../companies/utils/companyInput.js";
import { findContacts, insertContact } from "../../contacts/dal/contacts.dal.js";
import type { ContactInput } from "../../contacts/types/contacts.types.js";
import { parseContactInput } from "../../contacts/utils/contactInput.js";
import { findPlatforms, insertPlatform } from "../../platforms/dal/platforms.dal.js";
import type { Platform, PlatformType } from "../../platforms/types/platforms.types.js";
import { parsePlatformInput } from "../../platforms/utils/platformInput.js";
import type { AgentContactRef, AgentNewContact } from "../types/agent.types.js";
import { isSameText } from "../utils/sameText.js";
import { getJobBoardHost } from "../../../shared/utils/jobBoards.js";

interface AddedRecord {
  kind: "platform" | "company" | "contact";
  id: number;
  name: string;
}

export type RecordResolver = Awaited<ReturnType<typeof createRecordResolver>>;

// Finds the records that the agent names, and adds the ones that do not exist yet. One resolver serves one
// request, so a person or a company that is named twice in it is added once.
export async function createRecordResolver(userId: number, db: Queryable) {
  const [platforms, companies, contacts] = await Promise.all([
    findPlatforms(userId),
    findCompanies(userId),
    findContacts(userId),
  ]);
  const addedContacts: { id: number; name: string }[] = [];
  // Told to the agent, so that it can tell the user.
  const added: AddedRecord[] = [];

  // The type is only for a new platform.
  async function getPlatform(name: string, type?: PlatformType | null): Promise<Platform> {
    const boardHost = getJobBoardHost(name);
    const existing =
      platforms.find((platform) => isSameText(platform.name, name)) ??
      platforms.find(
        (platform) => boardHost !== null && getJobBoardHost(platform.name) === boardHost,
      );
    if (existing) return existing;

    const newType = boardHost ? "job_board" : (type ?? "network");
    const platform = await insertPlatform(userId, parsePlatformInput({ name, type: newType }), db);
    platforms.push(platform);
    added.push({ kind: "platform", id: platform.id, name: platform.name });
    return platform;
  }

  // The type is only for a new company.
  async function getCompany(name: string, type: CompanyType): Promise<Company> {
    const existing = companies.find((company) => isSameText(company.name, name));
    if (existing) return existing;

    const company = await insertCompany(userId, parseCompanyInput({ name, type }), db);
    companies.push(company);
    added.push({ kind: "company", id: company.id, name: company.name });
    return company;
  }

  async function getContactId(ref: AgentContactRef): Promise<number> {
    if ("id" in ref) {
      if (!contacts.some((contact) => contact.id === ref.id)) {
        throw new HttpError(404, `There is no contact with id ${ref.id}`);
      }
      return ref.id;
    }

    const justAdded = addedContacts.find((contact) => isSameText(contact.name, ref.name));
    if (justAdded) return justAdded.id;

    const similar = contacts.filter((contact) => isSameText(contact.name, ref.name));
    if (similar.length > 0 && !ref.isNew) {
      const list = similar.map(({ id, companyName, jobTitle }) =>
        [`id ${id}`, companyName, jobTitle].filter(Boolean).join(", "),
      );
      throw new HttpError(
        409,
        `Nothing was saved. A contact named ${ref.name} already exists (${list.join("; ")}). ` +
          "If it is the same person, send only the id. If it is a different person, send isNew: true",
      );
    }

    const input = await toContactInput(ref);
    const id = await insertContact(userId, input, db);
    addedContacts.push({ id, name: input.name });
    added.push({ kind: "contact", id, name: input.name });
    return id;
  }

  async function toContactInput(contact: AgentNewContact): Promise<ContactInput> {
    const { companyName, companyType, ...fields } = contact;
    const type = companyType ?? (contact.type === "external_recruiter" ? "recruiter" : "employer");
    const company = companyName?.trim() ? await getCompany(companyName, type) : null;
    return parseContactInput({ ...fields, companyId: company?.id });
  }

  return { getPlatform, getCompany, getContactId, added };
}
