import "server-only";
import type { PGlite } from "@electric-sql/pglite";
import type { Sql } from "postgres";
import { applyMigrations, sslFor } from "./apply-migrations.mjs";

export type Query = <T>(text: string, params?: unknown[]) => Promise<T[]>;
type Database = { transaction: <R>(fn: (q: Query) => Promise<R>) => Promise<R> };

const cache = globalThis as unknown as { __htDb?: Promise<Database> };

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL || (process.env.HT_LOCAL_DB && !process.env.VERCEL));
}

async function connect(): Promise<Database> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    // prepare: false is required by Supabase's transaction pooler.
    // fetch_types: false because the driver otherwise looks up our enum types on a second
    // connection while the first waits inside its transaction: a full pool would deadlock.
    const sql: Sql = postgres(url, { prepare: false, max: 5, idle_timeout: 20, fetch_types: false, ssl: sslFor(url) });
    return {
      transaction: (fn) =>
        sql.begin((tx) =>
          fn(async <T,>(text: string, params: unknown[] = []) => (await tx.unsafe(text, params as never[])) as unknown as T[]),
        ) as unknown as Promise<never>,
    };
  }
  if (!databaseConfigured()) throw new Error("No database is configured. See .env.example.");
  const { mkdir } = await import("node:fs/promises");
  const { PGlite: Local } = await import("@electric-sql/pglite");
  await mkdir(process.env.HT_LOCAL_DB!, { recursive: true });
  const db: PGlite = new Local(process.env.HT_LOCAL_DB!);
  await applyMigrations({
    local: true,
    exec: (sql: string) => db.exec(sql),
    applied: async () => (await db.query<{ name: string }>("select name from ops.migrations")).rows.map((r) => r.name),
  });
  return {
    transaction: (fn) => db.transaction((tx) => fn(async <T,>(text: string, params: unknown[] = []) => (await tx.query<T>(text, params)).rows)) as Promise<never>,
  };
}

function database() {
  cache.__htDb ??= connect().catch((error) => {
    cache.__htDb = undefined; // let the next request retry
    throw error;
  });
  return cache.__htDb;
}

/** Run as a signed-in user. Row Level Security decides what comes back. */
export async function asUser<R>(userId: string, fn: (q: Query) => Promise<R>) {
  return (await database()).transaction(async (q) => {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: userId, role: "authenticated" })]);
    await q("set local role authenticated");
    return fn(q);
  });
}

/** Run as a visitor: published work only. */
export async function asVisitor<R>(fn: (q: Query) => Promise<R>) {
  return (await database()).transaction(async (q) => {
    await q("set local role anon");
    return fn(q);
  });
}

/** Bypasses Row Level Security. Only for server-owned writes with their own validation. */
export async function asSystem<R>(fn: (q: Query) => Promise<R>) {
  return (await database()).transaction(fn);
}
