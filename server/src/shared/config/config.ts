import "dotenv/config";

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`Invalid PORT: ${process.env.PORT}`);
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
}

const isProduction = process.env.NODE_ENV === "production";

// The address that users and agents open. Render sets RENDER_EXTERNAL_URL by itself, and in development it is
// Vite's address, which forwards to this server.
const publicUrl =
  process.env.PUBLIC_URL?.trim() ||
  process.env.RENDER_EXTERNAL_URL ||
  (isProduction ? `http://localhost:${port}` : "http://localhost:5173");
if (!URL.canParse(publicUrl)) throw new Error(`Invalid PUBLIC_URL: ${publicUrl}`);

export const config = {
  port,
  databaseUrl,
  // Optional: without it the server runs, but signing in returns 503.
  googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || undefined,
  isProduction,
  // With no slash at the end.
  publicUrl: new URL(publicUrl).origin,
};
