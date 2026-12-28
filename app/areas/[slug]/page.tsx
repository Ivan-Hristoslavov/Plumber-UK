import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AreaPage } from "@/components/AreaPage";
import { createClient } from "@/lib/supabase/server";
import { BRAND_NAME } from "@/lib/brand";
import { getJobs, getSiteFacts } from "@/lib/site-data";
import { BASE_URL, breadcrumbs, pageMetadata } from "@/lib/site-seo";
import { JsonLd } from "@/components/site/JsonLd";

// Areas change rarely — regenerate hourly so new admin entries appear without a redeploy.
export const revalidate = 3600;

type Area = {
  name: string;
  slug: string;
  postcode: string;
};

async function getActiveAreas(): Promise<Area[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("admin_areas_cover")
      .select("name, slug, postcode")
      .eq("is_active", true)
      .order("order", { ascending: true });

    if (error) return [];

    return data || [];
  } catch {
    return [];
  }
}

export async function generateStaticParams() {
  const areas = await getActiveAreas();

  return areas.map((area) => ({ slug: area.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const areas = await getActiveAreas();
  const area = areas.find((a) => a.slug === slug);

  if (!area) return {};

  const { rate, hours } = await getSiteFacts();
  return pageMetadata(
    `/areas/${area.slug}`,
    // Leak detection leads: it is what people in these areas search for most.
    `Plumber & Leak Detection ${area.name} ${area.postcode}`,
    `Plumbing company in ${area.name} (${area.postcode}): leaks, blocked drains, taps, toilets and showers. £${rate}/hr, no VAT added, no call-out fee. ${hours}.`,
  );
}

export default async function AreaSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const areas = await getActiveAreas();
  const area = areas.find((a) => a.slug === slug);

  if (!area) notFound();

  const [facts, jobs] = await Promise.all([getSiteFacts(), getJobs()]);
  const local = jobs.filter((job) => job.place.toLowerCase().startsWith(area.name.toLowerCase()));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          serviceType: "Plumbing and leak detection",
          name: `Plumbing and leak detection in ${area.name}`,
          description: `Repairs and installations for homes, rentals and businesses in ${area.name}.`,
          areaServed: {
            "@type": "City",
            name: area.name,
            address: { "@type": "PostalAddress", postalCode: area.postcode, addressLocality: area.name, addressCountry: "GB" },
          },
          provider: { "@type": "Plumber", name: BRAND_NAME, telephone: facts.phone, url: BASE_URL },
          url: `${BASE_URL}/areas/${area.slug}`,
        }}
      />
      <JsonLd data={breadcrumbs({ name: "Areas", path: "/areas" }, { name: area.name, path: `/areas/${area.slug}` })} />
      <AreaPage name={area.name} postcode={area.postcode} facts={facts} jobs={local.length ? local.slice(0, 2) : jobs.slice(0, 2)} local={local.length > 0} />
    </>
  );
}
