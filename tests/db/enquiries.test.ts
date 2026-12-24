import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";
import { asSystem } from "@/server/db";
import { hashSender, saveEnquiry } from "@/server/enquiries";
import { listPublications } from "@/server/publishing";

let dir: string;
beforeAll(async () => { dir = await mkdtemp(path.join(tmpdir(), "ht-")); process.env.HT_LOCAL_DB = dir; delete process.env.DATABASE_URL; });
afterAll(() => rm(dir, { recursive: true, force: true }));
const enquiry = { kind: "general", name: "Test", email: "a@example.test", message: "A test message", consent: "on" } as const;

it("stores an enquiry without the sender's address, and limits each sender", async () => {
  const results = await Promise.all(Array.from({ length: 7 }, () => saveEnquiry(enquiry, "192.0.2.1")));
  expect(results.filter((r) => r === "saved")).toHaveLength(5);
  expect(results.filter((r) => r === "limited")).toHaveLength(2);
  expect(await saveEnquiry(enquiry, "192.0.2.2")).toBe("saved");
  const rows = await asSystem((q) => q("select * from enquiries"));
  expect(rows).toHaveLength(6);
  expect(JSON.stringify(rows)).not.toContain("192.0.2.1");
});

it("refuses to hash senders without a secret on a hosted database", () => {
  process.env.DATABASE_URL = "postgres://unused";
  expect(() => hashSender("192.0.2.1")).toThrow(/ENQUIRY_HASH_SECRET/);
  delete process.env.DATABASE_URL;
});

it("tells an empty list apart from an unavailable one", async () => {
  expect(await listPublications()).toEqual({ ok: true, items: [] });
  const saved = process.env.HT_LOCAL_DB;
  delete process.env.HT_LOCAL_DB;
  expect(await listPublications()).toEqual({ ok: false });
  process.env.HT_LOCAL_DB = saved;
});
