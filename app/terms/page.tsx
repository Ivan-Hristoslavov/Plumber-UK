import type { Metadata } from "next";

import { LegalPage } from "@/components/site/LegalPage";
import { pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata("/terms", "Terms and Conditions", "The terms we work under: quotes, labour charges, payment, guarantee and complaints.");

export default function Page() {
  return <LegalPage table="terms" title="Terms and Conditions" />;
}
