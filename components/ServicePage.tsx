import { BeforeAfter } from "@/components/site/BeforeAfter";
import { PageTop, type TopPhoto } from "@/components/site/PageTop";
import { type Job, jobName } from "@/lib/site";
import type { SiteReview } from "@/lib/site-data";

export function ServicePage({
  title,
  text,
  covers,
  job,
  photo,
  review,
}: {
  title: string;
  text: string;
  covers: string[];
  job?: Job;
  photo?: TopPhoto;
  review?: SiteReview;
}) {
  return (
    <>
      <PageTop title={title} text={text} photo={photo} />
      <section className="sec tint">
        <div className="wrap">
          <div className="split">
            {job && (
              <div>
                <BeforeAfter job={job} />
                <p className="job-cap">
                  <b>{jobName(job)}.</b> <span className="txt">{job.text}</span>
                </p>
              </div>
            )}
            <div>
              {covers.length > 0 && (
                <>
                  <h2 className="h2">What we do</h2>
                  <ul className="lines" style={{ margin: "24px 0" }}>
                    {covers.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              )}
              <p className="txt" style={{ maxWidth: 480 }}>
                Send us a photo on WhatsApp first. We can often tell you what is needed before we come.
              </p>
            </div>
          </div>
        </div>
      </section>
      {review && (
        <section className="sec">
          <div className="wrap">
            <blockquote style={{ maxWidth: 860 }}>
              <p className="quote l">“{review.text}”</p>
              <footer className="quote-by">{review.name}</footer>
            </blockquote>
          </div>
        </section>
      )}
    </>
  );
}
