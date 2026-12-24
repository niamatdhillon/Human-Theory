import Link from "next/link";
import { Watcher } from "@/components/watcher";

export default function NotFound() {
  return (
    <main className="surface-blue grid min-h-svh place-items-center p-6 text-center">
      <div><Watcher className="mx-auto w-52" /><h1 className="display mt-8 text-[clamp(2.4rem,8vw,7rem)]">Nobody here</h1><p className="serif mt-4 text-4xl text-lime">We looked.</p><p className="mt-8"><Link href="/" className="btn btn-lime">Back to the start</Link></p></div>
    </main>
  );
}
