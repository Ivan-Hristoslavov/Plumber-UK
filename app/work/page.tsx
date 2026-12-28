import type { Metadata } from "next";

import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { WorkGallery } from "@/components/site/WorkGallery";
import { getJobs, getTopPhoto } from "@/lib/site-data";
import { breadcrumbs, pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata(
  "/work",
  "Our Work, Before and After",
  "Real plumbing jobs in South West London, before and after: leaks, showers, taps, sinks, radiators and waste pipes.",
);

export default async function WorkPage() {
  const [jobs, photo] = await Promise.all([
    getJobs(),
    getTopPhoto("ce91850a-3d5f-4627-950c-414f8128506a", "New waste pipe laid below ground", "50% 45%"),
  ]);
  return (
    <>
      <JsonLd data={breadcrumbs({ name: "Our work", path: "/work" })} />
      <PageTop title="Our work" text="Choose a job, then drag the handle to see before and after." photo={photo} />
      <section className="sec">
        <div className="wrap">
          <WorkGallery jobs={jobs} />
        </div>
      </section>
    </>
  );
}
