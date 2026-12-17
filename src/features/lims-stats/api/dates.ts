/**
 * Calendar-date helpers on `YYYY-MM-DD` / `YYYY-MM` strings, all in UTC so a date never shifts with
 * the viewer's timezone.
 */

/** `YYYY-MM` of a `YYYY-MM-DD` date. */
export function monthOf(date: string): string {
  return date.slice(0, 7);
}

/** `YYYY-MM` shifted by `delta` months. */
export function addMonths(month: string, delta: number): string {
  const [year, monthIndex] = month.split('-').map(Number);
  const d = new Date(Date.UTC(year, monthIndex - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

/** The last day of a `YYYY-MM` month, as `YYYY-MM-DD`. */
export function lastDayOfMonth(month: string): string {
  const [year, monthIndex] = month.split('-').map(Number);
  return new Date(Date.UTC(year, monthIndex, 0)).toISOString().slice(0, 10);
}

/** `YYYY-MM-DD` of a Date, in UTC. */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
