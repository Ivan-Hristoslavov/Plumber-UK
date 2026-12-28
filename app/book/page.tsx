import type { Metadata } from "next";

import BookingWizard from "@/components/booking/BookingWizard";
import { CORE_AREAS, SERVICES } from "@/lib/site";
import { getTopPhoto } from "@/lib/site-data";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata(
  "/book",
  "Book a Visit",
  "Choose a service, a day and a time. No payment now: we call you to confirm.",
);

export default async function BookPage({ searchParams }: { searchParams: Promise<{ service?: string; area?: string }> }) {
  const { service, area } = await searchParams;
  const photo = await getTopPhoto("1c065ad2-4de2-457a-b366-dd3e7485f443", "Water running from a kitchen tap", "50% 52%");
  return (
    <BookingWizard
      initialService={SERVICES.find((item) => item.id === service)?.id ?? ""}
      area={CORE_AREAS.find((item) => item.slug === area)}
      photo={photo}
    />
  );
}
