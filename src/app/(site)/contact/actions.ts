"use server";
import { headers } from "next/headers";
import { enquirySchema, type Enquiry, type EnquiryState } from "@/lib/enquiry";
import { databaseConfigured } from "@/server/db";
import { saveEnquiry } from "@/server/enquiries";

export async function sendEnquiry(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  const values = Object.fromEntries([...form].filter((e): e is [string, string] => typeof e[1] === "string" && !e[0].startsWith("$")));
  if (!databaseConfigured()) return { status: "error", message: "This form isn’t connected yet, so your message wasn’t sent.", values };

  // A field people never see. Anything in it came from a script; it is told the
  // same thing as everyone else and nothing is stored.
  if (values.website) return { status: "sent" };

  const parsed = enquirySchema.safeParse(values);
  if (!parsed.success) {
    const fields: Partial<Record<keyof Enquiry, string>> = {};
    for (const issue of parsed.error.issues) fields[issue.path[0] as keyof Enquiry] ??= issue.message;
    return { status: "error", message: "A few things need another look.", fields, values };
  }
  try {
    const h = await headers();
    const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if ((await saveEnquiry(parsed.data, ip)) === "limited") {
      return { status: "error", message: "You’ve sent several messages in the last hour. Please wait a while before sending another.", values };
    }
    return { status: "sent" };
  } catch (error) {
    console.error("Could not save an enquiry", error);
    return { status: "error", message: "Something went wrong on our side and your message wasn’t saved. Please try again.", values };
  }
}
