import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import { createGoal, deleteGoal, getGoals, updateGoal } from "../controller/goals.controller.js";

export const goalsRouter = Router();

goalsRouter.use(requireAuth);

goalsRouter.get("/", getGoals);
goalsRouter.post("/", createGoal);
goalsRouter.put("/:id", updateGoal);
goalsRouter.delete("/:id", deleteGoal);
