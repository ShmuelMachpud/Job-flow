import express from "express";
import { authRouter } from "./features/auth/router/auth.routes.js";
import { healthRouter } from "./features/health/router/health.routes.js";
import { platformsRouter } from "./features/platforms/router/platforms.routes.js";
import { usersRouter } from "./features/users/router/users.routes.js";
import { errorHandler, notFound } from "./shared/middleware/errorHandlers.js";

export const app = express();

app.use(express.json());

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/platforms", platformsRouter);

app.use(notFound);
app.use(errorHandler);
