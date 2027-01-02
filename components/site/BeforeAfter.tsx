"use client";

import Image from "next/image";
import { useState } from "react";

import { type Job, jobName } from "@/lib/site";

import { Icon } from "./Icons";

/** The finished job, with the "before" photo revealed by dragging the handle. */
export function BeforeAfter({
  job,
  className = "",
  sizes = "(min-width: 768px) 50vw, 100vw",
  priority = false,
}: {
  job: Job;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const [position, setPosition] = useState(50);
  const name = jobName(job);

  return (
    <div>
      <div className={`cmp ${className}`}>
        <Image src={job.after} alt={`After: ${name}`} fill sizes={sizes} priority={priority} />
        <div className="cmp-before" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
          <Image src={job.before} alt={`Before: ${name}`} fill sizes={sizes} priority={priority} />
        </div>
        <input
          type="range"
          min={4}
          max={96}
          value={position}
          aria-label={`Compare before and after: ${name}`}
          aria-valuetext={`${position}% before`}
          onChange={(event) => setPosition(Number(event.target.value))}
        />
        <div className="cmp-line" style={{ left: `${position}%` }}>
          <span>
            <Icon name="drag" size={22} />
          </span>
        </div>
      </div>
      <p className="cmp-key" aria-hidden="true">
        <span>Before</span>
        <span>After</span>
      </p>
    </div>
  );
}
