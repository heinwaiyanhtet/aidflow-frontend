import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export const projectDirectory = fileURLToPath(
  new URL("../../", import.meta.url),
);
const localEnv = resolve(projectDirectory, ".env.e2e.local");
if (existsSync(localEnv)) loadEnvFile(localEnv);
export const backendDirectory =
  process.env.E2E_BACKEND_DIR ||
  resolve(projectDirectory, "../dsiasia-impact-tracker-backend");
const configuredUrl = process.env.E2E_DATABASE_URL;
if (!configuredUrl)
  throw new Error(
    "Set E2E_DATABASE_URL in .env.e2e.local. See .env.e2e.example and TESTING.md.",
  );
const database = new URL(configuredUrl);
if (
  !["postgres:", "postgresql:"].includes(database.protocol) ||
  !["localhost", "127.0.0.1", "[::1]"].includes(database.hostname) ||
  database.searchParams.has("host") ||
  !/^\/[a-zA-Z0-9_-]+_test$/.test(database.pathname)
)
  throw new Error(
    "Browser tests require a local database whose name ends in _test.",
  );
export const testDatabaseUrl = configuredUrl;
export const apiOrigin = "http://127.0.0.1:3102";
