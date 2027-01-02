"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { type Job, jobName } from "@/lib/site";

import { BeforeAfter } from "./BeforeAfter";

const PER_PAGE = 5;

/** One large before-and-after with a paged list of jobs beside it. */
export function WorkGallery({ jobs }: { jobs: Job[] }) {
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  const job = jobs[selected];
  if (!job) return null;

  const pages = Math.ceil(jobs.length / PER_PAGE);
  const first = page * PER_PAGE;

  const pick = (index: number) => {
    setSelected(index);
    // On a phone the photo sits above the list; bring it back into view.
    if (stage.current && stage.current.getBoundingClientRect().top < 0) {
      stage.current.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  };

  return (
    <div className="split work">
      <div ref={stage} style={{ scrollMarginTop: 16 }}>
        <BeforeAfter key={job.id} job={job} sizes="(min-width: 1024px) 62vw, 100vw" priority />
        <div style={{ marginTop: 14 }} aria-live="polite">
          <h2 className="h3 l">{jobName(job)}</h2>
          {job.text && (
            <p className="txt" style={{ marginTop: 4 }}>
              {job.text}
            </p>
          )}
        </div>
      </div>
      <div>
        {jobs.slice(first, first + PER_PAGE).map((item, offset) => (
          <button key={item.id} type="button" className="pick" aria-pressed={first + offset === selected} onClick={() => pick(first + offset)}>
            <span className="pic">
              <Image src={item.after} alt="" fill sizes="92px" />
            </span>
            <span>
              <b>{item.title}</b>
              <span className="txt">{item.place}</span>
            </span>
          </button>
        ))}
        {pages > 1 && (
          <nav className="pager" aria-label="Pages of jobs">
            {Array.from({ length: pages }, (_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Page ${index + 1}`}
                aria-current={index === page ? "page" : undefined}
                onClick={() => {
                  setPage(index);
                  pick(index * PER_PAGE);
                }}
              >
                {index + 1}
              </button>
            ))}
            <span style={{ marginLeft: 10 }}>
              {first + 1}–{Math.min(first + PER_PAGE, jobs.length)} of {jobs.length}
            </span>
          </nav>
        )}
      </div>
    </div>
  );
}
