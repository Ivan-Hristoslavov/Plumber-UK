import type { Metadata } from "next";

import { LegalPage } from "@/components/site/LegalPage";
import { pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata("/cookies", "Cookie Policy", "Which cookies this site uses and how to control them.");

export default function Page() {
  return <LegalPage table="cookies_policy" title="Cookie Policy" />;
}
