import "dotenv/config";

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`Invalid PORT: ${process.env.PORT}`);
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
}

export const config = {
  port,
  databaseUrl,
  // Optional: without it the server runs, but signing in returns 503.
  googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || undefined,
  isProduction: process.env.NODE_ENV === "production",
};
