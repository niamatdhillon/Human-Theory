"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="surface-ink grid min-h-svh place-items-center p-6 text-center">
      <div><h1 className="display text-[clamp(2.2rem,7vw,6rem)]">Something broke</h1><p className="mt-5 text-xl">It’s our fault, not yours. Trying again often works.</p><button type="button" onClick={reset} className="btn btn-lime mt-8">Try again</button></div>
    </main>
  );
}
