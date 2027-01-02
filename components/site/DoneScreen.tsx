import Image from "next/image";
import Link from "next/link";
import type { Ref } from "react";

import { Icon } from "./Icons";
import type { TopPhoto } from "./PageTop";
import { PhoneLink } from "./SiteFacts";

/** Shown after a booking or an application has been sent. */
export function DoneScreen({
  title,
  text,
  next,
  photo,
  headingRef,
}: {
  title: string;
  text: string;
  next: string[];
  photo?: TopPhoto;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  return (
    <section className="task done">
      <div className="wrap">
        <div className="split">
          <div>
            <h1 ref={headingRef} tabIndex={-1} className="h1 s">
              {title}
            </h1>
            <p className="lead" style={{ marginBottom: 26 }}>
              {text}
            </p>
            <ul className="lines">
              {next.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <div className="btns">
              <Link href="/" className="btn solid">
                Back to home
              </Link>
              <PhoneLink from="done" className="btn">
                <Icon name="phone" /> Call us
              </PhoneLink>
            </div>
          </div>
          {photo && (
            <div className="pic">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 45vw, 100vw" style={{ objectPosition: photo.position }} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
