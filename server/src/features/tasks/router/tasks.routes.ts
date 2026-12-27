import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import {
  createTask,
  deleteTask,
  getTasks,
  markDone,
  markOpen,
  updateTask,
} from "../controller/tasks.controller.js";

export const tasksRouter = Router();

tasksRouter.use(requireAuth);

tasksRouter.get("/", getTasks);
tasksRouter.post("/", createTask);
tasksRouter.put("/:id", updateTask);
tasksRouter.post("/:id/done", markDone);
tasksRouter.post("/:id/reopen", markOpen);
tasksRouter.delete("/:id", deleteTask);
