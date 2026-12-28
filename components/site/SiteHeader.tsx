"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { BOOK_HREF, NAV, displayPhone } from "@/lib/site";

import { ContactButtons } from "./ContactButtons";
import { Icon, WhatsAppIcon } from "./Icons";
import { PhoneLink, WhatsAppLink, useSiteFacts } from "./SiteFacts";

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="FixMyLeak, home">
      Fix<span>My</span>Leak
    </Link>
  );
}

export function SiteHeader({ actions }: { actions: boolean }) {
  const pathname = usePathname() || "/";
  const { hours, phone } = useSiteFacts();
  const [open, setOpen] = useState(false);

  // Close the menu whenever the page changes, including with the back button.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isCurrent = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <>
      <header className={`hdr${open ? " on-deep" : ""}`}>
        <div className="hdr-in">
          <Logo />
          <nav className="hdr-nav" aria-label="Main">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} aria-current={isCurrent(item.href)}>
                {item.label}
              </Link>
            ))}
          </nav>
          {actions && (
            <div className="hdr-act">
              <PhoneLink from="header" className="btn btn-sm btn-soft">
                <Icon name="phone" size={18} color="#dc2626" /> {displayPhone(phone)}
              </PhoneLink>
              <WhatsAppLink className="btn btn-sm btn-soft">
                <span style={{ color: "#0f7a43", display: "flex" }}>
                  <WhatsAppIcon size={18} />
                </span>
                WhatsApp
              </WhatsAppLink>
              <Link href={BOOK_HREF} className="btn btn-sm btn-blue">
                Book a visit
              </Link>
            </div>
          )}
          <button
            type="button"
            className="burger"
            style={open ? { color: "#fff" } : undefined}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? "close" : "menu"} size={26} />
          </button>
        </div>
      </header>
      {open && (
        <div className="menu" id="site-menu">
          <nav aria-label="Menu">
            {[{ label: "Home", href: "/" }, ...NAV].map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                {item.label}
                <Icon name="right" size={22} weight={2.4} />
              </Link>
            ))}
          </nav>
          <div className="menu-foot">
            <ContactButtons from="menu" />
            <p className="txt small" style={{ marginTop: 12, textAlign: "center" }}>
              {hours}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
