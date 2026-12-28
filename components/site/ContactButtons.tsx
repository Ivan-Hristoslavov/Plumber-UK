"use client";

import Link from "next/link";

import { BOOK_HREF, displayPhone } from "@/lib/site";

import { Icon, WhatsAppIcon } from "./Icons";
import { PhoneLink, WhatsAppLink, useSiteFacts } from "./SiteFacts";

/**
 * The main contact row. `data-contact` tells the phone contact bar to stay
 * hidden while these buttons are on screen, so the same actions never show
 * twice at once.
 */
export function ContactButtons({ from, book = true }: { from: string; book?: boolean }) {
  const { phone } = useSiteFacts();
  return (
    <div className="cta" data-contact>
      <PhoneLink from={from} className="btn btn-red">
        <Icon name="phone" /> Call {displayPhone(phone)}
      </PhoneLink>
      <WhatsAppLink className="btn btn-green">
        <WhatsAppIcon /> WhatsApp us
      </WhatsAppLink>
      {book && (
        <Link href={BOOK_HREF} className="btn btn-blue phone-only">
          <Icon name="calendar" /> Book a visit
        </Link>
      )}
    </div>
  );
}
