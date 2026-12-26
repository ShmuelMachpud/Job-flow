import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import {
  createPublication,
  deletePublication,
  getPublicationById,
  getPublications,
  updatePublication,
} from "../controller/publications.controller.js";

export const publicationsRouter = Router();

publicationsRouter.use(requireAuth);

publicationsRouter.get("/", getPublications);
publicationsRouter.post("/", createPublication);
publicationsRouter.get("/:id", getPublicationById);
publicationsRouter.put("/:id", updatePublication);
publicationsRouter.delete("/:id", deletePublication);
