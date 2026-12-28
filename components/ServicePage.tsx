import { BeforeAfter } from "@/components/site/BeforeAfter";
import { Tick } from "@/components/site/Icons";
import { PageTop, type TopPhoto } from "@/components/site/PageTop";
import type { Job } from "@/lib/site";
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
      <section className="sec">
        <div className="wrap two">
          <div>
            {covers.length > 0 && (
              <>
                <h2 className="h2" style={{ marginBottom: 20 }}>
                  What we do
                </h2>
                <ul className="checks">
                  {covers.map((item) => (
                    <li key={item}>
                      <Tick />
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="members" style={{ marginTop: 28, padding: "20px 22px" }}>
              <h3 className="h3">Before we arrive</h3>
              <p className="txt" style={{ marginTop: 6 }}>
                Send us a photo on WhatsApp first. We can often tell you what is needed before we come.
              </p>
            </div>
          </div>
          {job && (
            <div>
              <BeforeAfter job={job} className="elb-tr" sizes="(min-width: 768px) 50vw, 100vw" />
              <p className="txt small" style={{ marginTop: 12 }}>
                {job.place ? `${job.title}, ${job.place}` : job.title}
              </p>
            </div>
          )}
        </div>
      </section>
      {review && (
        <section className="sec stone">
          <blockquote className="wrap">
            <p className="h3" style={{ maxWidth: 820, lineHeight: 1.45, fontWeight: 600 }}>
              “{review.text}”
            </p>
            <footer style={{ marginTop: 14, fontWeight: 650 }}>{review.name}</footer>
          </blockquote>
        </section>
      )}
    </>
  );
}
