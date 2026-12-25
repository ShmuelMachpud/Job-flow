import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import {
  createCompany,
  deleteCompany,
  getCompanies,
  updateCompany,
} from "../controller/companies.controller.js";

export const companiesRouter = Router();

companiesRouter.use(requireAuth);

companiesRouter.get("/", getCompanies);
companiesRouter.post("/", createCompany);
companiesRouter.put("/:id", updateCompany);
companiesRouter.delete("/:id", deleteCompany);
