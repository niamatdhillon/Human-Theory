import "server-only";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import type { FormState } from "@/lib/workspace";
import { currentUser } from "./auth";
import { asUser, databaseConfigured, type Query } from "./db";

/** A problem worth explaining to the person who submitted the form. */
export class Refused extends Error {}
const notAllowed = "That didn’t save. You may not have access, or the record has gone.";

/** Row Level Security hides rows rather than raising, so "nothing changed" has to be treated as a refusal. */
export async function must<T>(rows: Promise<T[]>, message = notAllowed): Promise<T> {
  const [row] = await rows;
  if (!row) throw new Refused(message);
  return row;
}

const byCode: Record<string, string> = {
  "42501": "You don’t have permission to do that.",
  "23503": "Something else still depends on this record, so it can’t be changed that way.",
  "23505": "That already exists.",
  "23514": "The database turned that down because it breaks one of the record rules.",
};

/** Every workspace action comes through here: check the session, check the input, then write as that person. */
export async function perform<S extends z.ZodType>(
  schema: S, form: FormData, done: string, work: (q: Query, data: z.output<S>, userId: string) => Promise<unknown>,
): Promise<FormState & { result?: unknown }> {
  const user = await currentUser();
  if (!user) return { status: "error", message: "You’ve been signed out. Sign in again to save this." };
  if (!databaseConfigured()) return { status: "error", message: "The database isn’t connected." };
  const parsed = schema.safeParse(Object.fromEntries([...form].filter(([k, v]) => typeof v === "string" && !k.startsWith("$"))));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { status: "error", message: fields.id ?? "A few things need another look.", fields };
  }
  try {
    const result = await asUser(user.id, (q) => work(q, parsed.data, user.id));
    revalidatePath("/workspace", "layout");
    return { status: "ok", message: done, result };
  } catch (error) {
    if (error instanceof Refused) return { status: "error", message: error.message };
    const known = byCode[(error as { code?: string }).code ?? ""];
    if (!known) console.error("A workspace action failed", error);
    return { status: "error", message: known ?? "Something went wrong and nothing was saved. Please try again." };
  }
}
