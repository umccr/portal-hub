const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const integer = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-AU', { notation: 'compact', maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat('en-AU', {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

/** In full under 10,000 (`1,284`), compact from there (`12.9K`). */
export function formatCount(value: number): string {
  return Math.abs(value) < 10_000 ? integer.format(value) : compact.format(value);
}

/** Signed, e.g. `+386`, `-12`, `0`. */
export function formatSignedCount(value: number): string {
  if (value === 0) return '0';
  return `${value > 0 ? '+' : '-'}${formatCount(Math.abs(value))}`;
}

/** Signed share of `base`, e.g. `+7.6%`; empty when there is no base to compare against. */
export function formatChangePercent(change: number, base: number): string {
  return base > 0 ? percent.format(change / base) : '';
}

/** `2025-12` → `Dec 25`. */
export function formatMonthShort(month: string): string {
  const [year, index] = month.split('-');
  return `${MONTH_NAMES[Number(index) - 1]} ${year.slice(2)}`;
}

/** `2025-12-31` → `31 Dec`. */
export function formatDayMonth(date: string): string {
  const [, month, day] = date.split('-');
  return `${Number(day)} ${MONTH_NAMES[Number(month) - 1]}`;
}
