"use client";
import { ArrowRight } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { TransitionLink } from "@/components/transition-link";
import { Watcher } from "@/components/watcher";
import { enquiryKinds, type EnquiryState } from "@/lib/enquiry";
import { verticalNames } from "@/lib/publications";
import { sendEnquiry } from "./actions";

export function EnquiryForm({ kind, vertical }: { kind: string; vertical: string }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(sendEnquiry, { status: "idle" });
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state.status !== "idle") top.current?.focus(); }, [state]);

  if (state.status === "sent") {
    return (
      <div ref={top} tabIndex={-1} role="status" className="surface-lime grid min-h-96 content-center gap-6 rounded-panel p-10 outline-none">
        <Watcher className="w-40" fill="var(--color-blue)" />
        <h2 className="display text-[clamp(2.2rem,5vw,4.6rem)]">Got it.</h2>
        <p className="max-w-[44ch] text-xl">Your message has been received. A person will read it and reply to the email address you gave us.</p>
      </div>
    );
  }
  const errors = state.status === "error" ? state.fields ?? {} : {};
  const was = (name: string, fallback = "") => (state.status === "error" ? state.values?.[name] ?? "" : fallback);
  const wire = (name: keyof typeof errors) => ({ name, id: name, "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `${name}-error` : undefined });
  const note = (name: keyof typeof errors) => errors[name] && <p id={`${name}-error`} className="font-semibold text-blue">{errors[name]}</p>;

  return (
    // A fresh key re-applies the submitted values after an error.
    <form action={action} key={state.status === "error" ? JSON.stringify(state) : "new"} noValidate className="grid gap-7">
      <div ref={top} tabIndex={-1} role="alert" className="outline-none">{state.status === "error" && <p className="surface-ink rounded-2xl p-5 text-lg font-semibold">{state.message}</p>}</div>
      <fieldset className="grid gap-3">
        <legend className="mb-3 font-bold">What’s this about?</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(enquiryKinds).map(([key, label]) => (
            <label key={key} className="rounded-full border-2 px-5 py-3 font-semibold transition-colors hover:bg-lime has-checked:border-blue has-checked:bg-blue has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-3">
              <input type="radio" name="kind" value={key} defaultChecked={was("kind", kind) === key} className="sr-only" />{label}
            </label>
          ))}
        </div>
        {note("kind")}
      </fieldset>
      <div className="grid gap-7 md:grid-cols-2">
        <div className="grid content-start gap-2"><label htmlFor="name" className="font-bold">Your name</label><input {...wire("name")} defaultValue={was("name")} autoComplete="name" required maxLength={120} className="field" />{note("name")}</div>
        <div className="grid content-start gap-2"><label htmlFor="email" className="font-bold">Email address</label><input {...wire("email")} type="email" defaultValue={was("email")} autoComplete="email" required maxLength={254} className="field" />{note("email")}</div>
        <div className="grid content-start gap-2"><label htmlFor="organisation" className="font-bold">Organisation (optional)</label><input {...wire("organisation")} defaultValue={was("organisation")} autoComplete="organization" maxLength={200} className="field" />{note("organisation")}</div>
        <div className="grid content-start gap-2"><label htmlFor="vertical" className="font-bold">Area (optional)</label><select {...wire("vertical")} defaultValue={was("vertical", vertical)} className="field"><option value="">Not sure yet</option>{Object.entries(verticalNames).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>{note("vertical")}</div>
      </div>
      <div className="grid gap-2"><label htmlFor="message" className="font-bold">What are you trying to understand?</label><textarea {...wire("message")} defaultValue={was("message")} required rows={6} maxLength={5000} className="field" />{note("message")}</div>
      <div aria-hidden="true" className="absolute -left-[999rem]"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="grid gap-2">
        <label className="flex max-w-[60ch] items-start gap-3"><input type="checkbox" {...wire("consent")} defaultChecked={was("consent") === "on"} className="mt-1 size-6 shrink-0 accent-blue" /><span>Store what I’ve written here so you can reply. <TransitionLink href="/privacy" className="link">How we handle your information</TransitionLink></span></label>
        {note("consent")}
      </div>
      <button disabled={pending} className="btn btn-blue w-fit !px-9 !py-5 text-xl">{pending ? "Sending…" : "Send message"}<ArrowRight aria-hidden="true" /></button>
    </form>
  );
}
