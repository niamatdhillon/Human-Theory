// Applies migrations to the database in DATABASE_URL. Use the session/direct
// connection string, not the transaction pooler.
import postgres from "postgres";
import { applyMigrations, sslFor } from "../src/server/apply-migrations.mjs";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Local development applies migrations by itself; this script is for a hosted database.");
  process.exit(1);
}
const sql = postgres(url, { max: 1, prepare: false, ssl: sslFor(url) });
try {
  const ran = await applyMigrations({
    exec: (text) => sql.unsafe(text),
    applied: async () => (await sql`select name from ops.migrations`).map((r) => r.name),
  });
  console.log(ran.length ? `Applied: ${ran.join(", ")}` : "Already up to date.");
} finally {
  await sql.end();
}
