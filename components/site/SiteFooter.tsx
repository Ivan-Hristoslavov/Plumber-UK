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
    <footer className="ftr on-deep">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <Logo />
            <p style={{ marginTop: 14 }}>
              PZ Plumbing Ltd, trading as FixMyLeak.
              <br />
              {COMPANY_LINE}
            </p>
          </div>
          <nav aria-label="Pages">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label === "Contact" ? "Contact and support" : item.label}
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
          {contact ? (
            <div className="how">
              <PhoneLink from="footer" />
              <a href={`mailto:${email}`}>{email}</a>
              {hours}
            </div>
          ) : (
            <div />
          )}
        </div>
        {areas && (
          <div className="ftr-areas">
            {CORE_AREAS.map((area) => (
              <Link key={area.slug} href={`/areas/${area.slug}`}>
                {area.name} {area.postcode}
              </Link>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
}
