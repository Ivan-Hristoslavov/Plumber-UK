import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Icon } from "@/components/site/Icons";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { AREAS_SENTENCE, CORE_AREAS } from "@/lib/site";
import { getSiteFacts, getTopPhoto } from "@/lib/site-data";
import { breadcrumbs, pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { rate, hours } = await getSiteFacts();
  return pageMetadata("/areas", "Areas We Cover in South West London", `We work in ${AREAS_SENTENCE}. £${rate}/hr, no VAT added, no call-out fee. ${hours}.`);
}

export default async function AreasPage() {
  const photo = await getTopPhoto("cd7b8634-bd03-4474-8502-dbc756cf5b7a", "Kitchen tap running into a white ceramic sink", "50% 60%", "before");
  return (
    <>
      <JsonLd data={breadcrumbs({ name: "Areas", path: "/areas" })} />
      <PageTop title="Where we work" text="Six areas of South West London." />
      <section className="sec flush">
        <div className="wrap">
          <div className="split">
            <div>
              <div className="areas" style={{ borderBottom: "1px solid var(--line)" }}>
                {CORE_AREAS.map((area) => (
                  <Link key={area.slug} href={`/areas/${area.slug}`}>
                    <b>{area.name}</b>
                    <span>
                      {area.postcode}
                      <Icon name="arrow" />
                    </span>
                  </Link>
                ))}
              </div>
              <p className="txt" style={{ marginTop: 22 }}>
                Near one of them? Ask us, and we will tell you straight away if we can come.
              </p>
            </div>
            {photo && (
              <div className="pic desk">
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 45vw, 1px" style={{ objectPosition: photo.position }} />
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
