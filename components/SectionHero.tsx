"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { useAreas, type Area } from "@/hooks/useAreas";
import { useAdminProfile } from "@/components/AdminProfileContext";
import { useAdminSettings } from "@/hooks/useAdminSettings";
import { trackPhoneCall } from "@/components/GoogleAnalytics";
import { AvailabilityBadge } from "@/components/AvailabilityBadge";
import { ButtonWhatsApp } from "@/components/ButtonWhatsApp";
import type { Availability } from "@/lib/availability";

// Core areas named in the hero. Every active area still has its own page and
// appears on /areas.
const HERO_AREA_SLUGS = ["streatham", "balham", "clapham", "battersea", "chelsea", "wandsworth"];

const ICON_PHONE = "M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z";
const ICON_CLOCK = "M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z";
const ICON_PIN = "M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z";
const ICON_STAR = "M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z";

/** One fact under the headline. `icon` is an SVG path, or "£" for the price. */
function HeroFact({ icon, label, children }: { icon: string; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5">
      <dt className="sr-only">{label}</dt>
      {icon === "£" ? (
        <span className="mt-0.5 flex w-5 h-5 shrink-0 items-center justify-center rounded-full bg-blue-300 text-[0.7rem] font-extrabold text-black" aria-hidden="true">£</span>
      ) : (
        <svg className="mt-0.5 w-5 h-5 shrink-0 text-blue-300" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
          <path fillRule="evenodd" clipRule="evenodd" d={icon} />
        </svg>
      )}
      <dd className="min-w-0 text-left">{children}</dd>
    </div>
  );
}

function HeroPill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-black/40 border border-white/20 px-3 py-1 text-sm font-medium text-white backdrop-blur-md whitespace-nowrap">
      {children}
    </span>
  );
}

