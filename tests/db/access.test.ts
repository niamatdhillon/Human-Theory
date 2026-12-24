import { beforeAll, describe, expect, it } from "vitest";
import { freshDb } from "./harness";

// Fixtures use invented labels (Org A, Org B). No real people or organisations.
type Db = Awaited<ReturnType<typeof freshDb>>;
let t: Db;
type Who = "super_admin" | "ceo" | "coo" | "research_lead" | "analyst" | "project_manager" | "clientA" | "clientB" | "nobody";
const u = {} as Record<Who, string>;
const r: Record<string, string> = {};

beforeAll(async () => {
  t = await freshDb();
  for (const role of ["super_admin", "ceo", "coo", "research_lead", "analyst", "project_manager"] as const) {
    u[role] = await t.user(`${role}@example.test`, role);
  }
  u.clientA = await t.user("a@example.test", "client");
  u.clientB = await t.user("b@example.test", "client");
  u.nobody = await t.user("nobody@example.test");
  for (const k of ["A", "B"] as const) {
    r[`org${k}`] = await t.one("insert into organisations (name) values ($1) returning id", [`Org ${k}`]);
    r[`client${k}`] = await t.one("insert into clients (organisation_id, status) values ($1, 'active') returning id", [r[`org${k}`]]);
    r[`project${k}`] = await t.one("insert into projects (client_id, name, vertical, status) values ($1, $2, 'people', 'active') returning id", [r[`client${k}`], `Project ${k}`]);
    await t.db.query("insert into organisation_members (organisation_id, profile_id) values ($1, $2)", [r[`org${k}`], u[`client${k}`]]);
    r[`draft${k}`] = await t.one("insert into reports (project_id, title) values ($1, 'Draft') returning id", [r[`project${k}`]]);
    r[`released${k}`] = await t.one("insert into reports (project_id, title, status, released_at) values ($1, 'Released', 'released', now()) returning id", [r[`project${k}`]]);
  }
  await t.db.query("insert into project_members (project_id, profile_id, can_edit) values ($1, $2, true)", [r.projectA, u.project_manager]);
  await t.db.query("insert into financial_records (project_id, nature, direction, category, amount_minor, occurred_on) values ($1, 'actual', 'revenue', 'fees', 100, '2026-01-01')", [r.projectA]);
  r.study = await t.one("insert into research_studies (title, vertical, lead_id) values ('Study', 'research', $1) returning id", [u.research_lead]);
  await t.db.query("insert into participants (study_id) values ($1)", [r.study]);
  await t.db.query("insert into enquiries (kind, name, email, message, consented_at, sender_hash) values ('general', 'Test', 't@example.test', 'A test message', now(), 'x')");
  await t.db.query("insert into publications (slug, kind, title) values ('draft-one', 'article', 'Draft')");
  await t.db.query("insert into publications (slug, kind, title, status, published_at) values ('live-one', 'article', 'Live', 'published', now())");
});

const count = async (user: string | null, table: string) => (await t.as(user, `select 1 from ${table}`)).length;

describe("schema", () => {
  it("has row level security on every public table", async () => {
    const { rows } = await t.db.query("select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity");
    expect(rows).toEqual([]);
  });
  it("gives every table at least one policy", async () => {
    const { rows } = await t.db.query("select tablename from pg_tables where schemaname = 'public' and tablename not in (select tablename from pg_policies where schemaname = 'public')");
    expect(rows).toEqual([]);
  });
  it("creates a profile but no role for a new login", async () => {
    expect(await t.as(u.nobody, "select id from profiles")).toEqual([{ id: u.nobody }]);
    expect(await count(u.nobody, "user_roles")).toBe(0);
  });
});

describe("anonymous visitors", () => {
  it("see published work only", async () => {
    expect(await t.as(null, "select slug from publications")).toEqual([{ slug: "live-one" }]);
  });
  it.each(["enquiries", "clients", "participants", "profiles", "reports", "audit_logs"])("cannot read %s", async (table) => {
    await expect(count(null, table)).rejects.toThrow(/permission denied/);
  });
  it("see a study only when it is listed, and never its internals", async () => {
    expect(await count(null, "listed_studies")).toBe(0);
    await t.db.query("update research_studies set is_listed = true, public_summary = 'Summary', status = 'recruiting' where id = $1", [r.study]);
    expect(await t.as(null, "select public_summary, ethics_status from listed_studies")).toEqual([{ public_summary: "Summary", ethics_status: "not_submitted" }]);
    await expect(count(null, "research_studies")).rejects.toThrow(/permission denied/);
    await expect(t.as(u.ceo, "update listed_studies set title = 'x'")).rejects.toThrow(/permission denied/);
  });
  it("cannot write an enquiry around the server", async () => {
    await expect(t.as(null, "insert into enquiries (kind, name, email, message, consented_at, sender_hash) values ('general','x','x@x.test','xxxxxxxxxxxx',now(),'x')")).rejects.toThrow(/permission denied/);
  });
});

