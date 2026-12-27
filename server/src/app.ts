import express from "express";
import { agentRouter } from "./features/agent/router/agent.routes.js";
import {
  agentConnectionsRouter,
  oauthRouter,
  wellKnownRouter,
} from "./features/agent-access/router/agentAccess.routes.js";
import { authRouter } from "./features/auth/router/auth.routes.js";
import { companiesRouter } from "./features/companies/router/companies.routes.js";
import { contactsRouter } from "./features/contacts/router/contacts.routes.js";
import { cvsRouter } from "./features/cvs/router/cvs.routes.js";
import { cvUploadsRouter } from "./features/cvs/router/cvUploads.routes.js";
import { goalsRouter } from "./features/goals/router/goals.routes.js";
import { healthRouter } from "./features/health/router/health.routes.js";
import { jobsRouter } from "./features/jobs/router/jobs.routes.js";
import { platformsRouter } from "./features/platforms/router/platforms.routes.js";
import { publicationsRouter } from "./features/publications/router/publications.routes.js";
import { tasksRouter } from "./features/tasks/router/tasks.routes.js";
import { timelineRouter } from "./features/timeline/router/timeline.routes.js";
import { usersRouter } from "./features/users/router/users.routes.js";
import { config } from "./shared/config/config.js";
import { clientApp } from "./shared/middleware/clientApp.js";
import { errorHandler, notFound } from "./shared/middleware/errorHandlers.js";

export const app = express();

app.use(express.json());

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/platforms", platformsRouter);
app.use("/api/publications", publicationsRouter);
app.use("/api/companies", companiesRouter);
app.use("/api/contacts", contactsRouter);
app.use("/api/jobs", jobsRouter);
app.use("/api/cvs", cvsRouter);
app.use("/api/cv-uploads", cvUploadsRouter);
app.use("/api/timeline", timelineRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/goals", goalsRouter);
app.use("/api/agent-connections", agentConnectionsRouter);
app.use("/api/oauth", oauthRouter);

// For AI agents, such as Claude
app.use("/.well-known", wellKnownRouter);
app.use("/mcp", agentRouter);

// In development, Vite serves the client.
if (config.isProduction) app.use(clientApp);

app.use(notFound);
app.use(errorHandler);
