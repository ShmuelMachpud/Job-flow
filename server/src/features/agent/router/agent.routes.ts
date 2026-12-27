import { Router } from "express";
import { requireAgentAuth } from "../../agent-access/middleware/requireAgentAuth.js";
import { handleAgentRequest } from "../controller/agent.controller.js";

export const agentRouter = Router();

agentRouter.use(requireAgentAuth);

agentRouter.all("/", handleAgentRequest);
