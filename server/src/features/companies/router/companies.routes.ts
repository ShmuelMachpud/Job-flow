import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import {
  createCompany,
  deleteCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
} from "../controller/companies.controller.js";

export const companiesRouter = Router();

companiesRouter.use(requireAuth);

companiesRouter.get("/", getCompanies);
companiesRouter.post("/", createCompany);
companiesRouter.get("/:id", getCompanyById);
companiesRouter.put("/:id", updateCompany);
companiesRouter.delete("/:id", deleteCompany);
