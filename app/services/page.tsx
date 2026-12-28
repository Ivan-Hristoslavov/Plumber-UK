import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Icon } from "@/components/site/Icons";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { AREAS_SENTENCE, SERVICES } from "@/lib/site";
import { getJobs, getSiteFacts, getTopPhoto } from "@/lib/site-data";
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
  const [facts, jobs, photo] = await Promise.all([
    getSiteFacts(),
    getJobs(),
    getTopPhoto("8ee63c4d-cc88-4fb4-87ed-46761d588074", "Brass shower control on a terrazzo wall", "50% 55%"),
  ]);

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
      <PageTop title="Our services" text={`£${facts.rate}/hr for every job. Final price, no VAT added, no call-out fee.`} photo={photo} />
      <section className="sec">
        <div className="wrap svc-grid">
          {SERVICES.map((service) => {
            const job = jobs.find((item) => item.id === service.jobId);
            return (
              <div key={service.id} id={service.id} className="svc">
                <div className="pic">{job && <Image src={job.after} alt={job.title} fill sizes="180px" />}</div>
                <div>
                  <h2 className="h3">{service.name}</h2>
                  <p className="txt">{service.text}</p>
                  {service.href && (
                    <Link href={service.href} className="link">
                      How we do it <Icon name="arrow" size={18} />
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
