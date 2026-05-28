import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

// Create a connection pool to your Supabase database
const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});

// Export the 'db' object so you can use it in any API route or Server Component
export const db = drizzle(pool, { schema });