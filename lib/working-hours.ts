// Formats the admin working days and hours for display, e.g. "Mon–Sun 8am–5pm".

const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** "08:00" → "8am", "17:30" → "5:30pm". */
export function formatClock(value: string | undefined, fallback: string) {
  const m = /^(\d{1,2}):(\d{2})/.exec(value || "");
  if (!m) return fallback;
  const h = Number(m[1]);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m[2] === "00" ? "" : `:${m[2]}`}${suffix}`;
}

/** "Mon–Sun 8am–5pm" from the admin working days and hours. */
export function formatHours(days: string[] | undefined, start?: string, end?: string) {
  const idx = (days || DAY_ORDER).map((d) => DAY_ORDER.indexOf(d.toLowerCase())).filter((i) => i >= 0).sort();
  const contiguous = idx.length > 0 && idx.every((d, i) => i === 0 || d === idx[i - 1] + 1);
  const dayText =
    idx.length === 0 ? "Mon–Sun" : idx.length === 1 ? DAY_SHORT[idx[0]] : contiguous ? `${DAY_SHORT[idx[0]]}–${DAY_SHORT[idx[idx.length - 1]]}` : idx.map((i) => DAY_SHORT[i]).join(", ");
  return `${dayText} ${formatClock(start, "8am")}–${formatClock(end, "5pm")}`;
}

