"use client";

import { useEffect, useMemo, useState } from "react";

import { Icon } from "@/components/site/Icons";

import { type DayOffPeriod, formatLongDate, parseDateString, toDateString, unavailableReason } from "./booking-utils";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

type Props = {
  value: string;
  onChange: (date: string) => void;
  today: string;
  maxDate: string;
  periods: DayOffPeriod[];
  workingDays: string[];
};

/** Months counted from year 0, so moving between them is plain arithmetic. */
const monthOf = (date: string) => {
  const { year, monthIndex } = parseDateString(date);
  return year * 12 + monthIndex;
};

function Month({ month, value, onChange, ...rules }: Props & { month: number }) {
  const year = Math.floor(month / 12);
  const monthIndex = month % 12;

  const cells = useMemo(() => {
    const blanks = (new Date(Date.UTC(year, monthIndex, 1)).getUTCDay() + 6) % 7; // Monday first
    const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    return [...Array<null>(blanks).fill(null), ...Array.from({ length: days }, (_, i) => toDateString(year, monthIndex, i + 1))];
  }, [year, monthIndex]);

  return (
    <div className="cal-grid">
      {WEEKDAYS.map((day) => (
        <span key={day} aria-hidden="true">
          {day}
        </span>
      ))}
      {cells.map((date, index) => {
        if (!date) return <span key={`blank-${index}`} aria-hidden="true" />;
        const reason = unavailableReason(date, rules);
        return (
          <button
            key={date}
            type="button"
            className={reason === "closed" ? "day closed" : "day"}
            disabled={reason !== null}
            aria-pressed={date === value}
            aria-label={`${formatLongDate(date)}${reason === "closed" ? ", closed" : reason ? ", unavailable" : ""}`}
            onClick={() => onChange(date)}
          >
            {parseDateString(date).day}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Two months side by side on a desktop, one on a phone, always on screen. Weeks
 * start on Monday, as in the UK. Closed days are struck out.
 */
export default function BookingCalendar(props: Props) {
  const { value, today, maxDate } = props;
  const [first, setFirst] = useState(monthOf(value || today));

  // Follow the selection when it lands outside the months on screen.
  useEffect(() => {
    if (!value) return;
    const month = monthOf(value);
    setFirst((current) => (month === current || month === current + 1 ? current : month));
  }, [value]);

  const label = (month: number) =>
    new Date(Date.UTC(Math.floor(month / 12), month % 12, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <div className="months">
      {[first, first + 1].map((month, index) => (
        <div key={index}>
          <div className="cal-head">
            <button
              type="button"
              aria-label="Previous month"
              disabled={first <= monthOf(today)}
              style={index === 1 ? { visibility: "hidden" } : undefined}
              onClick={() => setFirst(first - 1)}
            >
              <Icon name="left" />
            </button>
            <span aria-live="polite">{label(month)}</span>
            <button
              type="button"
              className={index === 0 ? "next-phone" : undefined}
              aria-label="Next month"
              disabled={first >= monthOf(maxDate)}
              onClick={() => setFirst(first + 1)}
            >
              <Icon name="right" />
            </button>
          </div>
          <Month {...props} month={month} />
        </div>
      ))}
    </div>
  );
}
