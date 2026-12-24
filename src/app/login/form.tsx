"use client";
import { useActionState } from "react";
import { signIn } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, { error: "" });
  return (
    <form action={action} className="grid gap-5">
      <p role="alert" className="font-semibold text-blue empty:hidden">{state.error}</p>
      <label className="grid gap-2 font-bold">Email address<input className="field" name="email" type="email" autoComplete="username" required /></label>
      <label className="grid gap-2 font-bold">Password<input className="field" name="password" type="password" autoComplete="current-password" required /></label>
      <button disabled={pending} className="btn btn-blue mt-2">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
