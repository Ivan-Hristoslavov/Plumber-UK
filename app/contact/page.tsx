import type { Metadata } from "next";
import Link from "next/link";

import { Icon, WhatsAppIcon } from "@/components/site/Icons";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { PhoneLink, WhatsAppLink } from "@/components/site/SiteFacts";
import { FOUNDING_HREF } from "@/lib/founding";
import { BOOK_HREF, buildFaq, displayPhone } from "@/lib/site";
import { getSiteFacts, getTopPhoto } from "@/lib/site-data";
import { breadcrumbs, pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { hours, phone } = await getSiteFacts();
  return pageMetadata("/contact", "Contact and Support", `Call ${displayPhone(phone)}, send a photo on WhatsApp, book online or email us. ${hours}. Help for members too.`);
}

export default async function ContactPage() {
  const [facts, photo] = await Promise.all([
    getSiteFacts(),
    getTopPhoto("1c065ad2-4de2-457a-b366-dd3e7485f443", "Water running from a kitchen tap", "50% 62%"),
  ]);
  const faq = buildFaq(facts.rate);
  const [mailbox, domain] = facts.email.split("@");

  return (
    <>
      <JsonLd data={breadcrumbs({ name: "Contact", path: "/contact" })} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
        }}
      />
      <PageTop title="Contact and support" photo={photo} />
      <section className="sec">
        <div className="wrap ways">
          <PhoneLink from="contact_page" className="way btn-red">
            <Icon name="phone" size={28} />
            <span>
              <b>{displayPhone(facts.phone)}</b>
              Call, {facts.hours}
            </span>
          </PhoneLink>
          <WhatsAppLink className="way btn-green">
            <WhatsAppIcon size={28} />
            <span>
              <b>WhatsApp</b>
              Send a photo of the problem
            </span>
          </WhatsAppLink>
          <Link href={BOOK_HREF} className="way btn-blue">
            <Icon name="calendar" size={28} />
            <span>
              <b>Book online</b>
              Choose a day and time
            </span>
          </Link>
          <a href={`mailto:${facts.email}`} className="way" style={{ background: "var(--deep)" }}>
            <Icon name="mail" size={28} />
            <span>
              <b>
                {mailbox}@<wbr />
                {domain}
              </b>
              Quotes, invoices, complaints
            </span>
          </a>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap two wide-l">
          <div id="faq">
            <h2 className="h2" style={{ marginBottom: 12 }}>
              Questions
            </h2>
            {faq.map((item, index) => (
              <details key={item.q} className="acc" open={index === 0}>
                <summary>
                  {item.q}
                  <Icon name="down" weight={2.2} />
                </summary>
                <div className="txt">{item.a}</div>
              </details>
            ))}
          </div>
          <div className="members">
            <h2 className="h3">Members</h2>
            <p className="txt" style={{ margin: "8px 0 16px" }}>
              Tell us you are a Founding 100 member when you get in touch. We offer members our first available visits.
            </p>
            <a href={`mailto:${facts.email}?subject=${encodeURIComponent("My Founding 100 membership")}`}>
              Change or cancel membership <Icon name="right" weight={2.4} />
            </a>
            <Link href={`${FOUNDING_HREF}/terms`}>
              Membership terms <Icon name="right" weight={2.4} />
            </Link>
            <Link href={FOUNDING_HREF}>
              Plans and rates <Icon name="right" weight={2.4} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
