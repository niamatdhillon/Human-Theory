import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Applies pending migrations in order, each in its own transaction.
 * @param {{ exec: (sql: string) => Promise<unknown>, applied: () => Promise<string[]>, local?: boolean }} db
 * @param {string} [root]
 */
export async function applyMigrations(db, root = process.cwd()) {
  const dir = path.join(root, "supabase", "migrations");
  await db.exec("create schema if not exists ops; create table if not exists ops.migrations (name text primary key, applied_at timestamptz not null default now())");
  const done = new Set(await db.applied());
  if (db.local && done.size === 0) {
    await db.exec(await readFile(path.join(root, "supabase", "local-shim.sql"), "utf8"));
  }
  const files = (await readdir(dir)).filter((f) => /^\d+_[a-z_]+\.sql$/.test(f)).sort();
  const ran = [];
  for (const file of files) {
    if (done.has(file)) continue;
    const sql = await readFile(path.join(dir, file), "utf8");
    await db.exec(`begin;\n${sql}\ninsert into ops.migrations (name) values ('${file}');\ncommit;`);
    ran.push(file);
  }
  return ran;
}

/**
 * The driver connects in the clear unless told otherwise. Only a database on
 * this machine may do that.
 * @param {string} url
 * @returns {"require" | false}
 */
export const sslFor = (url) => (["localhost", "127.0.0.1"].includes(new URL(url).hostname) ? false : "require");
