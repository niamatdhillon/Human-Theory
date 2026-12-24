// Fills a SEPARATE local database with obviously fake records, so populated
// layouts can be reviewed. Refuses to run against a hosted database.
import { mkdir, rm } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { applyMigrations } from "../src/server/apply-migrations.mjs";

if (process.env.DATABASE_URL) {
  console.error("DATABASE_URL is set. Demo data never goes into a hosted database.");
  process.exit(1);
}
const dir = process.argv[2] ?? ".data/demo";
if (!/^\.data\/[a-z0-9-]+$/.test(dir) || dir === ".data/pglite") {
  console.error("Demo data only goes into its own folder under .data.");
  process.exit(1);
}
await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });
const db = new PGlite(dir);
await applyMigrations({
  local: true,
  exec: (sql) => db.exec(sql),
  applied: async () => (await db.query("select name from ops.migrations")).rows.map((r) => r.name),
});
const filler = "DEMO DATA. Placeholder text that shows how a published piece is laid out. It describes no real study.\n\nA second placeholder paragraph.";
const pubs = [
  ["demo-article-people", "article", "people", "DEMO DATA: an article about meetings"],
  ["demo-paper-research", "paper", "research", "DEMO DATA: a research paper about choice"],
  ["demo-report-brand", "industry_report", "brand", "DEMO DATA: an industry report about trust"],
  ["demo-story-research", "data_story", "research", "DEMO DATA: a data story about habits"],
];
for (const [i, [slug, kind, vertical, title]] of pubs.entries()) {
  await db.query(
    `insert into publications (slug, kind, vertical, title, standfirst, body, authors, method, limitations, status, published_at)
     values ($1, $2, $3, $4, 'Placeholder summary. Not a real publication.', $5, '{"Demo Author"}', 'DEMO DATA. No study was run.', 'DEMO DATA. There are no findings here.', 'published', now() - $6 * interval '1 day')`,
    [slug, kind, vertical, title, filler, i]);
}
// Sign-ins used by the end-to-end tests; the ids match tests/e2e/auth-stub.mjs.
const people = [["00000000-0000-4000-8000-000000000001", "ceo@example.test", "ceo", "Demo Founder"], ["00000000-0000-4000-8000-000000000002", "client@example.test", "client", "Demo Client"], ["00000000-0000-4000-8000-000000000003", "norole@example.test", null, ""],
  ["00000000-0000-4000-8000-000000000004", "admin@example.test", "super_admin", "Demo Administrator"], ["00000000-0000-4000-8000-000000000005", "analyst@example.test", "analyst", "Demo Analyst"],
  ["00000000-0000-4000-8000-000000000006", "coo@example.test", "coo", "Demo Operations Founder"], ["00000000-0000-4000-8000-000000000007", "newcomer@example.test", null, "Demo Newcomer"]];
for (const [id, email, role, name] of people) {
  await db.query("insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)", [id, email, { full_name: name }]);
  if (role) await db.query("insert into user_roles (profile_id, role_key) values ($1, $2)", [id, role]);
}
for (const [org, member] of [["DEMO DATA Organisation A", people[1][0]], ["DEMO DATA Organisation B", null]]) {
  const { rows: [o] } = await db.query("insert into organisations (name) values ($1) returning id", [org]);
  const { rows: [c] } = await db.query("insert into clients (organisation_id, status) values ($1, 'active') returning id", [o.id]);
  await db.query("insert into projects (client_id, name, vertical, status, due_on) values ($1, $2, 'people', 'active', current_date + 14)", [c.id, `Project for ${org}`]);
  if (member) await db.query("insert into organisation_members values ($1, $2)", [o.id, member]);
}
await db.close();
console.log(`Demo data ready in ${dir}`);
