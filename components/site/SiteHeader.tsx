"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { BOOK_HREF, NAV, displayPhone } from "@/lib/site";

import { ContactBar } from "./ContactBar";
import { Icon } from "./Icons";
import { PhoneLink, useSiteFacts } from "./SiteFacts";

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="FixMyLeak, home">
      FixMyLeak
    </Link>
  );
}

/** The header of a single-task screen: the logo and a way out. */
export function TaskHeader({ closeHref }: { closeHref: string }) {
  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <Logo />
        <Link href={closeHref} className="hdr-btn">
          Close
        </Link>
      </div>
    </header>
  );
}

export function SiteHeader({ book }: { book: boolean }) {
  const pathname = usePathname() || "/";
  const { hours, phone } = useSiteFacts();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  // Close the menu whenever the page changes, including with the back button.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const opener = menuButton.current;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", close);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", close);
      opener?.focus();
    };
  }, [open]);

  const links = NAV.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined}
      onClick={() => setOpen(false)}
    >
      {item.label}
    </Link>
  ));

  return (
    <>
      <header className="hdr">
        <div className="wrap hdr-in">
          <Logo />
          <nav className="hdr-nav" aria-label="Main">
            {links}
          </nav>
          <div className="hdr-act">
            <PhoneLink from="header">
              <Icon name="phone" />
              {displayPhone(phone)}
            </PhoneLink>
            {book && (
              <Link href={BOOK_HREF} className="btn solid">
                Book a visit
              </Link>
            )}
          </div>
          <button ref={menuButton} type="button" className="hdr-btn burger" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}>
            Menu
          </button>
        </div>
      </header>
      {open && (
        <div className="menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="wrap hdr-in">
            <Logo />
            <button ref={closeButton} type="button" className="hdr-btn" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
          <div className="menu-body">
            <nav aria-label="Menu">{links}</nav>
            <p className="txt" style={{ marginTop: 24 }}>
              {hours}
            </p>
          </div>
          <ContactBar from="menu" />
        </div>
      )}
    </>
  );
}
