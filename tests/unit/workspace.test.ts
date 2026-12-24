import { describe, expect, it } from "vitest";
import { sslFor } from "@/server/apply-migrations.mjs";
import { schemas, toMinor, toSlug } from "@/lib/workspace";

const id = "00000000-0000-4000-8000-000000000001";

describe("money", () => {
  it("turns rupees into whole paise without float drift", () => {
    expect(toMinor("12500")).toBe(1250000);
    expect(toMinor("₹1,25,000.10")).toBe(12500010);
    expect(toMinor("0.07")).toBe(7);
    expect(toMinor("19.9")).toBe(1990);
  });
  it.each(["", "abc", "-5", "1.234", "1e5", "."])("rejects %j", (v) => expect(toMinor(v)).toBeNull());
  it("rejects zero and a payment status on a forecast", () => {
    const base = { nature: "forecast", direction: "revenue", category: "Fees", occurred_on: "2026-01-01" };
    expect(schemas.money.safeParse({ ...base, amount: "0" }).success).toBe(false);
    expect(schemas.money.safeParse({ ...base, amount: "10", payment_status: "paid" }).success).toBe(false);
    expect(schemas.money.safeParse({ ...base, amount: "10", payment_status: "" }).data).toMatchObject({ amount: 1000, payment_status: null });
  });
});

describe("workspace input", () => {
  it("makes slugs the database accepts", () => {
    expect(toSlug("What’s in a Queue? Café edition")).toBe("whats-in-a-queue-cafe-edition");
    expect(toSlug("क्या")).toMatch(/^([a-z0-9]+(-[a-z0-9]+)*)?$/);
    expect(toSlug("a".repeat(79) + " b")).not.toMatch(/-$/);
  });
  it("refuses links that aren't web addresses", () => {
    expect(schemas.client.safeParse({ name: "Org", status: "active", website: "javascript:alert(1)" }).success).toBe(false);
  });
  it("refuses a due date before the start, and impossible dates", () => {
    const p = { name: "P", vertical: "people", status: "active", starts_on: "2026-02-01" };
    expect(schemas.project.safeParse({ ...p, due_on: "2026-01-01" }).success).toBe(false);
    expect(schemas.project.safeParse({ ...p, due_on: "2026-02-31" }).success).toBe(false);
    expect(schemas.project.safeParse({ ...p, due_on: "" }).data).toMatchObject({ due_on: null, client_id: null });
  });
  it("holds research back until it has a method and limitations", () => {
    const piece = { id, title: "T", kind: "paper", standfirst: "", body: "Text", authors: "", status: "published" };
    expect(schemas.editPublication.safeParse(piece).error?.issues.map((i) => i.path[0])).toEqual(["method", "limitations"]);
    expect(schemas.editPublication.safeParse({ ...piece, status: "draft" }).success).toBe(true);
    expect(schemas.editPublication.safeParse({ ...piece, kind: "article" }).success).toBe(true);
  });
});

describe("database connection", () => {
  it("is encrypted unless the database is on this machine", () => {
    expect(sslFor("postgres://u:p@db.example.com:6543/postgres")).toBe("require");
    expect(sslFor("postgres://u:p@localhost.example.com/postgres")).toBe("require");
    expect(sslFor("postgres://u:p@127.0.0.1:5433/postgres")).toBe(false);
  });
});
