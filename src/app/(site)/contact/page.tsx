import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Empty } from "@/components/publication-list";
import { Watcher } from "@/components/watcher";
import { enquiryKinds } from "@/lib/enquiry";
import { parseFilters } from "@/lib/publications";
import { databaseConfigured } from "@/server/db";
import { EnquiryForm } from "./form";

export const metadata: Metadata = { title: "Contact", description: "Start a conversation about consulting, research or collaboration." };

export default async function Contact({ searchParams }: PageProps<"/contact">) {
  const params = await searchParams;
  const about = typeof params.about === "string" && Object.hasOwn(enquiryKinds, params.about) ? params.about : "general";
  return (
    <>
      <PageHero sans="Let’s figure" serif="it out" text="Tell us what you’re trying to understand. It doesn’t need to be a brief.">
        <Watcher className="absolute right-[6%] bottom-[-8%] w-[min(34vw,24rem)] max-md:hidden" />
      </PageHero>
      <section aria-label="Enquiry form" className="shell py-16 lg:py-24">
        <div className="mx-auto max-w-5xl">
          {databaseConfigured() ? <EnquiryForm key={`${about}${parseFilters(params).vertical}`} kind={about} vertical={parseFilters(params).vertical ?? ""} /> : <Empty title="This form isn’t connected yet." text="We can’t receive messages here at the moment. Please check back soon." />}
        </div>
      </section>
    </>
  );
}
