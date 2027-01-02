import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { BeforeAfter } from "@/components/site/BeforeAfter";
import { GoogleIcon, Icon, WhatsAppIcon } from "@/components/site/Icons";
import { JsonLd } from "@/components/site/JsonLd";
import { WhatsAppLink } from "@/components/site/SiteFacts";
import { BRAND_NAME } from "@/lib/brand";
import { credentialsSentence, getPublicCredentials } from "@/lib/credentials";
import { FOUNDING_HREF, formatRate, shortPlanPrice } from "@/lib/founding";
import { getFoundingConfig } from "@/lib/founding-server";
import { getGoogleReviewsSummary } from "@/lib/google-reviews-server";
import { AREAS_SENTENCE, BOOK_HREF, PROJECTS, SERVICES, jobName } from "@/lib/site";
import { HOME_REVIEW, getJobs, getSiteFacts, getSiteReviews, getTopPhoto, servicePhoto } from "@/lib/site-data";
import { BASE_URL, pageMetadata } from "@/lib/site-seo";

export const revalidate = 300;

const SINK_JOB = "8f22b077-4d41-4947-86ce-15409d1eb988";

/** Services shown with a photo; the others follow as a short list. */
const PICTURED = ["leaks", "taps", "showers"];
const ALSO = [
  { name: "Blocked drains", text: "Sinks, baths, showers and toilets." },
  { name: "Toilets", text: "Running, leaking or blocked." },
  { name: "Water pressure", text: "Weak flow traced and put right." },
  { name: "Radiators and pipes", text: "Valves, pipes and small jobs." },
  { name: "Appliances", text: "Washing machines and dishwashers." },
];

export async function generateMetadata(): Promise<Metadata> {
  const [facts, credentials] = await Promise.all([getSiteFacts(), getPublicCredentials()]);
  return pageMetadata(
    "/",
    `Plumbing Company in South West London | ${BRAND_NAME}`,
    `Plumbing repairs and installations in ${AREAS_SENTENCE}. £${facts.rate}/hr, no VAT added, no call-out fee.${credentialsSentence(credentials)}`,
  );
}

