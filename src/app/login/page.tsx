import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Watcher } from "@/components/watcher";
import { authConfigured, currentUser } from "@/server/auth";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "Client login", robots: { index: false } };

export default async function Login() {
  if (await currentUser()) redirect("/workspace");
  return (
    <main className="surface-blue grid min-h-svh items-center gap-10 p-4 lg:grid-cols-2 lg:p-8">
      <div className="p-4 lg:p-10"><Link href="/" className="link">Back to the website</Link><h1 className="display mt-10 text-[clamp(2.6rem,6.4vw,6.6rem)]">Come <span className="serif block text-[1.2em] text-lime">on in</span></h1><Watcher className="mt-8 hidden w-60 lg:block" /></div>
      <div className="surface-paper rounded-panel p-7 sm:p-12">
        {authConfigured() ? (<><h2 className="heading mb-8 text-4xl">Sign in</h2><LoginForm /><p className="mt-8 max-w-[46ch] text-[0.95rem]">Accounts are by invitation. If you work with us and need access, ask your project contact.</p></>)
          : (<><h2 className="heading text-4xl">Sign-in isn’t set up yet</h2><p className="mt-5 max-w-[46ch] text-lg">The client area will open once accounts are connected. Until then, you can reach us through the contact form.</p><p className="mt-8"><Link href="/contact" className="btn btn-blue">Contact us</Link></p></>)}
      </div>
    </main>
  );
}
