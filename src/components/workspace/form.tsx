"use client";
import { createContext, startTransition, useActionState, useContext, useEffect, useId, useRef, type ReactNode } from "react";
import { idle, type FormState } from "@/lib/workspace";

const Errors = createContext<Record<string, string>>({});
type Action = (state: FormState, form: FormData) => Promise<FormState>;

export function ActionForm({ action, submit, children, hidden, clear = false, confirm, quiet = false, inline = false, label }: {
  action: Action; submit: string; children?: ReactNode; hidden?: Record<string, string>;
  /** Empty the form after it saves: right for "add", wrong for "edit". */
  clear?: boolean; confirm?: string; quiet?: boolean; inline?: boolean;
  /** Says what the button acts on when the row around it isn't read out. */
  label?: string;
}) {
  const [state, dispatch, pending] = useActionState(action, idle);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.status === "ok" && clear) form.current?.reset();
    if (state.status === "error") form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state, clear]);
  return (
    <Errors value={state.fields ?? {}}>
      <form
        ref={form} action={dispatch} noValidate className={inline ? "flex flex-wrap items-center gap-2" : "grid gap-5"}
        // Submitting by hand stops React clearing what was typed when there is an error.
        onSubmit={(e) => {
          e.preventDefault();
          if (pending || (confirm && !window.confirm(confirm))) return;
          const data = new FormData(e.currentTarget);
          startTransition(() => dispatch(data));
        }}>
        {Object.entries(hidden ?? {}).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
        {children}
        <button disabled={pending} aria-label={label} className={quiet ? "link py-1 text-left disabled:opacity-60" : `btn btn-blue w-fit ${inline ? "!px-5 !py-2.5" : ""}`}>{pending ? "Saving…" : submit}</button>
        <p role="status" className={`font-semibold empty:hidden ${state.status === "error" ? "text-blue" : ""}`}>{state.message}</p>
      </form>
    </Errors>
  );
}

type Props = {
  label: string; name: string; type?: string; value?: string | number | null; required?: boolean; hint?: string;
  options?: Record<string, string>; empty?: string; rows?: number; hideLabel?: boolean;
};
export function Field({ label, name, type = "text", value, required, hint, options, empty, rows, hideLabel }: Props) {
  const id = useId();
  const error = useContext(Errors)[name];
  const wire = {
    id, name, required, defaultValue: value ?? "", className: `field ${hideLabel ? "!w-auto !py-2" : ""}`, "aria-invalid": Boolean(error),
    "aria-describedby": [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
  };
  return (
    <div className="grid content-start gap-2">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "font-bold"}>{label}{!required && !hideLabel && !options && <span className="font-normal"> (optional)</span>}</label>
      {options ? <select {...wire}>{empty !== undefined && <option value="">{empty}</option>}{Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        : rows ? <textarea {...wire} rows={rows} /> : <input {...wire} type={type} autoComplete="off" />}
      {hint && <p id={`${id}-hint`} className="text-[0.95rem]">{hint}</p>}
      {error && <p id={`${id}-error`} className="font-semibold text-blue">{error}</p>}
    </div>
  );
}
