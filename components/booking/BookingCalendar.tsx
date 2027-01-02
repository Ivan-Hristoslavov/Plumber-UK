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

/** One month at a time. Weeks start on Monday, as in the UK. Closed days are struck out. */
export default function BookingCalendar(props: Props) {
  const { value, today, maxDate } = props;
  const [month, setMonth] = useState(monthOf(value || today));

  // Follow the selection when it lands outside the month on screen.
  useEffect(() => {
    if (value) setMonth(monthOf(value));
  }, [value]);

  const label = new Date(Date.UTC(Math.floor(month / 12), month % 12, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <div>
      <div className="cal-head">
        <h2 className="h3" aria-live="polite">
          {label}
        </h2>
        <div style={{ display: "flex" }}>
          <button type="button" aria-label="Previous month" disabled={month <= monthOf(today)} onClick={() => setMonth(month - 1)}>
            <Icon name="left" />
          </button>
          <button type="button" aria-label="Next month" disabled={month >= monthOf(maxDate)} onClick={() => setMonth(month + 1)}>
            <Icon name="right" />
          </button>
        </div>
      </div>
      <Month {...props} month={month} />
    </div>
  );
}
