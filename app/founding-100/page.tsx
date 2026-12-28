import type { Metadata } from "next";
import Link from "next/link";

import { Tick } from "@/components/site/Icons";
import { JsonLd } from "@/components/site/JsonLd";
import { PageTop } from "@/components/site/PageTop";
import { FOUNDING_HREF, type FoundingPlanId, formatRate, joinHref, shortPlanPrice } from "@/lib/founding";
import { getFoundingConfig, getFoundingPlaces } from "@/lib/founding-server";
import { getSiteFacts, getTopPhoto } from "@/lib/site-data";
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
  premium: "For homes that want minor repairs included",
};

const STEPS = [
  { title: "Apply", text: "Choose a plan and read the terms. There is no payment now." },
  { title: "We call you", text: "We confirm your place, start date and payment method in writing." },
  { title: "Your rate starts", text: "Benefits begin after your first payment. Cancel anytime." },
];

export default async function FoundingPage() {
  const [config, facts, photo] = await Promise.all([
    getFoundingConfig(),
    getSiteFacts(),
    getTopPhoto("359e6caf-f924-4efa-9ecf-566d486a0ec8", "Chrome towel rail fitted in a bathroom", "50% 40%"),
  ]);
  const { limit, plans } = config;
  const places = await getFoundingPlaces(limit);
  const full = places !== null && places.remaining === 0;
  const shut = !config.applicationsOpen ? "Applications closed" : full ? "All places taken" : null;

  return (
    <>
      <JsonLd data={breadcrumbs({ name: `Founding ${limit}`, path: FOUNDING_HREF })} />
      <PageTop
        title={`Founding ${limit} membership`}
        text={`Join our first ${limit} member homes. Pay less per hour and get first choice of our diary.`}
        photo={photo}
      />
      <section className="sec" id="plans">
        <div className="wrap">
          <div className="plans">
            {plans.map((plan) => (
              <div key={plan.id} className={plan.highlight ? "plan hl" : "plan"}>
                <h2 className="h3" style={{ fontSize: 24, color: "inherit" }}>
                  {plan.name}
                </h2>
                <p className="sub">{plan.comingSoon ? "Opening later" : FOR_WHOM[plan.id]}</p>
                <p className="rate">
                  {formatRate(plan.labourRate)} <span>an hour</span>
                </p>
                <p style={{ marginTop: 10, fontWeight: 650 }}>{shortPlanPrice(plan.price)} a month</p>
                <ul className="checks">
                  {["Priority booking", "Advice by phone or WhatsApp", ...(plan.id === "premium" ? ["2 eligible minor repairs a year"] : [])].map((line) => (
                    <li key={line}>
                      <Tick color={plan.highlight ? "#ffb85c" : undefined} />
                      {line}
                    </li>
                  ))}
                </ul>
                {shut || plan.comingSoon ? (
                  <span className="shut" style={plan.highlight ? { color: "#fff" } : undefined}>
                    {shut ?? "Not open yet"}
                  </span>
                ) : (
                  <Link href={joinHref(plan.id)} className={plan.highlight ? "btn btn-orange" : "btn btn-blue"}>
                    Apply for {plan.name}
                  </Link>
                )}
              </div>
            ))}
          </div>
          <p className="txt small" style={{ marginTop: 20 }}>
            Without membership, labour is £{facts.rate} an hour. All prices are final, with no VAT added. Materials, parts and parking are
            charged separately.
          </p>
        </div>
      </section>
      <section className="sec stone">
        <div className="wrap">
          <h2 className="h2">How to join</h2>
          <ol className="how-join">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <b>{index + 1}</b>
                <div>
                  <h3 className="h3">{step.title}</h3>
                  <p className="txt" style={{ marginTop: 6 }}>
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="txt small" style={{ maxWidth: 860 }}>
            Priority booking means we offer members our available visits first. It is not a guaranteed same-day visit. One membership covers one
            home in the areas we work in. When all {limit} places are taken, applications close.
          </p>
        </div>
      </section>
    </>
  );
}
