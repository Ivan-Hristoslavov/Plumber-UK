"use client";

import { createContext, useContext } from "react";

import { trackPhoneCall } from "@/components/GoogleAnalytics";
import { DEFAULT_EMAIL, DEFAULT_PHONE, displayPhone, type SiteFacts } from "@/lib/site";
import { WHATSAPP_DEFAULT_MESSAGE, whatsappLink } from "@/lib/whatsapp";

const SiteFactsContext = createContext<SiteFacts>({
  phone: DEFAULT_PHONE,
  email: DEFAULT_EMAIL,
  address: "",
  hours: "Mon–Sun 8am–5pm",
  rate: 80,
  insured: false,
});

export const SiteFactsProvider = SiteFactsContext.Provider;
export const useSiteFacts = () => useContext(SiteFactsContext);

/** A phone link that records the call for analytics. */
export function PhoneLink({ from, className, children }: { from: string; className?: string; children?: React.ReactNode }) {
  const { phone } = useSiteFacts();
  return (
    <a href={`tel:${phone.replace(/\s/g, "")}`} className={className} onClick={() => trackPhoneCall(from)}>
      {children ?? displayPhone(phone)}
    </a>
  );
}

export function WhatsAppLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const { phone } = useSiteFacts();
  return (
    <a href={whatsappLink(phone, WHATSAPP_DEFAULT_MESSAGE)} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
