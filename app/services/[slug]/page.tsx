import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { ServicePage } from "@/components/ServicePage";
import { getActiveServices, isHiddenServiceSlug } from "@/lib/services";
import { BRAND_NAME } from "@/lib/brand";
import { getServiceContent } from "@/lib/service-content";
import { AREAS_SENTENCE, CORE_AREAS, SERVICES } from "@/lib/site";
import { LEAK_REVIEW, getJobs, getSiteFacts, getSiteReviews, getTopPhoto } from "@/lib/site-data";
import { BASE_URL, breadcrumbs, pageMetadata } from "@/lib/site-seo";
import { JsonLd } from "@/components/site/JsonLd";

export const revalidate = 3600;

/** Wording for services that also appear in the site's own list of eight. */
const siteService = (slug: string) => SERVICES.find((item) => item.href === `/services/${slug}`);

const LEAK_STEPS = [
  "Find where the water is coming from",
  "Repair or replace the faulty pipe, joint or fitting",
  "Check that everything is dry before we leave",
];

export async function generateStaticParams() {
  const services = await getActiveServices();

  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const services = await getActiveServices();
  const service = services.find((s) => s.slug === slug);

  if (!service) return {};

  const { rate, hours } = await getSiteFacts();
  const title = getServiceContent(service.slug)?.title ?? `${service.name} in South West London`;
  return pageMetadata(
    `/services/${service.slug}`,
    title,
    `${siteService(service.slug)?.text ?? `${service.name}.`} ${AREAS_SENTENCE}. £${rate}/hr, no VAT added. ${hours}.`,
  );
}

export default async function ServiceSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [services, facts, jobs, reviews] = await Promise.all([getActiveServices(), getSiteFacts(), getJobs(), getSiteReviews()]);
  const service = services.find((s) => s.slug === slug);

  if (!service) {
    // A service switched off in the admin keeps its old visitors and search
    // ranking by sending them to the list of services.
    if (await isHiddenServiceSlug(slug)) permanentRedirect("/services");
    notFound();
  }

  const known = siteService(slug);
  const isLeaks = known?.id === "leaks";
  const name = known?.name ?? service.name;
  const text = known?.text ?? service.description ?? `${service.name} across South West London.`;
  const photo = isLeaks
    ? await getTopPhoto("359e6caf-f924-4efa-9ecf-566d486a0ec8", "Chrome pipe joint on a towel rail", "50% 60%", "before")
    : undefined;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          serviceType: name,
          name: `${name} in South West London`,
          description: text,
          offers: {
            "@type": "Offer",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: facts.rate,
              priceCurrency: "GBP",
              unitCode: "HUR",
            },
          },
          areaServed: CORE_AREAS.map((area) => ({ "@type": "City", name: area.name })),
          provider: { "@type": "Plumber", name: BRAND_NAME, telephone: facts.phone, url: BASE_URL },
          url: `${BASE_URL}/services/${service.slug}`,
        }}
      />
      <JsonLd data={breadcrumbs({ name: "Services", path: "/services" }, { name, path: `/services/${service.slug}` })} />
      <ServicePage
        title={name}
        text={`${text} £${facts.rate} an hour, final price.`}
        covers={isLeaks ? LEAK_STEPS : (getServiceContent(service.slug)?.covers ?? [])}
        job={jobs.find((job) => job.id === known?.jobId)}
        photo={photo}
        review={isLeaks ? reviews.quoted.find((review) => review.id === LEAK_REVIEW) : undefined}
      />
    </>
  );
}
