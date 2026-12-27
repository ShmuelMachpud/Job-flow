import type { RequestHandler } from "express";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import {
  addCompany,
  editCompany,
  getCompany,
  listCompanies,
  removeCompany,
} from "../service/companies.service.js";
import { parseCompanyInput } from "../utils/companyInput.js";

export const getCompanies: RequestHandler = async (_req, res) => {
  const companies = await listCompanies(getAuthenticatedUser(res).id);
  res.json({ companies });
};

export const getCompanyById: RequestHandler = async (req, res) => {
  const company = await getCompany(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.json({ company });
};

export const createCompany: RequestHandler = async (req, res) => {
  const input = parseCompanyInput(req.body);
  const company = await addCompany(getAuthenticatedUser(res).id, input);
  res.status(201).json({ company });
};

export const updateCompany: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const input = parseCompanyInput(req.body);
  const company = await editCompany(getAuthenticatedUser(res).id, id, input);
  res.json({ company });
};

export const deleteCompany: RequestHandler = async (req, res) => {
  await removeCompany(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};
