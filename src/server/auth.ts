import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";

export const authConfigured = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);

export async function supabase() {
  const jar = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (items) => {
        try {
          for (const { name, value, options } of items) jar.set(name, value, options);
        } catch {
          // Server Components cannot write cookies; proxy.ts refreshes the session.
        }
      },
    },
  });
}

/** Checks the session with Supabase, rather than trusting the cookie. */
export const currentUser = cache(async () => {
  // Never let a build without credentials bake "signed out" into a static page.
  await connection();
  if (!authConfigured()) return null;
  const { data } = await (await supabase()).auth.getUser();
  return data.user ? { id: data.user.id, email: data.user.email ?? "" } : null;
});
