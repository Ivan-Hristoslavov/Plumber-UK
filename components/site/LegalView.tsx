"use client";

import { useState } from "react";

import { Icon } from "./Icons";

export type LegalItem = { title: string; body: React.ReactNode };

/**
 * A long policy, one section at a time: a list of titles beside the text on a
 * desktop, an accordion on a phone. Every section is in the page's HTML.
 */
export function LegalView({ items }: { items: LegalItem[] }) {
  // Nothing chosen yet: the desktop shows the first section, the phone none.
  const [open, setOpen] = useState<number | null>(null);
  const shown = open ?? 0;

  return (
    <div className="legal">
      <div className="wrap legal-in">
        <nav className="legal-nav" aria-label="Sections">
          {items.map((item, index) => (
            <button key={item.title} type="button" aria-current={index === shown ? "true" : undefined} onClick={() => setOpen(index)}>
              {item.title}
            </button>
          ))}
        </nav>
        <div className="legal-body">
          {items.map((item, index) => (
            <section key={item.title} data-open={open === null && index === 0 ? "desk" : index === open}>
              <button type="button" className="acc-btn" aria-expanded={index === open} onClick={() => setOpen(index === open ? null : index)}>
                {item.title}
                <Icon name="down" weight={2.2} />
              </button>
              <div className="c">
                <h2 className="h2">{item.title}</h2>
                <div className="legal-text">{item.body}</div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
