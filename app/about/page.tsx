import type { Metadata } from "next";
import Image from "next/image";

import { Tick } from "@/components/site/Icons";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { COMPANY_NUMBER } from "@/lib/site";
import { getAboutPhoto, getSiteFacts, getTopPhoto } from "@/lib/site-data";
import { breadcrumbs, pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata(
  "/about",
  "About Us",
  "PZ Plumbing Ltd, trading as FixMyLeak: a registered plumbing and heating company based in South West London.",
);

const QUALIFICATIONS = [
  "City & Guilds Level 3 in Plumbing and Heating",
  "CSCS JIB Gold Card",
  "NICEIC Unvented Hot Water Storage Systems",
  "NICEIC Water Regulations",
  "NICEIC Heat Pump Systems (non-refrigerant circuits)",
];

export default async function AboutPage() {
  const [facts, portrait, photo] = await Promise.all([
    getSiteFacts(),
    getAboutPhoto(),
    getTopPhoto("8f22b077-4d41-4947-86ce-15409d1eb988", "New steel sink and tap in a kitchen", "50% 60%"),
  ]);
  const details: [string, string][] = [
    ["Company", "PZ Plumbing Ltd, trading as FixMyLeak"],
    ["Number", `${COMPANY_NUMBER}, England and Wales`],
    ["Office", "85 Hassocks Road, London SW16 5HA"],
    ...(facts.insured ? ([["Insurance", "Public liability"]] as [string, string][]) : []),
    ["Guarantee", "12 months on our workmanship"],
    ["VAT", "Not VAT registered. The price we quote is the price you pay."],
  ];

  return (
    <>
      <JsonLd data={breadcrumbs({ name: "About us", path: "/about" })} />
      <PageTop title="About FixMyLeak" text="A registered plumbing and heating company." photo={photo} />
      <section className="sec">
        <div className="wrap two">
          <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
            <p className="lead" style={{ color: "var(--ink)" }}>
              We are a plumbing and heating company based in South West London. We look after homes and commercial properties, from a small
              household repair to a larger installation.
            </p>
            <p className="txt">
              We work with a trusted network of skilled professionals. Every job gets the same care, clear communication and attention to
              detail.
            </p>
          </div>
          <dl className="facts">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="sec stone">
        <div className="wrap two">
          <div>
            <h2 className="h2" style={{ marginBottom: 22 }}>
              Our qualifications
            </h2>
            <ul className="checks">
              {QUALIFICATIONS.map((item) => (
                <li key={item}>
                  <Tick />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="led" style={{ alignSelf: "start" }}>
            <div className="pic elb-tl" style={{ borderTopLeftRadius: 60 }}>
              <Image src={portrait} alt="Plamen Zhelev, founder and lead plumbing engineer at FixMyLeak" fill sizes="190px" />
            </div>
            <div>
              <h2 className="h3">Led by Plamen Zhelev</h2>
              <p className="txt" style={{ marginTop: 8 }}>
                Founder and lead engineer, qualified in plumbing and heating, with over 10 years in the trade.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
