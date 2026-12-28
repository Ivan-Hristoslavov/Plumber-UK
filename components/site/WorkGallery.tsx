"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import type { Job } from "@/lib/site";

import { BeforeAfter } from "./BeforeAfter";

const DESKTOP = "(min-width: 1024px)";

/** One large before-and-after with a paged list of jobs beside it. */
export function WorkGallery({ jobs }: { jobs: Job[] }) {
  const [perPage, setPerPage] = useState(6);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(jobs[0]?.id);
  const stage = useRef<HTMLDivElement>(null);

  // Six jobs fit beside the photo on a desktop, four under it on a phone.
  useEffect(() => {
    const query = window.matchMedia(DESKTOP);
    const update = () => {
      setPerPage(query.matches ? 6 : 4);
      setPage(0);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const job = jobs.find((item) => item.id === selected) ?? jobs[0];
  if (!job) return null;

  const pages = Math.ceil(jobs.length / perPage);
  const first = page * perPage;
  const shown = jobs.slice(first, first + perPage);

  const pick = (id: string) => {
    setSelected(id);
    // On a phone the photo sits above the list; bring it back into view.
    if (stage.current && stage.current.getBoundingClientRect().top < 62) {
      stage.current.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  };

  return (
    <div className="work">
      <div ref={stage} style={{ scrollMarginTop: 76 }}>
        <BeforeAfter key={job.id} job={job} className="elb-tl" priority />
        <p style={{ marginTop: 14, lineHeight: 1.5 }} aria-live="polite">
          <b>{job.place ? `${job.title}, ${job.place}` : job.title}.</b> <span className="txt">{job.text}</span>
        </p>
      </div>
      <div>
        {shown.map((item) => (
          <button key={item.id} type="button" className="pick" aria-pressed={item.id === job.id} onClick={() => pick(item.id)}>
            <span className="pic">
              <Image src={item.after} alt="" fill sizes="84px" />
            </span>
            <span>
              <b>{item.title}</b>
              {item.place}
            </span>
          </button>
        ))}
        {pages > 1 && (
          <nav className="pager" aria-label="Pages of jobs">
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} type="button" aria-label={`Page ${i + 1}`} aria-current={i === page ? "page" : undefined} onClick={() => setPage(i)}>
                {i + 1}
              </button>
            ))}
            <span style={{ marginLeft: 8 }}>
              Jobs {first + 1}–{Math.min(first + perPage, jobs.length)} of {jobs.length}
            </span>
          </nav>
        )}
      </div>
    </div>
  );
}
