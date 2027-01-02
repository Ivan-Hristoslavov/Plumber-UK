import type { Metadata } from "next";
import Link from "next/link";

import { Icon } from "@/components/site/Icons";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { PhoneLink, WhatsAppLink } from "@/components/site/SiteFacts";
import { FOUNDING_HREF } from "@/lib/founding";
import { BOOK_HREF, buildFaq, displayPhone } from "@/lib/site";
import { getSiteFacts } from "@/lib/site-data";
import { breadcrumbs, pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { hours, phone } = await getSiteFacts();
  return pageMetadata("/contact", "Contact and Support", `Call ${displayPhone(phone)}, send a photo on WhatsApp, book online or email us. ${hours}. Help for members too.`);
}

export default async function ContactPage() {
  const facts = await getSiteFacts();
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
      <PageTop title="Contact and support" text="Tell us what is wrong and where you are." />
      <section className="sec flush">
        <div className="wrap">
          <div className="ways">
            <PhoneLink from="contact_page">
              Call
              <b>{displayPhone(facts.phone)}</b>
              {facts.hours}
            </PhoneLink>
            <WhatsAppLink>
              WhatsApp
              <b>Message us</b>
              Send a photo of the problem
            </WhatsAppLink>
            <Link href={BOOK_HREF}>
              Book online
              <b>Choose a time</b>
              No payment now
            </Link>
            <a href={`mailto:${facts.email}`}>
              Email
              <b>
                {mailbox}@<wbr />
                {domain}
              </b>
              Quotes, invoices, complaints
            </a>
          </div>
        </div>
      </section>
      <section className="sec tint">
        <div className="wrap">
          <div className="split wide-l">
            <div id="faq">
              <h2 className="h2" style={{ marginBottom: 18 }}>
                Questions
              </h2>
              {faq.map((item, index) => (
                <details key={item.q} className="acc" open={index === 0}>
                  <summary>
                    {item.q}
                    <Icon name="down" />
                  </summary>
                  <div className="txt">{item.a}</div>
                </details>
              ))}
            </div>
            <div>
              <h2 className="h3">Members</h2>
              <p className="txt" style={{ margin: "8px 0 14px" }}>
                Tell us you are a Founding 100 member when you get in touch. We offer members our first available visits.
              </p>
              <a href={`mailto:${facts.email}?subject=${encodeURIComponent("My Founding 100 membership")}`} className="link">
                Change or cancel membership <Icon name="arrow" size={19} />
              </a>
              <br />
              <Link href={`${FOUNDING_HREF}/terms`} className="link">
                Membership terms <Icon name="arrow" size={19} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
