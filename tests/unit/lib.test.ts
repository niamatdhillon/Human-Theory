import { describe, expect, it } from "vitest";
import { burst } from "@/lib/burst";
import { place } from "@/lib/crowd";
import { enquirySchema } from "@/lib/enquiry";
import { parseFilters } from "@/lib/publications";

const valid = { kind: "general", name: "Test", email: "a@example.test", organisation: "", vertical: "", message: "Long enough message", consent: "on" };

describe("enquiry validation", () => {
  it("accepts a valid enquiry and drops blank optional fields", () => {
    const r = enquirySchema.parse(valid);
    expect(r.organisation).toBeUndefined();
    expect(r.vertical).toBeUndefined();
  });
  it.each([
    ["kind", "sales"], ["name", "   "], ["email", "nope"], ["message", "short"], ["message", "x".repeat(5001)], ["vertical", "other"], ["consent", undefined],
  ])("rejects a bad %s", (field, value) => {
    const r = enquirySchema.safeParse({ ...valid, [field]: value });
    expect(r.error?.issues.map((i) => i.path[0])).toEqual([field]);
  });
});

describe("filters", () => {
  it("keeps known values and ignores the rest", () => {
    expect(parseFilters({ q: "  trust ", kind: "paper", vertical: "brand" })).toEqual({ q: "trust", kind: "paper", vertical: "brand" });
    expect(parseFilters({ q: " ", kind: "constructor", vertical: ["nope"] })).toEqual({});
  });
});

describe("shapes", () => {
  it("draws the same burst every time", () => expect(burst(13, 0.6, 11)).toBe(burst(13, 0.6, 11)));
  it("keeps every formation on the canvas", () => {
    for (const stage of [0, 1, 2, 3, 4] as const) for (let i = 0; i < 500; i++) {
      const [x, y] = place(stage, i, 500, 3);
      expect(Math.abs(x)).toBeLessThan(0.7);
      expect(Math.abs(y)).toBeLessThan(0.6);
    }
  });
});
