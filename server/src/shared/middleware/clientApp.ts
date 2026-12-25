import path from "node:path";
import express, { Router } from "express";

const clientDir = path.join(import.meta.dirname, "../../../../client/dist");

// Serves the built client, so that in production the page and the API share one origin, as in development.
export const clientApp = Router();

// Vite puts a content hash in these file names, so browsers can keep them.
clientApp.use(
  "/assets",
  express.static(path.join(clientDir, "assets"), { immutable: true, maxAge: "1y" }),
);
clientApp.use(express.static(clientDir));

// The client handles its own routes, such as /jobs/5, so they all get the same page.
// A missing asset stays a 404: a file from an older deploy must not load as HTML.
clientApp.get(/^\/(?!(api|assets)(\/|$))/, (_req, res) => {
  res.sendFile("index.html", { root: clientDir });
});
