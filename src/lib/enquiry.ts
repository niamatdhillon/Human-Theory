import { z } from "zod";

export const enquiryKinds = {
  general: "A general question",
  consulting: "Consulting work",
  research: "A research partnership",
  collaboration: "Another collaboration",
} as const;
export type EnquiryKind = keyof typeof enquiryKinds;

const blankToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

export const enquirySchema = z.object({
  kind: z.enum(Object.keys(enquiryKinds) as [EnquiryKind, ...EnquiryKind[]], { error: "Choose what this is about." }),
  name: z.string({ error: "Enter your name." }).trim().min(1, "Enter your name.").max(120, "Use 120 characters or fewer."),
  email: z.string({ error: "Enter your email address." }).trim().max(254).pipe(z.email("Enter an email address like name@example.com.")),
  organisation: z.preprocess(blankToUndefined, z.string().trim().max(200, "Use 200 characters or fewer.").optional()),
  vertical: z.preprocess(blankToUndefined, z.enum(["people", "research", "brand"]).optional()),
  message: z.string({ error: "Tell us a little more." }).trim().min(10, "Tell us a little more: at least 10 characters.").max(5000, "Use 5,000 characters or fewer."),
  consent: z.literal("on", { error: "Tick the box so we can store your message and reply." }),
});
export type Enquiry = z.infer<typeof enquirySchema>;

export type EnquiryState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "error"; message: string; fields?: Partial<Record<keyof Enquiry, string>>; values?: Record<string, string> };
