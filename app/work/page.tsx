import type { Metadata } from "next";

import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { WorkGallery } from "@/components/site/WorkGallery";
import { getJobs } from "@/lib/site-data";
import { breadcrumbs, pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata(
  "/work",
  "Our Work, Before and After",
  "Real plumbing jobs in South West London, before and after: leaks, showers, taps, sinks, radiators and waste pipes.",
);

export default async function WorkPage() {
  const jobs = await getJobs();
  return (
    <>
      <JsonLd data={breadcrumbs({ name: "Our work", path: "/work" })} />
      <PageTop title="Our work" text="Choose a job, then drag to compare before and after." />
      <section className="sec flush">
        <div className="wrap">
          <WorkGallery jobs={jobs} />
        </div>
      </section>
    </>
  );
}
