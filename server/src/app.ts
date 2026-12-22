import express from "express";
import { errorHandler, notFound } from "./middleware.js";
import { healthRouter } from "./routes/health.js";

export const app = express();

app.use(express.json());

app.use("/api/health", healthRouter);

app.use(notFound);
app.use(errorHandler);
