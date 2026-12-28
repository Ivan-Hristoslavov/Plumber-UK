"use client";

import Image from "next/image";
import { useState } from "react";

import type { Job } from "@/lib/site";

import { Icon } from "./Icons";

/** The finished job, with the "before" photo revealed by dragging the handle. */
export function BeforeAfter({
  job,
  className = "",
  sizes = "(min-width: 1024px) 60vw, 100vw",
  priority = false,
  start = 42,
}: {
  job: Job;
  className?: string;
  sizes?: string;
  priority?: boolean;
  start?: number;
}) {
  const [position, setPosition] = useState(start);
  const name = job.place ? `${job.title}, ${job.place}` : job.title;

  return (
    <div className={`cmp ${className}`}>
      <Image src={job.after} alt={`After: ${name}`} fill sizes={sizes} priority={priority} />
      <div className="cmp-before" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <Image src={job.before} alt={`Before: ${name}`} fill sizes={sizes} priority={priority} />
      </div>
      <span className="cmp-tag b" style={{ opacity: position > 12 ? 1 : 0 }}>
        Before
      </span>
      <span className="cmp-tag a" style={{ opacity: position < 88 ? 1 : 0 }}>
        After
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        aria-label={`Compare before and after: ${name}`}
        aria-valuetext={`${position}% before`}
        onChange={(event) => setPosition(Number(event.target.value))}
      />
      <div className="cmp-line" style={{ left: `${position}%` }}>
        <span className="cmp-knob">
          <Icon name="drag" size={24} weight={2.4} />
        </span>
      </div>
    </div>
  );
}
