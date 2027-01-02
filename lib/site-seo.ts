import type { Metadata } from "next";

import { BRAND_NAME } from "@/lib/brand";

export const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fixmyleak.co.uk";

/** Title, description, canonical address and sharing card for a public page. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = path === "/" ? BASE_URL : `${BASE_URL}${path}`;
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: "en_GB",
      siteName: BRAND_NAME,
      images: [{ url: "/fix_my_leak_logo.jpg", width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/fix_my_leak_logo.jpg"] },
  };
}

export function breadcrumbs(...trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "" }, ...trail].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${BASE_URL}${item.path}`,
    })),
  };
}
