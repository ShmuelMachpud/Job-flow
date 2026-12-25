import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import {
  createPlatform,
  deletePlatform,
  getPlatforms,
  updatePlatform,
} from "../controller/platforms.controller.js";

export const platformsRouter = Router();

platformsRouter.use(requireAuth);

platformsRouter.get("/", getPlatforms);
platformsRouter.post("/", createPlatform);
platformsRouter.put("/:id", updatePlatform);
platformsRouter.delete("/:id", deletePlatform);
