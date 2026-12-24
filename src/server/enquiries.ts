import "server-only";
import { createHmac } from "node:crypto";
import type { Enquiry } from "@/lib/enquiry";
import { asSystem } from "./db";

const HOURLY_LIMIT = 5;

export function hashSender(ip: string) {
  const secret = process.env.ENQUIRY_HASH_SECRET || (process.env.DATABASE_URL ? "" : "local-development-only");
  if (!secret) throw new Error("ENQUIRY_HASH_SECRET must be set alongside DATABASE_URL.");
  return createHmac("sha256", secret).update(ip).digest("hex");
}

export async function saveEnquiry(enquiry: Enquiry, ip: string): Promise<"saved" | "limited"> {
  const sender = hashSender(ip);
  return asSystem(async (q) => {
    // Serialise per sender so parallel requests cannot slip past the count.
    await q("select pg_advisory_xact_lock(hashtext($1))", [sender]);
    const [recent] = await q<{ n: number }>(
      "select count(*)::int as n from enquiries where sender_hash = $1 and created_at > now() - interval '1 hour'", [sender]);
    if ((recent?.n ?? 0) >= HOURLY_LIMIT) return "limited";
    await q(
      `insert into enquiries (kind, name, email, organisation, vertical, message, consented_at, sender_hash)
       values ($1, $2, $3, $4, $5, $6, now(), $7)`,
      [enquiry.kind, enquiry.name, enquiry.email, enquiry.organisation ?? null, enquiry.vertical ?? null, enquiry.message, sender]);
    return "saved";
  });
}
