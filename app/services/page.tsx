import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Icon } from "@/components/site/Icons";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { AREAS_SENTENCE, SERVICES } from "@/lib/site";
import { getJobs, getSiteFacts, servicePhoto } from "@/lib/site-data";
import { BASE_URL, breadcrumbs, pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { rate } = await getSiteFacts();
  return pageMetadata(
    "/services",
    "Plumbing Services and Prices",
    `Leaks, blocked drains, taps, showers, toilets and installations in ${AREAS_SENTENCE}. £${rate}/hr, no VAT added, no call-out fee.`,
  );
}

export default async function ServicesPage() {
  const [facts, jobs] = await Promise.all([getSiteFacts(), getJobs()]);

  return (
    <>
      <JsonLd data={breadcrumbs({ name: "Services", path: "/services" })} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: SERVICES.map((service, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: service.name,
            url: `${BASE_URL}${service.href ?? `/services#${service.id}`}`,
          })),
        }}
      />
      <PageTop title="Our services" text={`£${facts.rate} an hour for every job. No VAT added and no call-\u2060out fee.`} />
      <section className="sec tint">
        <div className="wrap svc-grid">
          {SERVICES.map((service) => {
            const photo = servicePhoto(service, jobs);
            return (
              <div key={service.id} id={service.id} className="svc">
                <div className="pic">{photo && <Image src={photo.src} alt="" fill sizes="220px" style={{ objectPosition: photo.position }} />}</div>
                <div>
                  <h2 className="h3">{service.name}</h2>
                  <p className="txt">{service.text}</p>
                  {service.href && (
                    <Link href={service.href} className="link">
                      How we do it <Icon name="arrow" size={19} />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
