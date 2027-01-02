import { Icon } from "./Icons";

export type LegalItem = { title: string; body: React.ReactNode };

/** A long policy as a list of sections that open one by one. */
export function LegalView({ items }: { items: LegalItem[] }) {
  return (
    <section className="sec flush">
      <div className="wrap">
        <div className="legal-body">
          {items.map((item, index) => (
            <details key={item.title} className="acc" open={index === 0}>
              <summary>
                {item.title}
                <Icon name="down" />
              </summary>
              <div className="legal-text">{item.body}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
