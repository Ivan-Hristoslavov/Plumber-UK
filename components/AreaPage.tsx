import Link from "next/link";

import { AreaPlate } from "@/components/site/AreaPlate";
import { BeforeAfter } from "@/components/site/BeforeAfter";
import { type Job, SERVICES, type SiteFacts } from "@/lib/site";

export function AreaPage({
  name,
  postcode,
  facts,
  jobs,
  local,
}: {
  name: string;
  postcode: string;
  facts: SiteFacts;
  jobs: Job[];
  /** True when the jobs shown were done in this area. */
  local: boolean;
}) {
  // One job alone would leave half the row empty, so the services sit beside it.
  const alone = jobs.length === 1;
  const workHeading = (
    <h2 className="h2" style={{ marginBottom: 24 }}>
      {local ? `Our work in ${name}` : "Our recent work"}
    </h2>
  );
  const photos = jobs.map((job, index) => (
    <div key={job.id}>
      <BeforeAfter job={job} className={index % 2 ? "elb-tr" : "elb-tl"} sizes="(min-width: 768px) 50vw, 100vw" />
      <p style={{ marginTop: 12, lineHeight: 1.5 }}>
        <b>
          {job.title}
          {!local && job.place ? `, ${job.place}` : ""}.
        </b>{" "}
        <span className="txt">{job.text}</span>
      </p>
    </div>
  ));
  const services = (
    <>
      <h2 className="h2" style={{ marginBottom: 20 }}>
        What we do here
      </h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {SERVICES.map((service) => (
          <Link key={service.id} href={service.href ?? `/services#${service.id}`} className="chip">
            {service.name}
          </Link>
        ))}
      </div>
    </>
  );

  return (
    <>
      <div className="top">
        <div className="wrap top-in" style={{ justifyContent: "space-between", gap: "24px 64px", flexWrap: "wrap" }}>
          <div className="top-txt" style={{ maxWidth: 620 }}>
            <h1 className="h1s">Plumbing company in {name}</h1>
            <p className="lead">
              Repairs and installations for homes, rentals and businesses. £{facts.rate}/hr, {facts.hours}.
            </p>
          </div>
          <div style={{ flex: "0 1 380px", marginTop: 20 }}>
            <AreaPlate name={name} postcode={postcode} />
          </div>
        </div>
      </div>
      {alone ? (
        <section className="sec">
          <div className="wrap two">
            <div>
              {workHeading}
              {photos}
            </div>
            <div>{services}</div>
          </div>
        </section>
      ) : (
        <>
          {jobs.length > 0 && (
            <section className="sec">
              <div className="wrap">
                {workHeading}
                <div className="two">{photos}</div>
              </div>
            </section>
          )}
          <section className="sec stone">
            <div className="wrap">{services}</div>
          </section>
        </>
      )}
    </>
  );
}
