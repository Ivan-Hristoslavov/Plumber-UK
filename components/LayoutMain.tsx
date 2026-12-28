"use client";

import { usePathname } from "next/navigation";

import type { SiteFacts } from "@/lib/site";

import { CookieConsent } from "./CookieConsent";
import { DayOffBanner } from "./DayOffBanner";
import { ContactBar } from "./site/ContactBar";
import { SiteFactsProvider } from "./site/SiteFacts";
import { SiteFooter } from "./site/SiteFooter";
import { SiteHeader } from "./site/SiteHeader";

const LEGAL = ["/terms", "/privacy", "/cookies", "/gdpr", "/founding-100/terms"];

export default function LayoutMain({
  children,
  facts,
  fontClass,
}: {
  children: React.ReactNode;
  facts: SiteFacts;
  fontClass: string;
}) {
  const pathname = usePathname() || "/";

  if (pathname.startsWith("/admin")) return <>{children}</>;

  const isHome = pathname === "/";
  const isBooking = pathname === "/book";
  const isContact = pathname === "/contact";
  // Forms and legal text keep their own single action on screen, and the
  // contact page is nothing but contact options.
  const quiet = isBooking || isContact || pathname === "/founding-100/join" || LEGAL.includes(pathname);

  return (
    <SiteFactsProvider value={facts}>
      <div className={`site ${fontClass}`} style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <DayOffBanner />
        <SiteHeader actions={!quiet && !isHome} />
        <main style={{ flex: 1 }}>{children}</main>
        {!isBooking && <SiteFooter contact={!isContact} areas={pathname !== "/areas"} />}
        {!quiet && <ContactBar />}
        <CookieConsent />
      </div>
    </SiteFactsProvider>
  );
}
