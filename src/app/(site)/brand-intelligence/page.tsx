import type { Metadata } from "next";
import { VerticalPage } from "@/components/vertical-page";
import { verticals } from "@/lib/content";

export const metadata: Metadata = { title: "Brand Intelligence", description: verticals.brand.summary };

export default function Page() {
  return <VerticalPage v={verticals.brand} />;
}
