"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authConfigured, supabase } from "@/server/auth";

const schema = z.object({ email: z.email(), password: z.string().min(1).max(200) });

export async function signIn(_: { error: string }, form: FormData): Promise<{ error: string }> {
  if (!authConfigured()) return { error: "Sign-in isn’t set up yet." };
  const parsed = schema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Enter your email address and password." };
  const { error } = await (await supabase()).auth.signInWithPassword(parsed.data);
  if (error) {
    // The same words whether or not the account exists.
    return { error: error.status && error.status < 500 && error.status !== 429 ? "That email and password don’t match an account." : "We couldn’t sign you in just now. Try again in a few minutes." };
  }
  redirect("/workspace");
}

export async function signOut() {
  if (authConfigured()) await (await supabase()).auth.signOut();
  redirect("/login");
}
