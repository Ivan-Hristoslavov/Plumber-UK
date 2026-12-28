import "@/styles/globals.css";
import "@/styles/site.css";
import { Metadata, Viewport } from "next";
import clsx from "clsx";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

import { Providers } from "./providers";
import { ToastProvider } from "@/components/Toast";
import HashNavigation from "@/components/HashNavigation";
import { AdminProfileProvider } from "@/components/AdminProfileContext";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";

import { fontSans, fontSite } from "@/config/fonts";
import LayoutMain from "@/components/LayoutMain";
import { getAdminProfile } from "@/lib/admin-profile";
import { getSiteFacts } from "@/lib/site-data";
import { AREAS_SENTENCE, CORE_AREAS, SERVICES } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { BRAND_NAME, legalName } from "@/lib/brand";
import { credentialsSentence, getPublicCredentials } from "@/lib/credentials";

export async function generateMetadata(): Promise<Metadata> {
  const { hours, rate } = await getSiteFacts();
  const credentials = credentialsSentence(await getPublicCredentials());
  const companyName = BRAND_NAME;
  const title = `${companyName} | Plumbing company in South West London`;
  const description = `Plumbing repairs and installations in ${AREAS_SENTENCE}. £${rate}/hr, no VAT added, no call-out fee. ${hours}.${credentials}`;

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://fixmyleak.co.uk'),
    title: {
      default: title,
      template: `%s | ${companyName}`,
    },
    description,
    keywords: [
      "plumbing company South West London",
      "leak detection South West London",
      ...CORE_AREAS.flatMap((area) => [`plumber ${area.name}`, `plumber ${area.postcode}`]),
    ],
    authors: [{ name: companyName }],
    creator: companyName,
    publisher: companyName,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    icons: {
      icon: [
        { url: "/favicon.ico?v=2", sizes: "32x32", type: "image/x-icon" },
        { url: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
        { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
      ],
      shortcut: "/favicon.ico?v=2",
      apple: "/apple-touch-icon.png?v=2",
    },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_GB",
      siteName: companyName,
      url: process.env.NEXT_PUBLIC_SITE_URL || 'https://fixmyleak.co.uk',
      images: [
        {
          url: "/fix_my_leak_logo.jpg",
          width: 1200,
          height: 630,
          alt: companyName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/fix_my_leak_logo.jpg"],
      creator: "@fixmyleak",
      site: "@fixmyleak",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
      yandex: process.env.YANDEX_VERIFICATION,
      yahoo: process.env.YAHOO_VERIFICATION,
    },
    other: {
      "geo.region": "GB-LND",
      "geo.placename": "London",
      "geo.position": "51.5074;-0.1278",
      "ICBM": "51.5074, -0.1278",
      "DC.title": title,
      "DC.description": description,
      "DC.subject": "Plumber London, Plumbing Services, Leak Detection",
      "DC.creator": companyName,
      "DC.publisher": companyName,
      "DC.contributor": companyName,
      "DC.date": new Date().toISOString(),
      "DC.type": "Service",
      "DC.format": "text/html",
      "DC.identifier": process.env.NEXT_PUBLIC_SITE_URL || 'https://fixmyleak.co.uk',
      "DC.language": "en",
      "DC.coverage": "South West London",
      "DC.rights": `Copyright © ${new Date().getFullYear()} ${companyName}. All rights reserved.`,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();

  const [adminProfile, facts, { data: adminSettings }, { data: approvedReviews }] = await Promise.all([
    getAdminProfile(),
    getSiteFacts(),
    supabase.from('admin_settings').select('*'),
    supabase.from('reviews').select('rating').eq('is_approved', true),
  ]);

  // Rating markup must describe the reviews actually shown on the page —
  // inventing a count is a structured-data policy violation, so this is omitted
  // entirely when there is nothing approved to summarise.
  const ratings = (approvedReviews || [])
    .map((r: { rating: number | null }) => Number(r.rating))
    .filter((n) => Number.isFinite(n) && n > 0);
  const aggregateRating =
    ratings.length > 0
      ? {
          "@type": "AggregateRating",
          ratingValue: Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)),
          reviewCount: ratings.length,
          itemReviewed: {
            "@id": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://fixmyleak.co.uk'}#business`,
          },
        }
      : undefined;
    
  // Convert admin settings to object
  const settingsMap: { [key: string]: any } = {};
  adminSettings?.forEach((setting) => {
    try {
      settingsMap[setting.key] = JSON.parse(setting.value);
    } catch {
      settingsMap[setting.key] = setting.value;
    }
  });
  
  // Create structured data for the business
  const structuredData = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "Plumber"],
    "@id": `${process.env.NEXT_PUBLIC_SITE_URL || 'https://fixmyleak.co.uk'}#business`,
    "name": BRAND_NAME,
    "legalName": legalName(adminProfile?.company_name),
    "description": `Plumbing company in South West London. £${facts.rate}/hr, ${facts.hours}.`,
    "url": process.env.NEXT_PUBLIC_SITE_URL || 'https://fixmyleak.co.uk',
    "telephone": adminProfile?.phone || "+44 7541777225",
    "email": adminProfile?.business_email || facts.email,
    "founder": {
      "@type": "Person",
      "name": adminProfile?.name || "Plamen Zhelev"
    },
    "address": {
      "@type": "PostalAddress",
      "streetAddress": adminProfile?.company_address?.split(',')[1]?.trim() || "85 Hassocks Road",
      "addressLocality": settingsMap.businessCity || "London",
      "addressRegion": "South West London",
      "postalCode": settingsMap.businessPostcode || "SW16 5HA",
      "addressCountry": "GB"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 51.5074,
      "longitude": -0.1278
    },
    "areaServed": CORE_AREAS.map((area) => ({
      "@type": "City",
      "name": area.name,
      "postalCode": area.postcode
    })),
    "serviceType": SERVICES.map((service) => service.name),
    "openingHoursSpecification": settingsMap.workingDays?.map((day: string) => ({
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": day.charAt(0).toUpperCase() + day.slice(1),
      "opens": settingsMap.workingHoursStart || "08:00",
      "closes": settingsMap.workingHoursEnd || "17:00"
    })) || [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "08:00",
        "closes": "17:00"
      }
    ],
    "priceRange": "££",
    "paymentAccepted": ["Cash", "Credit Card", "Bank Transfer"],
    "currenciesAccepted": "GBP",
    // Only a VAT-registered business has a VAT number to publish.
    "vatNumber": settingsMap.vatEnabled === true ? settingsMap.vatNumber || "" : "",
    "registrationNumber": settingsMap.registrationNumber || "",
    "gasSafeNumber": adminProfile?.gas_safe_number || settingsMap.gasSafeNumber || "",
    "mcsNumber": settingsMap.mcsNumber || "",
    "insuranceProvider": adminProfile?.insurance_provider || settingsMap.insuranceProvider || "",
    "yearsOfExperience": adminProfile?.years_of_experience || "10+",
    "specializations": adminProfile?.specializations?.split('. ') || [],
    "certifications": adminProfile?.certifications?.split('. ') || [],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Plumbing Services",
      "itemListElement": SERVICES.map((service) => ({
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": service.name,
          "description": service.text,
        },
      })),
    },
    ...(aggregateRating ? { aggregateRating } : {}),
    "sameAs": [
      "https://www.linkedin.com/company/fixmyleak"
    ],
  };

  return (
    <html suppressHydrationWarning lang="en">
      <head>
        <link rel="icon" type="image/x-icon" href="/favicon.ico?v=2" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=2" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=2" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" />
        <link rel="shortcut icon" href="/favicon.ico?v=2" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="msapplication-TileColor" content="#ffffff" />
        <meta name="msapplication-TileImage" content="/apple-touch-icon.png?v=2" />
        <meta name="application-name" content="FixMyLeak" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="FixMyLeak" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content="#12307f" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
      </head>
      <body
        className={clsx(
          "min-h-screen text-foreground bg-gray-100 dark:bg-gray-900 font-sans antialiased",
          fontSans.variable,
          fontSans.className
        )}
        suppressHydrationWarning
      >
        <Providers
          themeProps={{
            attribute: "class",
            defaultTheme: "light",
            enableSystem: true,
            themes: ["light", "dark"],
          }}
        >
          <ToastProvider>
            <AdminProfileProvider>
              <HashNavigation />
              <LayoutMain facts={facts} fontClass={fontSite.variable}>{children}</LayoutMain>
            </AdminProfileProvider>
          </ToastProvider>
        </Providers>
        <GoogleAnalytics />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
