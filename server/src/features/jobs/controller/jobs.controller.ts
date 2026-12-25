import type { RequestHandler } from "express";
import { parseId } from "../../../shared/utils/parseId.js";
import { getAuthenticatedUser } from "../../auth/middleware/requireAuth.js";
import { addJob, editJob, getJob, listJobs, removeJob } from "../service/jobs.service.js";
import { parseFirstEvent, parseJobInput } from "../utils/jobInput.js";

export const getJobs: RequestHandler = async (_req, res) => {
  const jobs = await listJobs(getAuthenticatedUser(res).id);
  res.json({ jobs });
};

export const getJobById: RequestHandler = async (req, res) => {
  const job = await getJob(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.json({ job });
};

export const createJob: RequestHandler = async (req, res) => {
  const input = parseJobInput(req.body);
  const firstEvent = parseFirstEvent(req.body);
  const job = await addJob(getAuthenticatedUser(res).id, input, firstEvent);
  res.status(201).json({ job });
};

export const updateJob: RequestHandler = async (req, res) => {
  const id = parseId(req.params.id);
  const input = parseJobInput(req.body);
  const job = await editJob(getAuthenticatedUser(res).id, id, input);
  res.json({ job });
};

export const deleteJob: RequestHandler = async (req, res) => {
  await removeJob(getAuthenticatedUser(res).id, parseId(req.params.id));
  res.status(204).end();
};
