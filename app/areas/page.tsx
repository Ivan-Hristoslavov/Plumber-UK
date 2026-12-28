import type { Metadata } from "next";

import { AreaPlate } from "@/components/site/AreaPlate";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { AREAS_SENTENCE, CORE_AREAS } from "@/lib/site";
import { getSiteFacts } from "@/lib/site-data";
import { breadcrumbs, pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { rate, hours } = await getSiteFacts();
  return pageMetadata("/areas", "Areas We Cover in South West London", `We work in ${AREAS_SENTENCE}. £${rate}/hr, no VAT added, no call-out fee. ${hours}.`);
}

export default function AreasPage() {
  return (
    <>
      <JsonLd data={breadcrumbs({ name: "Areas", path: "/areas" })} />
      <PageTop
        title="Where we work"
        text="Six areas of South West London. Near one of them? Ask us, and we will tell you straight away if we can come."
      />
      <section className="sec">
        <div className="wrap plates">
          {CORE_AREAS.map((area) => (
            <AreaPlate key={area.slug} name={area.name} postcode={area.postcode} href={`/areas/${area.slug}`} />
          ))}
        </div>
      </section>
    </>
  );
}
