import type { Metadata } from "next";

import { LegalPage } from "@/components/site/LegalPage";
import { pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata("/privacy", "Privacy Policy", "How FixMyLeak collects, uses and protects your personal information.");

export default function Page() {
  return <LegalPage table="privacy_policy" title="Privacy Policy" />;
}
