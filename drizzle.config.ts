import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";

// Explicitly tell Drizzle to read the .env.local file
dotenv.config({ path: ".env.local" });

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
    ssl: true,
  },
  verbose: true,
  strict: true,
});