export default async function HomePage() {
  const [facts, jobs, reviews, google, founding, rail, brass] = await Promise.all([
    getSiteFacts(),
    getJobs(),
    getSiteReviews(),
    getGoogleReviewsSummary(),
    getFoundingConfig(),
    getTopPhoto("359e6caf-f924-4efa-9ecf-566d486a0ec8", "Chrome towel rail on patterned wallpaper in a bathroom we worked on", "50% 10%"),
    getTopPhoto("8ee63c4d-cc88-4fb4-87ed-46761d588074", "Brushed brass shower controls on terrazzo tiles", "38% 50%"),
  ]);
  const review = reviews.quoted.find((item) => item.id === HOME_REVIEW);
  const sink = jobs.find((job) => job.id === SINK_JOB) ?? jobs[0];
  const plans = founding.plans.filter((plan) => !plan.comingSoon);
  const googleLine = google?.rating ? (
    <>
      <GoogleIcon />
      {google.rating.toFixed(1)} from {google.count} reviews on Google
    </>
  ) : null;

  return (
    <>
      {review && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "@id": `${BASE_URL}#business`,
            name: BRAND_NAME,
            review: {
              "@type": "Review",
              author: { "@type": "Person", name: review.name },
              reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 },
              reviewBody: review.text,
              datePublished: review.date,
            },
          }}
        />
      )}

      <section className="hero">
        <div className="wrap">
          <div className="split">
            <div className="hero-txt">
              <div>
                <h1 className="h1">The plumbing company for South West London</h1>
                <p className="lead">Repairs, installations and maintenance for homes, landlords and businesses.</p>
                <p className="hero-line">
                  £{facts.rate} an hour, no VAT added, no call-out fee.
                  <br />
                  {facts.hours}.
                </p>
                <div className="btns">
                  <Link href={BOOK_HREF} className="btn solid">
                    Book a visit
                  </Link>
                  <WhatsAppLink className="btn">
                    <span className="wa">
                      <WhatsAppIcon />
                    </span>
                    WhatsApp us
                  </WhatsAppLink>
                </div>
              </div>
              <dl className="facts-row">
                <div>
                  <dt>Labour</dt>
                  <dd>£{facts.rate}/hr, no VAT added</dd>
                </div>
                <div>
                  <dt>Call-out fee</dt>
                  <dd>None</dd>
                </div>
                <div>
                  <dt>Open</dt>
                  <dd>{facts.hours}</dd>
                </div>
              </dl>
            </div>
            <div className="hero-pics">
              {rail && (
                <figure>
                  <div className="pic">
                    <Image src={rail.src} alt={rail.alt} fill priority sizes="(min-width: 1024px) 32vw, 100vw" style={{ objectPosition: rail.position }} />
                  </div>
                  <figcaption>Towel rail, leaking joint repaired</figcaption>
                </figure>
              )}
              {brass && (
                <figure>
                  <div className="pic">
                    <Image src={brass.src} alt={brass.alt} fill sizes="(min-width: 1024px) 22vw, 1px" style={{ objectPosition: brass.position }} />
                  </div>
                  <figcaption>Brass shower controls, Clapham</figcaption>
                </figure>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="sec tint" id="services">
        <div className="wrap">
          <div className="row">
            <h2 className="h2">What we do</h2>
            <Link href="/services" className="link">
              All services <Icon name="arrow" size={19} />
            </Link>
          </div>
          <div className="tiles">
            {SERVICES.filter((service) => PICTURED.includes(service.id)).map((service) => {
              const photo = servicePhoto(service, jobs);
              return (
                <div key={service.id} className="tile">
                  <div className="pic">
                    {photo && <Image src={photo.src} alt="" fill sizes="(min-width: 768px) 30vw, 116px" style={{ objectPosition: photo.position }} />}
                  </div>
                  <div>
                    <h3 className="h3">{service.name}</h3>
                    <p className="txt">{service.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="more">
            {ALSO.map((item) => (
              <div key={item.name}>
                <b>{item.name}</b>
                <p className="txt">{item.text}</p>
              </div>
            ))}
          </div>
          <p className="more-line">
            <span className="txt">We also do</span> blocked drains, toilets, water pressure, radiators and pipes, washing machines and
            dishwashers.
          </p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="split">
            {sink && (
              <div>
                <h2 className="h3 l" style={{ marginBottom: 18 }}>
                  {jobName(sink)}
                </h2>
                <BeforeAfter job={sink} className="wide" />
                <Link href="/work" className="link">
                  All our work <Icon name="arrow" size={19} />
                </Link>
              </div>
            )}
            <div id="reviews">
              {googleLine &&
                (google?.mapsUrl ? (
                  <a href={google.mapsUrl} className="google" target="_blank" rel="noopener noreferrer">
                    {googleLine}
                  </a>
                ) : (
                  <p className="google">{googleLine}</p>
                ))}
              {review && (
                <blockquote style={{ marginTop: 20 }}>
                  <p className="quote">“{review.text}”</p>
                  <footer className="quote-by">{review.name}</footer>
                </blockquote>
              )}
            </div>
          </div>
          <p className="rule projects">
            <span className="txt">Experience on large projects:</span> {PROJECTS.slice(0, -1).join(", ")} and {PROJECTS[PROJECTS.length - 1]}.
          </p>
        </div>
      </section>

      <section className="sec tint">
        <div className="wrap">
          <div className="split wide-r">
            <div>
              <h2 className="h2">Our first {founding.limit} members pay less an hour</h2>
              <p className="txt" style={{ margin: "16px 0 24px", maxWidth: 440 }}>
                Founding {founding.limit} is a monthly membership with a lower labour rate.
              </p>
              <Link href={FOUNDING_HREF} className="btn">
                See the plans
              </Link>
            </div>
            <div className="rates">
              {[
                { name: "Standard", note: "No membership", rate: `£${facts.rate}` },
                ...plans.map((plan) => ({ name: plan.name, note: `${shortPlanPrice(plan.price)} a month`, rate: formatRate(plan.labourRate) })),
              ].map((item) => (
                <div key={item.name}>
                  <div>
                    <b>{item.name}</b>
                    <span className="txt">{item.note}</span>
                  </div>
                  <p className="n">
                    {item.rate}
                    <span> an hour</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
