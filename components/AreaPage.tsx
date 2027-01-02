import Link from "next/link";

import { BeforeAfter } from "@/components/site/BeforeAfter";
import { PageTop } from "@/components/site/PageTop";
import { type Job, SERVICES, jobName } from "@/lib/site";

export function AreaPage({
  name,
  postcode,
  jobs,
  local,
}: {
  name: string;
  postcode: string;
  jobs: Job[];
  /** True when the jobs shown were done in this area. */
  local: boolean;
}) {
  return (
    <>
      <PageTop title={`Plumbing company in ${name}`} text={`Repairs and installations for homes, rentals and businesses in ${postcode}.`} />
      {jobs.length > 0 && (
        <section className="sec tint">
          <div className="wrap">
            <h2 className="h2" style={{ marginBottom: 32 }}>
              {local ? `Our work in ${name}` : "Our recent work"}
            </h2>
            <div className="split" style={{ columnGap: 40 }}>
              {jobs.map((job) => (
                <div key={job.id}>
                  <BeforeAfter job={job} className="low" />
                  <p className="job-cap">
                    <b>{local ? job.title : jobName(job)}.</b> <span className="txt">{job.text}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="sec">
        <div className="wrap">
          <h2 className="h2">What we do here</h2>
          <div className="svc-links">
            {SERVICES.map((service) => (
              <Link key={service.id} href={service.href ?? `/services#${service.id}`}>
                {service.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
