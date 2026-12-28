"use client";

import Link from "next/link";
import { useState } from "react";

import { type Job, SERVICES } from "@/lib/site";

import { BeforeAfter } from "./BeforeAfter";
import { Icon } from "./Icons";

/** Pick a service and see a real job of that kind, before and after. */
export function HomeServices({ jobs }: { jobs: Job[] }) {
  const [index, setIndex] = useState(0);
  const service = SERVICES[index];
  const job = jobs.find((item) => item.id === service.jobId) ?? jobs[0];

  return (
    <section className="sec" id="services">
      <div className="wrap">
        <div className="svc-home">
          <div>
            <h2 className="h2" style={{ marginBottom: 16 }}>
              What we do
            </h2>
            <div className="svc-list">
              {SERVICES.map((item, i) => (
                <button key={item.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
                  {item.name}
                  <span>
                    <Icon name="arrow" size={18} weight={2.4} />
                  </span>
                </button>
              ))}
            </div>
            <div className="svc-pick" style={{ marginBottom: 14 }}>
              <label className="label" htmlFor="home-service">
                Choose a service
              </label>
              <select id="home-service" className="field" value={index} onChange={(event) => setIndex(Number(event.target.value))}>
                {SERVICES.map((item, i) => (
                  <option key={item.id} value={i}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            {job && <BeforeAfter key={job.id} job={job} className="elb-tr" />}
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 24px", marginTop: 16 }} aria-live="polite">
              <p style={{ fontWeight: 600, lineHeight: 1.5 }}>
                {service.text}{" "}
                <Link href={service.href ?? "/services"} className="alink">
                  Details
                </Link>
              </p>
              {job && <p className="txt small">{job.place ? `${job.title}, ${job.place}` : job.title}</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
