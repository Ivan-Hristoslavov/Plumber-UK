import type { Metadata } from "next";
import Image from "next/image";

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
      <PageTop title="About FixMyLeak" text="A registered plumbing and heating company based in South West London." photo={photo} />
      <section className="sec">
        <div className="wrap">
          <div className="split wide-r">
            <p style={{ fontSize: 20 }}>
              We look after homes and commercial properties, from a small household repair to a larger installation. We work with a trusted
              network of skilled professionals.
            </p>
            <dl className="facts">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <section className="sec tint">
        <div className="wrap">
          <div className="split wide-r">
            <div className="led">
              <div className="pic">
                <Image
                  src={portrait}
                  alt="Plamen Zhelev, founder and lead engineer at FixMyLeak"
                  fill
                  sizes="200px"
                  style={{ objectPosition: "50% 15%" }}
                />
              </div>
              <div>
                <h2 className="h3">Led by Plamen Zhelev</h2>
                <p className="txt" style={{ marginTop: 6 }}>
                  Founder and lead engineer, with over 10 years in the trade.
                </p>
              </div>
            </div>
            <div>
              <h2 className="h2">Our qualifications</h2>
              <ul className="lines" style={{ marginTop: 22 }}>
                {QUALIFICATIONS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
