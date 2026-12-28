"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { BOOK_HREF } from "@/lib/site";

import { Icon, WhatsAppIcon } from "./Icons";
import { PhoneLink, WhatsAppLink } from "./SiteFacts";

/**
 * Call, WhatsApp and Book fixed to the bottom of a phone screen. It steps aside
 * while the page's own contact buttons are visible.
 */
export function ContactBar() {
  const pathname = usePathname();
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    setCovered(false);
    const buttons = document.querySelector("main [data-contact]");
    if (!buttons) return;
    setCovered(true);
    const observer = new IntersectionObserver(([entry]) => setCovered(entry.isIntersecting));
    observer.observe(buttons);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <>
      <div className="callbar-space" />
      {!covered && (
        <div className="callbar">
          <PhoneLink from="contact_bar" className="btn btn-red">
            <Icon name="phone" size={18} /> Call
          </PhoneLink>
          <WhatsAppLink className="btn btn-green">
            <WhatsAppIcon size={18} /> WhatsApp
          </WhatsAppLink>
          <Link href={BOOK_HREF} className="btn btn-blue">
            <Icon name="calendar" size={18} /> Book
          </Link>
        </div>
      )}
    </>
  );
}
