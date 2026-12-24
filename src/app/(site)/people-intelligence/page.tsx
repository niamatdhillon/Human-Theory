import type { Metadata } from "next";
import { VerticalPage } from "@/components/vertical-page";
import { verticals } from "@/lib/content";

export const metadata: Metadata = { title: "People Intelligence", description: verticals.people.summary };

export default function Page() {
  return <VerticalPage v={verticals.people} />;
}
