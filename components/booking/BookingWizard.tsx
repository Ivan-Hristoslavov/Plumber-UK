"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { trackFormSubmission } from "@/components/GoogleAnalytics";
import { DoneScreen } from "@/components/site/DoneScreen";
import type { TopPhoto } from "@/components/site/PageTop";
import { useSiteFacts } from "@/components/site/SiteFacts";
import { useWorkingHours } from "@/hooks/useWorkingHours";
import { type Area, SERVICES, displayPhone } from "@/lib/site";

import BookingCalendar from "./BookingCalendar";
import {
  type DayOffPeriod,
  type LondonNow,
  type Slot,
  type SlotStatus,
  addDays,
  addMonths,
  findDayOff,
  findNextAvailableDate,
  formatDay,
  getLondonNow,
  parseSlot,
  slotStatus,
  timeToMinutes,
} from "./booking-utils";

const TITLES = ["What do you need?", "When should we come?", "Where should we come?", "Check your booking"];
const NEXT = ["Next: choose a day", "Next: your details", "Next: review"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Details = { name: string; email: string; phone: string; address: string };
type DetailErrors = Partial<Record<keyof Details, string>>;

type Availability = {
  date: string;
  bookedStarts: number[];
  dayOff: { title?: string; description?: string; banner?: string } | null;
};

type Confirmation = { day: string; time: string };

/** "10:00 - 12:00" -> "10:00" */
const startOf = (slot: Slot) => slot.value.split(" - ")[0].replace(/^0/, "");

function validateDetails(details: Details): DetailErrors {
  const errors: DetailErrors = {};
  if (details.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!EMAIL_PATTERN.test(details.email.trim())) errors.email = "Please enter a valid email address.";
  if (details.phone.replace(/\D/g, "").length < 10) errors.phone = "Please enter a phone number we can reach you on.";
  if (details.address.trim().length < 5) errors.address = "Please enter the full address of the job.";
  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} role="alert" className="err">
      {message}
    </p>
  ) : null;
}

