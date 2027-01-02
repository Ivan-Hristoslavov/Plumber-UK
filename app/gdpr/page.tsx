import type { Metadata } from "next";

import { LegalPage } from "@/components/site/LegalPage";
import { pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata("/gdpr", "Your Data", "Your rights over the personal data we hold, and how to use them.");

export default function Page() {
  return <LegalPage table="gdpr_policy" title="Your Data" />;
}
