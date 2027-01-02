"use client";

import Link from "next/link";

import { COMPANY_LINE, CORE_AREAS, NAV } from "@/lib/site";

import { Logo } from "./SiteHeader";
import { PhoneLink, useSiteFacts } from "./SiteFacts";

const LEGAL = [
  { label: "Terms", href: "/terms" },
  { label: "Membership terms", href: "/founding-100/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Cookies", href: "/cookies" },
  { label: "Your data", href: "/gdpr" },
];

/** `contact` and `areas` are off on the pages that already show them. */
export function SiteFooter({ contact = true, areas = true }: { contact?: boolean; areas?: boolean }) {
  const { email, hours } = useSiteFacts();
  return (
    <footer className="ftr edge">
      <div className="wrap">
        <div className="ftr-grid">
          <div className="how">
            <Logo />
            {contact && (
              <div style={{ marginTop: 12 }}>
                <PhoneLink from="footer" />
                <a href={`mailto:${email}`}>{email}</a>
                <p style={{ marginTop: 6 }}>{hours}</p>
              </div>
            )}
          </div>
          <div className="ftr-areas">
            {areas &&
              CORE_AREAS.map((area, index) => (
                <span key={area.slug}>
                  {index > 0 && ", "}
                  <Link href={`/areas/${area.slug}`}>{area.name}</Link>
                </span>
              ))}
          </div>
          <nav aria-label="Pages">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="Legal">
            {LEGAL.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="ftr-end">PZ Plumbing Ltd, trading as FixMyLeak. {COMPANY_LINE}</p>
      </div>
    </footer>
  );
}
