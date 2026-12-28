/**
 * Days the business is always closed, on top of the periods added in the admin
 * (Admin → Day off). Kept in one place so the banner, the booking calendar and
 * the availability check cannot disagree.
 */
export type Closure = { start_date: string; end_date: string; title: string; banner_message: string };

/** Christmas closures agreed for a given year; other years close 25 and 26 December. */
const CHRISTMAS: Record<number, [string, string]> = {
  2026: ["12-23", "12-29"],
};

export function christmasClosure(year: number): Closure {
  const [from, to] = CHRISTMAS[year] ?? ["12-25", "12-26"];
  const title = `Closed for Christmas, ${Number(from.slice(3))}–${Number(to.slice(3))} December`;
  return { start_date: `${year}-${from}`, end_date: `${year}-${to}`, title, banner_message: title };
}

/** The closure covering a "YYYY-MM-DD" date, if any. */
export function findClosure(date: string): Closure | undefined {
  const closure = christmasClosure(Number(date.slice(0, 4)));
  return date >= closure.start_date && date <= closure.end_date ? closure : undefined;
}