describe("clients", () => {
  it("see their own project and never another organisation's", async () => {
    expect(await t.as(u.clientA, "select name from projects")).toEqual([{ name: "Project A" }]);
    expect(await t.as(u.clientB, "select name from projects")).toEqual([{ name: "Project B" }]);
    expect(await t.as(u.clientA, "select name from organisations")).toEqual([{ name: "Org A" }]);
  });
  it("see released reports only", async () => {
    expect(await t.as(u.clientA, "select id from reports")).toEqual([{ id: r.releasedA }]);
  });
  it.each(["clients", "contacts", "tasks", "financial_records", "participants", "research_studies", "enquiries", "audit_logs", "partnerships"])("get nothing from %s", async (table) => {
    expect(await count(u.clientA, table)).toBe(0);
  });
  it("cannot change their own project or join another organisation", async () => {
    expect(await t.as(u.clientA, "update projects set name = 'x' returning id")).toEqual([]);
    await expect(t.as(u.clientA, "insert into organisation_members values ($1, $2)", [r.orgB, u.clientA])).rejects.toThrow(/row-level security/);
  });
  it("lose access when deactivated, and cannot reactivate themselves", async () => {
    await t.db.query("update profiles set is_active = false where id = $1", [u.clientB]);
    expect(await count(u.clientB, "projects")).toBe(0);
    await expect(t.as(u.clientB, "update profiles set is_active = true where id = $1", [u.clientB])).rejects.toThrow(/team.manage/);
  });
});

describe("staff", () => {
  it.each(["clientA", "analyst", "project_manager", "ceo", "coo", "nobody"] as const)("%s cannot grant themselves a role", async (who) => {
    await expect(t.as(u[who], "insert into user_roles (profile_id, role_key) values ($1, 'super_admin')", [u[who]])).rejects.toThrow(/row-level security/);
  });
  it("project managers see assigned projects and no finance", async () => {
    expect(await t.as(u.project_manager, "select name from projects")).toEqual([{ name: "Project A" }]);
    expect(await count(u.project_manager, "financial_records")).toBe(0);
  });
  it("COO reads finance but cannot write it", async () => {
    expect(await count(u.coo, "financial_records")).toBe(1);
    expect(await t.as(u.coo, "update financial_records set category = 'x' returning id")).toEqual([]);
  });
  it("analysts see a study only once assigned", async () => {
    expect(await count(u.analyst, "participants")).toBe(0);
    await t.db.query("insert into study_members (study_id, profile_id) values ($1, $2)", [r.study, u.analyst]);
    expect(await count(u.analyst, "participants")).toBe(1);
    expect(await t.as(u.analyst, "delete from participants returning id")).toEqual([]);
  });
  it("a research lead can create a study and read it back", async () => {
    const rows = await t.as(u.research_lead, "insert into research_studies (title, vertical) values ('New', 'brand') returning lead_id");
    expect(rows).toEqual([{ lead_id: u.research_lead }]);
  });
  it("project managers cannot release a report", async () => {
    await expect(t.as(u.project_manager, "update reports set status = 'released', released_at = now() where id = $1", [r.draftA])).rejects.toThrow(/reports.release/);
  });
});

describe("research integrity", () => {
  it("rejects ethics approval without evidence", async () => {
    await expect(t.db.query("update research_studies set ethics_status = 'approved' where id = $1", [r.study])).rejects.toThrow(/ethics_needs_evidence/);
  });
  it("stops a study lead recording their own approval", async () => {
    await expect(t.as(u.research_lead, "update research_studies set ethics_status = 'approved', ethics_body = 'x', ethics_reference = 'y' where id = $1", [r.study])).rejects.toThrow(/ethics.record/);
  });
  it("will not publish a survey without consent text", async () => {
    await expect(t.db.query("insert into surveys (study_id, title, slug, status) values ($1, 's', 'survey-one', 'published')", [r.study])).rejects.toThrow(/publish_needs_consent/);
  });
  it("will not publish a paper without method and limitations", async () => {
    await expect(t.db.query("insert into publications (slug, kind, title, status, published_at) values ('p', 'paper', 'P', 'published', now())")).rejects.toThrow(/research_needs_method/);
  });
  it("will not publish unevidenced outcomes or an unapproved case study", async () => {
    const insert = (cols: string, vals: string) => t.db.query(`insert into case_studies (slug, client_label, vertical, title, problem, approach, methodology, findings, recommendations, ${cols}) values ('c','x','brand','x','x','x','x','x','x', ${vals})`);
    await expect(insert("outcomes", "'grew'")).rejects.toThrow(/outcomes_need_evidence/);
    await expect(insert("status, published_at", "'published', now()")).rejects.toThrow(/publish_needs_approval/);
  });
  it("never rewrites a stored dataset version", async () => {
    const ds = await t.one("insert into datasets (study_id, name, source) values ($1, 'd', 'csv') returning id", [r.study]);
    await t.db.query("insert into dataset_versions (dataset_id, version, kind, storage_path, sha256, row_count, columns) values ($1, 1, 'source', 'p', repeat('a', 64), 1, '[]')", [ds]);
    await expect(t.db.query("update dataset_versions set row_count = 2")).rejects.toThrow(/immutable/);
  });
});

describe("audit log", () => {
  it("names changed fields without copying their values", async () => {
    await t.as(u.ceo, "update clients set notes = 'private remark' where id = $1", [r.clientA]);
    const { rows } = await t.db.query("select actor_id, action, changed_fields from audit_logs where table_name = 'clients' and action = 'update'");
    expect(rows).toEqual([{ actor_id: u.ceo, action: "update", changed_fields: ["notes"] }]);
  });
  it("cannot be edited, even by a super administrator", async () => {
    await expect(t.as(u.super_admin, "delete from audit_logs")).rejects.toThrow(/permission denied/);
  });
});
