import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { FOUNDING_HREF, type FoundingPlanId, formatRate, joinHref, shortPlanPrice } from "@/lib/founding";
import { getFoundingConfig, getFoundingPlaces } from "@/lib/founding-server";
import { getSiteFacts } from "@/lib/site-data";
import { breadcrumbs, pageMetadata } from "@/lib/site-seo";

// The places counter is read from the database, so refresh it every minute
// rather than baking in whatever it was at build time.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { limit, plans } = await getFoundingConfig();
  const open = plans.filter((plan) => !plan.comingSoon);
  const lowest = Math.min(...(open.length ? open : plans).map((plan) => plan.price));
  return pageMetadata(
    FOUNDING_HREF,
    `Founding ${limit} Membership`,
    `Join our first ${limit} member homes: a lower hourly rate, priority booking and plumbing advice from ${shortPlanPrice(lowest)} a month. Cancel anytime.`,
  );
}

const FOR_WHOM: Record<FoundingPlanId, string> = {
  essential: "For the occasional job",
  priority: "For regular jobs",
  premium: "Includes 2 eligible minor repairs a year",
};

const STEPS = [
  { title: "Apply", text: "Choose a plan and read the terms. There is no payment now." },
  { title: "We call you", text: "We confirm your place, start date and payment method in writing." },
  { title: "Your rate starts", text: "Benefits begin after your first payment. Cancel anytime." },
];

export default async function FoundingPage() {
  const [config, facts] = await Promise.all([getFoundingConfig(), getSiteFacts()]);
  const { limit, plans } = config;
  const places = await getFoundingPlaces(limit);
  const full = places !== null && places.remaining === 0;
  const shut = !config.applicationsOpen ? "Applications closed" : full ? "All places taken" : null;

  return (
    <>
      <JsonLd data={breadcrumbs({ name: `Founding ${limit}`, path: FOUNDING_HREF })} />
      <PageTop
        title={`Founding ${limit} membership`}
        text={`For our first ${limit} member homes: a lower hourly rate, first choice of our diary, and advice by phone or WhatsApp.`}
      />
      <section className="sec tint" id="plans">
        <div className="wrap">
          <div className="plans">
            {plans.map((plan) => (
              <div key={plan.id} className="plan">
                <h2 className="h3 l">{plan.name}</h2>
                <p className="txt" style={{ marginTop: 4 }}>
                  {FOR_WHOM[plan.id]}
                </p>
                <p className="rate">
                  {formatRate(plan.labourRate)}
                  <span> an hour</span>
                </p>
                <p className="month">{shortPlanPrice(plan.price)} a month</p>
                {shut || plan.comingSoon ? (
                  <p className="shut">{shut ?? "Not open yet"}</p>
                ) : (
                  <Link href={joinHref(plan.id)} className="btn solid">
                    Apply for {plan.name}
                  </Link>
                )}
              </div>
            ))}
          </div>
          <p className="txt" style={{ marginTop: 24, maxWidth: 860 }}>
            Without membership, labour is £{facts.rate} an hour. No VAT is added. Materials, parts and parking are charged separately.
          </p>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <h2 className="h2">How to join</h2>
          <ol className="how-join">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <h3 className="h3">
                  {index + 1}. {step.title}
                </h3>
                <p className="txt" style={{ marginTop: 6 }}>
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
          <p className="txt" style={{ marginTop: 36, maxWidth: 860 }}>
            Priority booking means we offer members our available visits first. It is not a guaranteed same-day visit. One membership covers one
            home in the areas we work in. When all {limit} places are taken, applications close.{" "}
            <Link href={`${FOUNDING_HREF}/terms`} className="alink">
              Membership terms
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
