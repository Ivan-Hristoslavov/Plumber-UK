import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ContactButtons } from "@/components/site/ContactButtons";
import { HomeServices } from "@/components/site/HomeServices";
import { GoogleIcon, StarIcon, Tick } from "@/components/site/Icons";
import { JsonLd } from "@/components/site/JsonLd";
import { BRAND_NAME } from "@/lib/brand";
import { credentialsSentence, getPublicCredentials } from "@/lib/credentials";
import { FOUNDING_HREF, formatRate, shortPlanPrice } from "@/lib/founding";
import { getFoundingConfig } from "@/lib/founding-server";
import { getGoogleReviewsSummary } from "@/lib/google-reviews-server";
import { AREAS_SENTENCE, BOOK_HREF, CORE_AREAS, PROJECTS, SERVICES } from "@/lib/site";
import { HOME_REVIEWS, getJobs, getSiteFacts, getSiteReviews } from "@/lib/site-data";
import { BASE_URL, pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

const HERO_JOB = "359e6caf-f924-4efa-9ecf-566d486a0ec8";

export async function generateMetadata(): Promise<Metadata> {
  const [facts, credentials] = await Promise.all([getSiteFacts(), getPublicCredentials()]);
  return pageMetadata(
    "/",
    `Plumbing Company in South West London | ${BRAND_NAME}`,
    `Plumbing repairs and installations in ${AREAS_SENTENCE}. £${facts.rate}/hr, no VAT added, no call-out fee.${credentialsSentence(credentials)}`,
  );
}

export default async function HomePage() {
  const [facts, jobs, reviews, google, founding] = await Promise.all([
    getSiteFacts(),
    getJobs(),
    getSiteReviews(),
    getGoogleReviewsSummary(),
    getFoundingConfig(),
  ]);
  const hero = jobs.find((job) => job.id === HERO_JOB) ?? jobs[0];
  const quotes = reviews.quoted.filter((review) => HOME_REVIEWS.includes(review.id));
  const plans = founding.plans.filter((plan) => !plan.comingSoon);

  return (
    <>
      {quotes.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "@id": `${BASE_URL}#business`,
            name: BRAND_NAME,
            review: quotes.map((review) => ({
              "@type": "Review",
              author: { "@type": "Person", name: review.name },
              reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 },
              reviewBody: review.text,
              datePublished: review.date,
            })),
          }}
        />
      )}

      <section className="hero">
        <div className="hero-wrap">
          <div className="hero-txt">
            <h1 className="h1">The plumbing company for South West London</h1>
            <p className="lead">Repairs, installations and maintenance for homes, landlords and businesses.</p>
            <ul className="hero-facts">
              {[facts.hours, `£${facts.rate}/hr, no VAT added`, "No call-out fee"].map((fact) => (
                <li key={fact}>
                  <Tick />
                  {fact}
                </li>
              ))}
            </ul>
            <ContactButtons from="hero" />
            <p className="txt areas">{CORE_AREAS.map((area) => area.name).join(", ")}</p>
          </div>
        </div>
        {hero && (
          <div className="hero-pic">
            <Image src={hero.before} alt="Chrome pipe joint on a towel rail" fill priority sizes="(min-width: 768px) 47vw, 100vw" />
            <span className="hero-cap">A real leak we fixed</span>
          </div>
        )}
        <div className="wrap">
          <form action={BOOK_HREF} className="hero-bar">
            <div>
              <label className="label" htmlFor="hero-service">
                What do you need?
              </label>
              <select id="hero-service" name="service" className="field">
                {SERVICES.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="hero-area">
                Where are you?
              </label>
              <select id="hero-area" name="area" className="field">
                {CORE_AREAS.map((area) => (
                  <option key={area.slug} value={area.slug}>
                    {area.name} {area.postcode}
                  </option>
                ))}
                <option value="other">Somewhere else</option>
              </select>
            </div>
            <button type="submit" className="btn btn-blue">
              See free times
            </button>
          </form>
        </div>
      </section>

      <div className="wrap">
        <ul className="trust">
          {google?.rating && (
            <li>
              <a href={google.mapsUrl ?? undefined} target="_blank" rel="noopener noreferrer">
                <GoogleIcon />
                <span>
                  <b>{google.rating.toFixed(1)}</b> from {google.count} on Google
                </span>
              </a>
            </li>
          )}
          {reviews.average !== null && (
            <li>
              <StarIcon />
              <span>
                <b>{reviews.average.toFixed(1)}</b> from {reviews.count} on this site
              </span>
            </li>
          )}
          {facts.insured && (
            <li>
              <Tick />
              <span>Fully insured</span>
            </li>
          )}
          <li>
            <Tick />
            <span>12-month guarantee</span>
          </li>
          <li>
            <Tick />
            <span>10+ years in the trade</span>
          </li>
        </ul>
      </div>

      <HomeServices jobs={jobs} />

      {quotes.length > 0 && (
        <section className="sec stone" id="reviews">
          <div className="wrap">
            <h2 className="h2">What our customers say</h2>
            <div className="quotes">
              {quotes.map((review) => (
                <blockquote key={review.id}>
                  <p style={{ lineHeight: 1.55 }}>“{review.text}”</p>
                  <footer>{review.name}</footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="stone">
        <section className="band on-deep">
          <div className="wrap band-grid">
            <div>
              <h2 className="h2" style={{ maxWidth: 480 }}>
                Founding {founding.limit} members pay less an hour
              </h2>
              <div className="rates">
                <div>
                  <p className="n">£{facts.rate}</p>
                  <b>Standard</b>
                  <br />
                  No membership
                </div>
                {plans.map((plan) => (
                  <div key={plan.id}>
                    <p className="n hl">{formatRate(plan.labourRate)}</p>
                    <b>{plan.name}</b>
                    <br />
                    {shortPlanPrice(plan.price)} a month
                  </div>
                ))}
              </div>
              <Link href={FOUNDING_HREF} className="btn btn-white">
                See the plans
              </Link>
            </div>
            <div>
              <h2 className="h2">Experience on large projects</h2>
              <ul className="big-list">
                {PROJECTS.map((project) => (
                  <li key={project}>{project}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
