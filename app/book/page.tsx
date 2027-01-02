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
  const [photo, donePhoto] = await Promise.all([
    getTopPhoto("cd7b8634-bd03-4474-8502-dbc756cf5b7a", "Kitchen tap running into a white ceramic sink", "50% 70%", "before"),
    getTopPhoto("8ee63c4d-cc88-4fb4-87ed-46761d588074", "Brushed brass shower controls on terrazzo tiles", "40% 50%"),
  ]);
  return (
    <BookingWizard
      initialService={SERVICES.find((item) => item.id === service)?.id ?? ""}
      area={CORE_AREAS.find((item) => item.slug === area)}
      photo={photo}
      donePhoto={donePhoto}
    />
  );
}
