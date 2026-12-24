import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Refreshes the session cookie and turns away signed-out visitors early.
 *  The workspace checks again itself: this is a convenience, not the lock. */
export async function proxy(request: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const toLogin = () => NextResponse.redirect(new URL("/login", request.url));
  if (!url || !key) return toLogin();

  let response = NextResponse.next({ request });
  const client = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (items) => {
        for (const { name, value } of items) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of items) response.cookies.set(name, value, options);
      },
    },
  });
  const { data } = await client.auth.getUser();
  return data.user ? response : toLogin();
}

export const config = { matcher: ["/workspace/:path*"] };