export default function BookingWizard({
  initialService,
  area,
  photo,
  donePhoto,
}: {
  initialService: string;
  area?: Area;
  photo?: TopPhoto;
  donePhoto?: TopPhoto;
}) {
  const { phone, rate } = useSiteFacts();
  const { workingHours, timeSlots, isLoading: hoursLoading } = useWorkingHours();
  const workingDays = Array.isArray(workingHours.workingDays) ? workingHours.workingDays : [];

  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(initialService);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [details, setDetails] = useState<Details>({ name: "", email: "", phone: "", address: "" });
  const [touched, setTouched] = useState<Partial<Record<keyof Details, boolean>>>({});
  const [showAllErrors, setShowAllErrors] = useState(false);

  const [now, setNow] = useState<LondonNow | null>(null);
  const [periods, setPeriods] = useState<DayOffPeriod[]>([]);
  const [periodsLoaded, setPeriodsLoaded] = useState(false);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [availabilityStatus, setAvailabilityStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [availabilityTick, setAvailabilityTick] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const topRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const slotsRef = useRef<HTMLDivElement>(null);
  const dateInitialised = useRef(false);
  const stepMounted = useRef(false);

  // London's today is only known in the browser, so it is set after mount to
  // keep the server and first client render identical.
  useEffect(() => {
    setNow(getLondonNow());
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/day-off", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setPeriods(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setPeriodsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const today = now?.date ?? "";
  const maxDate = today ? addMonths(today, 3) : "";
  const calendarRules = { today, maxDate, periods, workingDays };

  // Start on the first day that can actually be booked.
  useEffect(() => {
    if (dateInitialised.current || !today || !periodsLoaded || hoursLoading) return;
    dateInitialised.current = true;
    const next = findNextAvailableDate(today, { today, maxDate, periods, workingDays });
    if (next) setDate(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today, periodsLoaded, hoursLoading]);

  // Which times are taken on the chosen date. The abort guard stops a slow
  // answer for an earlier date overwriting the one on screen.
  useEffect(() => {
    if (!date) return;
    const controller = new AbortController();
    setAvailabilityStatus("loading");

    fetch(`/api/bookings/availability?date=${date}`, { signal: controller.signal, cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("availability");
        return response.json();
      })
      .then((data) => {
        setAvailability({
          date,
          bookedStarts: (data.bookedTimes || []).map((slot: { time: string }) => timeToMinutes(slot.time)),
          dayOff: data.isDayOff ? { title: data.dayOffTitle, description: data.dayOffDescription, banner: data.bannerMessage } : null,
        });
        setAvailabilityStatus("ready");
      })
      .catch((error) => {
        if (error?.name !== "AbortError") setAvailabilityStatus("error");
      });

    return () => controller.abort();
  }, [date, availabilityTick]);

  const slots = useMemo(() => timeSlots.map(parseSlot).filter((slot): slot is Slot => slot !== null), [timeSlots]);

  const currentAvailability = availability && availability.date === date ? availability : null;
  const dayOff = currentAvailability?.dayOff ?? null;
  const isToday = !!date && date === today;

  const slotInfo = slots.map((slot) => ({
    slot,
    status: (dayOff
      ? "booked"
      : slotStatus(slot, currentAvailability?.bookedStarts ?? [], {
          isToday,
          nowMinutes: now?.minutes ?? 0,
        })) as SlotStatus,
  }));
  const availableCount = slotInfo.filter((item) => item.status === "available").length;
  const selectedSlot = slotInfo.find((item) => item.slot.value === time);
  const ready = availabilityStatus === "ready" && !!currentAvailability;

  // A chosen time that is no longer free (date changed, or someone just took it).
  useEffect(() => {
    if (time && ready && selectedSlot?.status !== "available") setTime("");
  }, [time, ready, selectedSlot?.status]);

  const service = SERVICES.find((item) => item.id === serviceId);
  const errors = validateDetails(details);
  const showError_ = (field: keyof Details) => (touched[field] || showAllErrors ? errors[field] : undefined);

  const jobValid = !!service;
  const whenValid = ready && !dayOff && selectedSlot?.status === "available";

  // Move to the top of the form when the step changes, if the visitor has
  // scrolled past it, and put keyboard focus on the new heading.
  useEffect(() => {
    if (!stepMounted.current) {
      stepMounted.current = true;
      return;
    }
    const top = topRef.current;
    if (top && top.getBoundingClientRect().top < 0) {
      top.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [step, confirmation]);

  const goTo = (target: number) => {
    setFormError(null);
    if (target === 1) setNow(getLondonNow());
    setStep(target);
  };

  const next = () => {
    if (step === 0 && !jobValid) return;
    if (step === 1 && !whenValid) return;
    if (step === 2) {
      setShowAllErrors(true);
      if (Object.keys(errors).length > 0) return;
    }
    goTo(step + 1);
  };

  const onPickDate = (picked: string) => {
    setDate(picked);
    setTime("");
    // On a phone the times sit below the calendar; bring them into view.
    requestAnimationFrame(() => {
      const el = slotsRef.current;
      if (el && el.getBoundingClientRect().top > window.innerHeight * 0.7) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  };

  const checkTomorrow = () => {
    const nextDate = findNextAvailableDate(addDays(today, 1), calendarRules);
    if (nextDate) onPickDate(nextDate);
  };

  const submit = async () => {
    if (submitting || !service || !selectedSlot) return;
    setSubmitting(true);
    setFormError(null);

    try {
      const email = details.email.trim();

      // Reuse the customer record if this email has booked before.
      let customerId: string | null = null;
      try {
        const lookup = await fetch(`/api/customers?email=${encodeURIComponent(email)}`);
        const lookupData = await lookup.json();
        const list = Array.isArray(lookupData.customers) ? lookupData.customers : [];
        customerId = list.find((c: { email: string }) => c.email === email)?.id ?? null;
      } catch {
        customerId = null;
      }

      if (!customerId) {
        const created = await fetch("/api/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: details.name.trim(),
            email,
            phone: details.phone.trim(),
            address: details.address.trim(),
            customer_type: "individual",
          }),
        });
        if (!created.ok) {
          const body = await created.json().catch(() => ({}));
          throw new Error(body.error || "Failed to create customer");
        }
        customerId = (await created.json()).id;
      }

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: customerId,
          customer_name: details.name.trim(),
          customer_email: email,
          customer_phone: details.phone.trim(),
          service: service.name,
          date,
          time: selectedSlot.slot.value.split(" - ")[0],
          status: "scheduled",
          payment_status: "pending",
          // The hourly labour rate shown on the site.
          amount: rate,
          address: details.address.trim(),
          notes: description.trim() || null,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        if (body.conflict) {
          // Someone took the slot while this form was open: back to the times.
          setTime("");
          setAvailabilityTick((tick) => tick + 1);
          setStep(1);
          setFormError(body.message || "That time has just been taken. Please choose another.");
          return;
        }
        throw new Error(body.error || "Failed to create booking");
      }

      trackFormSubmission("booking", true);
      setConfirmation({ day: formatDay(date), time: startOf(selectedSlot.slot) });
    } catch (error) {
      const message = error instanceof Error ? error.message : "We could not send your booking";
      setFormError(`${message}. Your details are still here, so you can try again, or call us on ${displayPhone(phone)}.`);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div ref={topRef}>
        <DoneScreen
          headingRef={headingRef}
          title="We have your booking"
          text={`Thank you. You asked for ${confirmation.day} at ${confirmation.time}.`}
          next={["We call you to confirm the time.", "There is nothing to pay now.", "Our engineer arrives at the agreed time."]}
          photo={donePhoto}
        />
      </div>
    );
  }

  const loadingDates = !today || !periodsLoaded || hoursLoading;
  const pay = `£${rate} an hour, final price. No payment now. We call you to confirm.`;
  const when = date && time && selectedSlot ? `${formatDay(date)}, ${startOf(selectedSlot.slot)}` : "To choose";
  // The closed periods still ahead, named once under the calendar.
  const closures = loadingDates
    ? []
    : [...periods.filter((p) => p.end_date >= today).map((p) => p.title), ...nearClosure(today, maxDate)].filter(
        (title, index, all) => all.indexOf(title) === index,
      );

  const input = (field: keyof Details) => ({
    id: `booking-${field}`,
    className: "field",
    value: details[field],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setDetails({ ...details, [field]: event.target.value }),
    onBlur: () => details[field] && setTouched({ ...touched, [field]: true }),
    "aria-invalid": !!showError_(field),
    "aria-describedby": showError_(field) ? `booking-${field}-error` : undefined,
  });

  return (
    <div ref={topRef} className="task">
      <div className="wrap">
        <div className="split wide-l">
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (step === 3) void submit();
              else next();
            }}
          >
            <p className="txt">Step {step + 1} of 4</p>
            <div className="bar" aria-hidden="true">
              {TITLES.map((title, index) => (
                <span key={title} className={index <= step ? "on" : undefined} />
              ))}
            </div>

            <h1 ref={headingRef} tabIndex={-1} className="h1 s" style={{ marginBottom: 28 }}>
              {TITLES[step]}
            </h1>

            {formError && (
              <p role="alert" className="errbox" style={{ marginBottom: 20 }}>
                {formError}
              </p>
            )}

            {step === 0 && (
              <div className="form">
                <div>
                  <label className="label" htmlFor="booking-service">
                    Service
                  </label>
                  <select id="booking-service" className="field" value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
                    <option value="" disabled>
                      Choose a service
                    </option>
                    {SERVICES.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="booking-description">
                    What is the problem? (optional)
                  </label>
                  <textarea
                    id="booking-description"
                    className="field"
                    rows={4}
                    maxLength={1000}
                    placeholder="For example: water under the kitchen sink"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </div>
              </div>
            )}

            {step === 1 &&
              (loadingDates ? (
                <p className="txt" style={{ minHeight: 420 }}>
                  Loading free days…
                </p>
              ) : (
                <div className="when">
                  <div>
                    <BookingCalendar value={date} onChange={onPickDate} today={today} maxDate={maxDate} periods={periods} workingDays={workingDays} />
                    {closures.length > 0 && (
                      <p className="txt small" style={{ marginTop: 14 }}>
                        Struck-out days: {closures.join("; ")}.
                      </p>
                    )}
                  </div>
                  <div ref={slotsRef} className="times">
                    <h2 className="h3">{date ? formatDay(date) : "No free days"}</h2>
                    {!date ? (
                      <p className="txt">There are no free days in the next three months. Please call us on {displayPhone(phone)}.</p>
                    ) : availabilityStatus === "error" ? (
                      <p role="alert" className="txt">
                        We could not load the free times.{" "}
                        <button type="button" className="alink" onClick={() => setAvailabilityTick((tick) => tick + 1)}>
                          Try again
                        </button>
                      </p>
                    ) : !ready ? (
                      <p className="txt" style={{ minHeight: 96 }}>
                        Loading free times…
                      </p>
                    ) : dayOff || availableCount === 0 ? (
                      <p className="txt">
                        {dayOff
                          ? `${dayOff.title || "We are closed on this day"}.`
                          : isToday
                            ? "No more free times today."
                            : "This day is fully booked."}{" "}
                        <button type="button" className="alink" onClick={checkTomorrow}>
                          Show the next free day
                        </button>
                      </p>
                    ) : (
                      <div className="slots" role="group" aria-label="Start times">
                        {slotInfo
                          .filter((item) => item.status !== "past")
                          .map(({ slot, status }) => (
                            <button
                              key={slot.value}
                              type="button"
                              className="slot"
                              disabled={status !== "available"}
                              aria-pressed={time === slot.value}
                              aria-label={status === "available" ? undefined : `${startOf(slot)}, booked`}
                              onClick={() => setTime(slot.value)}
                            >
                              {startOf(slot)}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

            {step === 2 && (
              <div className="form">
                <div>
                  <label className="label" htmlFor="booking-name">
                    Full name
                  </label>
                  <input {...input("name")} type="text" autoComplete="name" />
                  <FieldError id="booking-name-error" message={showError_("name")} />
                </div>
                <div>
                  <label className="label" htmlFor="booking-phone">
                    Phone
                  </label>
                  <input {...input("phone")} type="tel" autoComplete="tel" />
                  <FieldError id="booking-phone-error" message={showError_("phone")} />
                </div>
                <div>
                  <label className="label" htmlFor="booking-email">
                    Email
                  </label>
                  <input {...input("email")} type="email" autoComplete="email" />
                  <FieldError id="booking-email-error" message={showError_("email")} />
                </div>
                <div>
                  <label className="label" htmlFor="booking-address">
                    Address of the job, with postcode
                  </label>
                  <input
                    {...input("address")}
                    type="text"
                    autoComplete="street-address"
                    placeholder={area ? `Street, ${area.name}, ${area.postcode}` : undefined}
                  />
                  <FieldError id="booking-address-error" message={showError_("address")} />
                </div>
              </div>
            )}

            {step === 3 && service && selectedSlot && (
              <>
                <dl className="facts review">
                  {(
                    [
                      ["Service", service.name, 0],
                      ...(description.trim() ? [["Problem", description.trim(), 0]] : []),
                      ["Day and time", when, 1],
                      ["Name", details.name, 2],
                      ["Phone", details.phone, 2],
                      ["Email", details.email, 2],
                      ["Address", details.address, 2],
                    ] as [string, string, number][]
                  ).map(([label, value, target]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                      <button type="button" className="alink" onClick={() => goTo(target)} aria-label={`Change ${label.toLowerCase()}`}>
                        Change
                      </button>
                    </div>
                  ))}
                </dl>
                <p className="txt" style={{ marginTop: 16 }}>
                  By sending this you agree to our{" "}
                  <Link href="/privacy" className="alink" target="_blank">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </>
            )}

            <div className="btns">
              <button type="submit" className="btn solid" disabled={submitting || (step === 0 && !jobValid) || (step === 1 && !whenValid)}>
                {step < 3 ? NEXT[step] : submitting ? "Sending…" : "Send booking"}
              </button>
              {step > 0 && (
                <button type="button" className="btn" disabled={submitting} onClick={() => goTo(step - 1)}>
                  Back
                </button>
              )}
            </div>
          </form>

          <aside className="visit">
            {photo && (
              <div className="pic">
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 30vw, 1px" style={{ objectPosition: photo.position }} />
              </div>
            )}
            <h2 className="h3" style={{ marginBottom: 14 }}>
              {step === 3 ? "Before you send" : "Your visit"}
            </h2>
            {step < 3 && (
              <dl>
                <div>
                  <dt>Service</dt>
                  <dd>{service?.name ?? "To choose"}</dd>
                </div>
                <div>
                  <dt>Day and time</dt>
                  <dd>{when}</dd>
                </div>
              </dl>
            )}
            <p className="pay">{pay}</p>
          </aside>
        </div>
      </div>
    </div>
  );
}

/** Built-in closures that fall inside the bookable range. */
function nearClosure(today: string, maxDate: string): string[] {
  for (let day = today; day <= maxDate; day = addDays(day, 1)) {
    const closed = findDayOff(day, []);
    if (closed) return [closed.title];
  }
  return [];
}
