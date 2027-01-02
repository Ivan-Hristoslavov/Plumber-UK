import type { Metadata } from "next";
import Link from "next/link";

import FoundingJoinForm from "@/components/FoundingJoinForm";
import { PageTop } from "@/components/site/PageTop";
import { BRAND_NAME } from "@/lib/brand";
import { resolveJoinPlan } from "@/lib/founding";
import { getFoundingConfig, getFoundingPlaces } from "@/lib/founding-server";
import { BOOK_HREF } from "@/lib/site";
import { getTopPhoto } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Apply for Founding 100",
  description: `Apply to become a ${BRAND_NAME} founding member.`,
  // An application form has nothing to offer a search result.
  robots: { index: false, follow: false },
};

export default async function FoundingJoinPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  const config = await getFoundingConfig();
  const initialPlan = resolveJoinPlan(config.plans, plan);
  const places = await getFoundingPlaces(config.limit);
  const full = places !== null && places.remaining === 0;
  const closed = !config.applicationsOpen || !initialPlan;

  if (closed || full || !initialPlan) {
    return (
      <PageTop
        title={closed ? "Applications are closed" : `All ${config.limit} places are taken`}
        text="You can still book us for any plumbing job."
      >
        <Link href={BOOK_HREF} className="btn solid" style={{ marginTop: 24 }}>
          Book a visit
        </Link>
      </PageTop>
    );
  }
  const photo = await getTopPhoto("359e6caf-f924-4efa-9ecf-566d486a0ec8", "Chrome towel rail in a bathroom", "50% 25%");
  return <FoundingJoinForm plans={config.plans} initialPlan={initialPlan.id} photo={photo} />;
}
