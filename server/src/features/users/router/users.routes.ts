import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import { getMe } from "../controller/users.controller.js";

export const usersRouter = Router();

usersRouter.get("/me", requireAuth, getMe);
