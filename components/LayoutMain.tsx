"use client";

import { usePathname } from "next/navigation";

import type { SiteFacts } from "@/lib/site";

import { CookieConsent } from "./CookieConsent";
import { DayOffBanner } from "./DayOffBanner";
import { ContactBar } from "./site/ContactBar";
import { SiteFactsProvider } from "./site/SiteFacts";
import { SiteFooter } from "./site/SiteFooter";
import { SiteHeader, TaskHeader } from "./site/SiteHeader";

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
  // Booking and applying are single tasks: no menu or footer to wander into.
  const isBooking = pathname === "/book";
  const isTask = isBooking || pathname === "/founding-100/join";
  const isContact = pathname === "/contact";
  // The contact page is nothing but contact options, and legal text needs none.
  const quiet = isTask || isContact || LEGAL.includes(pathname);

  return (
    <SiteFactsProvider value={facts}>
      <div className={`site ${fontClass}`} style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <DayOffBanner />
        {isTask ? <TaskHeader closeHref={isBooking ? "/" : "/founding-100"} /> : <SiteHeader book={!quiet && !isHome} />}
        <main style={{ flex: 1 }}>{children}</main>
        {!isTask && <SiteFooter contact={!isContact} areas={pathname !== "/areas"} />}
        {!quiet && <ContactBar from="contact_bar" fixed />}
        <CookieConsent />
      </div>
    </SiteFactsProvider>
  );
}
