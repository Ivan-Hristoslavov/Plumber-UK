"use client";

import Link from "next/link";

import { BOOK_HREF } from "@/lib/site";

import { Icon, WhatsAppIcon } from "./Icons";
import { PhoneLink, WhatsAppLink } from "./SiteFacts";

/** Call, WhatsApp and Book at the bottom of a phone screen and of its menu. */
export function ContactBar({ from, fixed = false }: { from: string; fixed?: boolean }) {
  return (
    <div className={fixed ? "dock fixed" : "dock"}>
      <PhoneLink from={from} className="btn">
        <Icon name="phone" /> Call
      </PhoneLink>
      <WhatsAppLink className="btn">
        <span className="wa">
          <WhatsAppIcon />
        </span>
        WhatsApp
      </WhatsAppLink>
      <Link href={BOOK_HREF} className="btn solid">
        Book
      </Link>
    </div>
  );
}
