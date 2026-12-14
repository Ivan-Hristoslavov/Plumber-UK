import Link from "next/link";
import { FOUNDING_HREF, FOUNDING_LIMIT } from "@/lib/founding";

/**
 * The Founding 100 invitation, as its own block after the hero's contact
 * details. It invites people to apply: it says nothing about how many have
 * joined, and applying takes no payment.
 *
 * The portrait slot shows a placeholder until a photo of Plamen is confirmed
 * for this block.
 */
export function SectionFoundingInvite({ limit = FOUNDING_LIMIT }: { limit?: number }) {
  return (
    <section aria-labelledby="founding-invite-title" className="bg-white dark:bg-gray-950 py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] sm:grid-cols-[11rem_minmax(0,1fr)] gap-4 sm:gap-8 items-start rounded-3xl bg-gray-950 text-white p-5 sm:p-8 ring-1 ring-blue-500/30 shadow-xl">
          {/* Photo placeholder: replaced once Plamen's photo is confirmed. */}
          <figure className="m-0">
            <div
              className="aspect-[4/5] w-full rounded-2xl bg-gradient-to-br from-blue-600 to-blue-900 ring-1 ring-white/15 flex items-center justify-center"
              role="img"
              aria-label="Photo of Plamen Zhelev to follow"
            >
              <span className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white/90">PZ</span>
            </div>
            <figcaption className="mt-2 text-[0.7rem] sm:text-xs leading-tight text-white/70">
              Plamen Zhelev, founder
            </figcaption>
          </figure>

          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-blue-300">Founding {limit}</p>
            <h2 id="founding-invite-title" className="mt-1 text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight">
              Be one of the {limit}
            </h2>
            <p className="mt-2 text-sm sm:text-lg text-white/85 max-w-xl">
              We are opening {limit} founding places for local homeowners who want one plumber they can rely on.
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {["Member rates", "Priority booking", "Monthly, cancel anytime"].map((benefit) => (
                <li key={benefit} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs sm:text-sm font-medium">
                  <svg className="w-3.5 h-3.5 text-blue-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} />
                  </svg>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-start-2 flex flex-col sm:flex-row sm:items-center gap-3">
            <Link
              href={FOUNDING_HREF}
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3.5 text-base sm:text-lg font-extrabold uppercase tracking-wide shadow-lg shadow-blue-600/40 transition-colors"
            >
              Be one of the {limit}
              <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M13 7l5 5m0 0l-5 5m5-5H6" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} />
              </svg>
            </Link>
            <p className="text-sm text-white/75">
              No payment to apply. We confirm your place in writing first.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
