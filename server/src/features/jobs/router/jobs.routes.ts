import { Router } from "express";
import { requireAuth } from "../../auth/middleware/requireAuth.js";
import {
  createJob,
  deleteJob,
  getJobById,
  getJobs,
  updateJob,
} from "../controller/jobs.controller.js";

export const jobsRouter = Router();

jobsRouter.use(requireAuth);

jobsRouter.get("/", getJobs);
jobsRouter.post("/", createJob);
jobsRouter.get("/:id", getJobById);
jobsRouter.put("/:id", updateJob);
jobsRouter.delete("/:id", deleteJob);
