import { PGlite } from "@electric-sql/pglite";
import { applyMigrations } from "../../src/server/apply-migrations.mjs";

export async function freshDb() {
  const db = new PGlite();
  await applyMigrations({
    local: true,
    exec: (sql: string) => db.exec(sql),
    applied: async () => (await db.query<{ name: string }>("select name from ops.migrations")).rows.map((r) => r.name),
  });

  /** Run one statement exactly as a signed-in user (or anon) would. */
  async function as<T = Record<string, unknown>>(user: string | null, sql: string, params: unknown[] = []) {
    return db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [user ? JSON.stringify({ sub: user }) : ""]);
      await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
      return (await tx.query<T>(sql, params)).rows;
    });
  }
  async function one(sql: string, params: unknown[] = []): Promise<string> {
    return ((await db.query<{ id: string }>(sql, params)).rows[0] as { id: string }).id;
  }
  async function user(email: string, role?: string) {
    const id = await one("insert into auth.users (email) values ($1) returning id", [email]);
    if (role) await db.query("insert into user_roles (profile_id, role_key) values ($1, $2)", [id, role]);
    return id;
  }
  return { db, as, one, user };
}
