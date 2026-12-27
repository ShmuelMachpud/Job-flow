import { isUniqueViolation } from "../../../shared/db/dbErrors.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import {
  deleteCompany,
  findCompanies,
  findCompany,
  insertCompany,
  updateCompany,
} from "../dal/companies.dal.js";
import type { Company, CompanyInput } from "../types/companies.types.js";

export function listCompanies(userId: number): Promise<Company[]> {
  return findCompanies(userId);
}

export async function getCompany(userId: number, id: number): Promise<Company> {
  const company = await findCompany(userId, id);
  if (!company) throw companyNotFound();
  return company;
}

export async function isOwnCompany(userId: number, id: number): Promise<boolean> {
  return (await findCompany(userId, id)) !== null;
}

export async function addCompany(userId: number, input: CompanyInput): Promise<Company> {
  try {
    return await insertCompany(userId, input);
  } catch (err) {
    throw toNameTakenError(err);
  }
}

export async function editCompany(
  userId: number,
  id: number,
  input: CompanyInput,
): Promise<Company> {
  let company: Company | null;
  try {
    company = await updateCompany(userId, id, input);
  } catch (err) {
    throw toNameTakenError(err);
  }
  if (!company) throw companyNotFound();
  return company;
}

export async function removeCompany(userId: number, id: number): Promise<void> {
  if (!(await deleteCompany(userId, id))) throw companyNotFound();
}

// The same answer for a missing company and for another user's company.
function companyNotFound(): HttpError {
  return new HttpError(404, "Company not found");
}

function toNameTakenError(err: unknown): unknown {
  return isUniqueViolation(err)
    ? new HttpError(409, "A company with this name already exists")
    : err;
}
