import type { RequestHandler } from "express";
import { pingDatabase } from "../dal/health.dal.js";

export const getHealth: RequestHandler = async (_req, res) => {
  try {
    await pingDatabase();
    res.json({ status: "ok", database: "up" });
  } catch (err) {
    console.error("Health check failed:", err);
    res.status(503).json({ status: "error", database: "down" });
  }
};