export function SectionHero({
  availability,
  rating,
  areas: initialAreas,
  hoursText,
  rate,
}: {
  availability: Availability;
  rating: { average: number; count: number; includesGoogle?: boolean } | null;
  areas?: Area[];
  /** e.g. "Mon–Sun 8am–5pm", read on the server so the first paint is right. */
  hoursText: string;
  /** Hourly labour rate in pounds. */
  rate: number;
}) {
  const { areas } = useAreas(initialAreas);
  const adminProfile = useAdminProfile();
  const { settings: adminSettings } = useAdminSettings();
  const businessPhone = adminProfile?.phone || "+44 7541777225";
  const displayPhone = businessPhone.replace(/^\+44\s?/, "0");
  // The six core areas, in this order; each links to its area page when the
  // area exists in the admin list.
  const heroAreas = HERO_AREA_SLUGS.map(
    (slug) => areas.find((a) => a.slug === slug) || { slug, name: slug.replace(/(^|-)(\w)/g, (_, d, c) => (d ? " " : "") + c.toUpperCase()) }
  );
  const [mounted, setMounted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Autoplay does not reliably fire on its own once the element has been
  // mounted after hydration, so ask explicitly. A rejected promise just means
  // the browser declined, and the poster stays — nothing to handle.
  useEffect(() => {
    if (!mounted) return;
    videoRef.current?.play().catch(() => {});
  }, [mounted]);

  // Check if credentials are available (from public settings / profile)
  const hasGasSafe = adminSettings?.gasSafeRegistered === true;
  const hasInsurance =
    adminSettings?.fullyInsured === true &&
    (adminSettings?.insuranceProvider || adminProfile?.insurance_provider || "").trim() !== "";
  const hasMscCertified = adminSettings?.mcsCertified === true;

  return (
    <section
      className="relative flex items-start justify-center overflow-hidden bg-black"
      id="home"
    >
      {/* Background video. The poster is the first frame so the hero is never
          blank while the file loads, and preload="none" keeps it off the
          critical path — it starts fetching once autoplay kicks in rather than
          competing with the markup. Mobile gets a slightly wider crop so the
          subject is not cut off on a narrow viewport.

          It fills the hero on every size. The source is 16:9 against a portrait
          mobile viewport, so covering crops most of the frame width — that is
          the intended look here.

          Note this is a 6.8MB download on every device. Compressing the source
          (720p, shorter loop) would cut roughly 85% of that with no visible
          difference behind the scrim. */}
      <div className="absolute inset-0 overflow-hidden z-0">
        {mounted ? (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            poster="/video-poster.jpg"
            preload="metadata"
            className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.45] saturate-[0.8]"
          >
            <source src="/video.mp4" type="video/mp4" />
          </video>
        ) : (
          <img
            src="/video-poster.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.45] saturate-[0.8]"
          />
        )}
      </div>

      {/* Two-part scrim. The video has bright frames that swallowed light text, so
          the media itself is dimmed above; this adds an even vertical wash plus a
          soft radial pool behind the centred copy — no hard-edged box. */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-blue-950/40 to-black/85 z-10" />
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 45%, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.35) 55%, transparent 80%)",
        }}
      />

      <div className="relative z-20 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-5 sm:py-8 flex flex-col items-center">
        {/* 1. What the business is. */}
        <h1 className="animate-fade-in-up text-center text-white text-[1.75rem] sm:text-4xl md:text-5xl font-extrabold leading-[1.1] tracking-tight [text-shadow:0_2px_20px_rgba(0,0,0,0.85)]">
          Plumber in <span className="text-blue-300">South West London</span>
        </h1>

        {/* 2. The facts people need to decide to call, straight under the
            headline: phone, hours, price and areas. */}
        <dl
          className="mt-3 sm:mt-5 w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 sm:gap-y-2 text-[0.95rem] sm:text-base text-white animate-fade-in-up [text-shadow:0_2px_12px_rgba(0,0,0,0.9)]"
          style={{ animationDelay: "0.1s" }}
        >
          <HeroFact icon={ICON_PHONE} label="Phone">
            <a href={`tel:${businessPhone}`} onClick={() => trackPhoneCall("hero_fact")} className="font-semibold underline-offset-2 hover:underline">
              {displayPhone}
            </a>
          </HeroFact>
          <HeroFact icon={ICON_CLOCK} label="Hours">
            <span className="font-semibold">{hoursText}</span>
          </HeroFact>
          <HeroFact icon="£" label="Price">
            <span><span className="font-semibold">£{rate}/hr</span> final price, no VAT added</span>
          </HeroFact>
          <HeroFact icon={ICON_PIN} label="Areas we cover">
            <span>
              {heroAreas.map((area, i) => (
                <span key={area.slug}>
                  {i > 0 && (i === heroAreas.length - 1 ? " & " : ", ")}
                  <Link href={`/areas/${area.slug}`} className="font-semibold underline-offset-2 hover:underline">
                    {area.name}
                  </Link>
                </span>
              ))}
            </span>
          </HeroFact>
        </dl>

        {/* Call, WhatsApp and Book Online, all within the first phone screen. */}
        <div
          className="mt-4 sm:mt-6 grid grid-cols-2 sm:flex sm:justify-center gap-2 sm:gap-3 w-full max-w-2xl animate-fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          <a
            className="group col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-500 text-white px-6 py-3 text-lg font-bold whitespace-nowrap shadow-lg shadow-red-600/30 transition-colors"
            href={`tel:${businessPhone}`}
            onClick={() => trackPhoneCall("hero_primary")}
            aria-label={`Call ${displayPhone}`}
          >
            <svg className="w-5 h-5 group-hover:rotate-12 transition-transform" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d={ICON_PHONE} />
            </svg>
            Call {displayPhone}
          </a>
          <ButtonWhatsApp
            variant="solid"
            label="WhatsApp"
            source="hero_whatsapp"
            className="w-full sm:w-auto px-5 py-3 rounded-xl text-base font-semibold whitespace-nowrap"
          />
          <a
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-gray-900 hover:bg-blue-50 px-5 py-3 text-base font-semibold whitespace-nowrap transition-colors"
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
            </svg>
            Book Online
          </a>
        </div>

        {/* Availability, reviews and credentials: useful, but after the
            actions so they never push the buttons below the fold. */}
        <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-center gap-2 w-full animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
          <AvailabilityBadge availability={availability} />
          {rating && (
            <Link
              href="#reviews"
              className="inline-flex items-center gap-1.5 rounded-full bg-black/40 border border-white/20 px-3 py-1 text-sm text-white backdrop-blur-md"
            >
              <svg className="w-3.5 h-3.5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path d={ICON_STAR} />
              </svg>
              <span className="font-semibold">{rating.average.toFixed(1)}</span>
              <span>({rating.count} reviews{rating.includesGoogle ? " incl. Google" : ""})</span>
            </Link>
          )}
          {mounted && hasInsurance && <HeroPill>Fully Insured</HeroPill>}
          {mounted && hasGasSafe && <HeroPill>Gas Safe Registered</HeroPill>}
          {mounted && hasMscCertified && <HeroPill>MCS Certified</HeroPill>}
        </div>
      </div>
    </section>
  );
}
