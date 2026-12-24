import { z } from "zod";
import { publicationKinds, verticalNames } from "./publications";

export const clientStatuses = { prospect: "Prospect", active: "Active", paused: "Paused", archived: "Archived" } as const;
export const projectStatuses = { proposed: "Proposed", active: "Active", on_hold: "On hold", completed: "Completed", cancelled: "Cancelled" } as const;
export const taskStatuses = { todo: "To do", in_progress: "In progress", blocked: "Blocked", done: "Done" } as const;
export const priorities = { low: "Low", normal: "Normal", high: "High", urgent: "Urgent" } as const;
export const natures = { actual: "Actual", budget: "Budget", forecast: "Forecast" } as const;
export const directions = { revenue: "Money in", expense: "Money out" } as const;
export const paymentStatuses = { unbilled: "Not billed", billed: "Billed", paid: "Paid", overdue: "Overdue" } as const;
export const partnershipKinds = { academic: "Academic", research: "Research", commercial: "Commercial", community: "Community", other: "Other" } as const;
export const partnershipStatuses = { exploring: "Exploring", active: "Active", paused: "Paused", ended: "Ended" } as const;
export const interactionKinds = { meeting: "Meeting", call: "Call", email: "Email", note: "Note" } as const;
export const enquiryStatuses = { new: "New", in_review: "In review", answered: "Answered", spam: "Spam" } as const;
export const publicationStatuses = { draft: "Draft", published: "Published", withdrawn: "Withdrawn" } as const;

export type FormState = { status: "idle" | "ok" | "error"; message?: string; fields?: Record<string, string> };
export const idle: FormState = { status: "idle" };

/** Rupees as typed, to whole paise, without passing through a float. */
export function toMinor(text: string): number | null {
  const m = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(text.replace(/[,\s₹]/g, ""));
  return m ? Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0")) : null;
}
export const formatMoney = (minor: number, currency = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(minor / 100);

export const toSlug = (title: string) =>
  title.normalize("NFKD").replace(/[\u0300-\u036f’']/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");

// Forms send "" for an empty field; the database wants null.
const blank = (v: unknown) => (v === undefined || (typeof v === "string" && v.trim() === "") ? null : v);
const id = z.uuid("Something is missing. Reload the page and try again.");
const text = (max: number, needed = "Fill this in.") => z.string({ error: needed }).trim().min(1, needed).max(max, `Keep this under ${max} characters.`);
const maybe = (max: number) => z.preprocess(blank, z.string().trim().max(max, `Keep this under ${max} characters.`).nullable());
const maybeId = z.preprocess(blank, z.uuid("Choose from the list.").nullable());
const maybeDate = z.preprocess(blank, z.iso.date("Enter a real date.").nullable());
const pick = <T extends Record<string, string>>(options: T) => z.enum(Object.keys(options) as [keyof T & string, ...(keyof T & string)[]], { error: "Choose from the list." });
const maybePick = <T extends Record<string, string>>(options: T) => z.preprocess(blank, pick(options).nullable());
const maybeEmail = z.preprocess(blank, z.email("Enter an email address like name@example.com.").max(254).nullable());
const website = z.preprocess(blank, z.url({ protocol: /^https?$/, error: "Start with https://" }).max(300).nullable());

const dates = <T extends { starts_on: string | null; due_on: string | null }>(v: T) => !v.starts_on || !v.due_on || v.due_on >= v.starts_on;
const datesError = { path: ["due_on"], error: "This can’t be before the start date." };
const project = z.object({ name: text(200), summary: maybe(4000), vertical: pick(verticalNames), status: pick(projectStatuses), client_id: maybeId, owner_id: maybeId, starts_on: maybeDate, due_on: maybeDate });

export const schemas = {
  id: z.object({ id }),
  myName: z.object({ full_name: text(160) }),
  person: z.object({ id, full_name: text(160), job_title: maybe(160), department: maybe(160) }),
  active: z.object({ id, is_active: z.enum(["true", "false"]) }),
  role: z.object({ id, role: text(40), op: z.enum(["grant", "revoke"]) }),
  client: z.object({ name: text(200), website, industry: maybe(160), status: pick(clientStatuses), owner_id: maybeId, notes: maybe(4000) }),
  editClient: z.object({ id, name: text(200), website, industry: maybe(160), status: pick(clientStatuses), owner_id: maybeId, notes: maybe(4000) }),
  contact: z.object({ id, full_name: text(160), job_title: maybe(160), email: maybeEmail, phone: maybe(40) }),
  interaction: z.object({ id, kind: pick(interactionKinds), summary: text(4000), occurred_on: z.iso.date("Enter a real date.") }),
  project: project.refine(dates, datesError),
  editProject: project.extend({ id }).refine(dates, datesError),
  member: z.object({ id, profile_id: z.uuid("Choose a person."), can_edit: z.preprocess((v) => v === "on", z.boolean()) }),
  removeMember: z.object({ id, profile_id: z.uuid() }),
  milestone: z.object({ id, name: text(200), due_on: maybeDate }),
  milestoneDone: z.object({ id, done: z.enum(["true", "false"]) }),
  task: z.object({ id, title: text(300), detail: maybe(4000), priority: pick(priorities), assignee_id: maybeId, milestone_id: maybeId, due_on: maybeDate }),
  taskStatus: z.object({ id, status: pick(taskStatuses) }),
  money: z.object({
    project_id: maybeId, nature: pick(natures), direction: pick(directions), category: text(120), description: maybe(1000),
    amount: z.string().transform((v, ctx) => {
      const minor = toMinor(v);
      if (!minor || !Number.isSafeInteger(minor)) { ctx.addIssue({ code: "custom", message: "Enter an amount like 12500 or 12500.50." }); return z.NEVER; }
      return minor;
    }),
    occurred_on: z.iso.date("Enter a real date."), invoice_ref: maybe(120), payment_status: maybePick(paymentStatuses),
  }).refine((v) => !v.payment_status || v.nature === "actual", { path: ["payment_status"], error: "Only actual money has a payment status." }),
  payment: z.object({ id, payment_status: maybePick(paymentStatuses) }),
  partnership: z.object({ name: text(200), website, kind: pick(partnershipKinds), status: pick(partnershipStatuses), owner_id: maybeId, follow_up_on: maybeDate }),
  editPartnership: z.object({ id, status: pick(partnershipStatuses), owner_id: maybeId, follow_up_on: maybeDate }),
  enquiry: z.object({ id, status: pick(enquiryStatuses) }),
  publication: z.object({ title: text(200), kind: pick(publicationKinds) }),
  editPublication: z.object({
    id, title: text(200), kind: pick(publicationKinds), vertical: maybePick(verticalNames), standfirst: z.string().trim().max(400, "Keep this under 400 characters."),
    body: z.string().trim().max(100_000), authors: z.string().trim().max(500), method: maybe(10_000), limitations: maybe(10_000),
    sample_size: z.preprocess(blank, z.coerce.number({ error: "Enter a whole number." }).int("Enter a whole number.").positive("Enter a number above zero.").max(2_000_000_000).nullable()),
    status: pick(publicationStatuses),
  }).superRefine((v, ctx) => {
    if (v.status !== "published") return;
    const need = (path: string, ok: unknown, message: string) => { if (!ok) ctx.addIssue({ code: "custom", path: [path], message }); };
    need("body", v.body, "Write something before publishing.");
    if (v.kind === "paper" || v.kind === "industry_report") {
      need("method", v.method, "Research can’t be published without its method.");
      need("limitations", v.limitations, "Research can’t be published without its limitations.");
    }
  }),
};
