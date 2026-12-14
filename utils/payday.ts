import { PaydaySchedule, WeekendShift } from '@/types/subscription';

/**
 * Paydays for the "until next payday" figure. Works in calendar days only — every date here is a
 * local date at noon — so a payday never slides by a day across a time-zone or DST change.
 * Weekends are Saturday and Sunday; public holidays differ per country and aren't known here.
 */

/** A time-zone-independent integer per calendar date, for day arithmetic. */
export function dayNumber(d: Date): number {
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

export const localNoon = (y: number, m: number, d: number) => new Date(y, m, d, 12, 0, 0, 0);

export function startOfLocalDay(d: Date): Date {
  return localNoon(d.getFullYear(), d.getMonth(), d.getDate());
}

/** `YYYY-MM-DD` → local noon on that date. Null when it isn't a real date. */
export function parseLocalDate(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = localNoon(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getDate() === Number(m[3]) && d.getMonth() === Number(m[2]) - 1 ? d : null;
}

export function toLocalDateString(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const lastDayOf = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

function shiftOffWeekend(d: Date, shift: WeekendShift): Date {
  if (shift === 'none' || !isWeekend(d)) return d;
  const step = shift === 'before' ? -1 : 1;
  const x = new Date(d);
  while (isWeekend(x)) x.setDate(x.getDate() + step);
  return x;
}

/** Day N of a month, falling back to the month's last day when it's shorter (31 → 30, 28 or 29). */
const clampedDay = (y: number, m: number, day: number) => localNoon(y, m, Math.min(Math.max(1, Math.floor(day)), lastDayOf(y, m)));

/**
 * The paydays that belong to month (y, m) by schedule — before any weekend move, which can carry
 * one into the neighbouring month (a payday on Saturday the 1st paid "before" lands on the 31st).
 */
function scheduledInMonth(s: PaydaySchedule, y: number, m: number): Date[] {
  switch (s.kind) {
    case 'monthlyDay':
      return [shiftOffWeekend(clampedDay(y, m, s.day), s.weekend)];
    case 'lastDay':
      return [localNoon(y, m, lastDayOf(y, m))];
    case 'lastBusinessDay':
      return [shiftOffWeekend(localNoon(y, m, lastDayOf(y, m)), 'before')];
    case 'twiceMonthly':
      return s.days.map((day) => shiftOffWeekend(clampedDay(y, m, day), s.weekend));
    case 'biweekly': {
      const anchor = parseLocalDate(s.anchor);
      if (!anchor) return [];
      const a = dayNumber(anchor);
      const out: Date[] = [];
      for (let d = 1; d <= lastDayOf(y, m); d++) {
        const date = localNoon(y, m, d);
        if ((((dayNumber(date) - a) % 14) + 14) % 14 === 0) out.push(date);
      }
      return out;
    }
    case 'weekly': {
      const out: Date[] = [];
      for (let d = 1; d <= lastDayOf(y, m); d++) {
        const date = localNoon(y, m, d);
        if (date.getDay() === s.weekday) out.push(date);
      }
      return out;
    }
    default:
      return [];
  }
}

/** Every payday on or after `from` and before `to` (calendar days), sorted, no duplicates. */
export function paydaysBetween(s: PaydaySchedule, from: Date, to: Date): Date[] {
  const lo = dayNumber(from);
  const hi = dayNumber(to);
  const seen = new Set<number>();
  const out: Date[] = [];
  // One month either side catches paydays moved across a month boundary by a weekend.
  const cursor = new Date(from.getFullYear(), from.getMonth() - 1, 1, 12);
  const end = new Date(to.getFullYear(), to.getMonth() + 1, 1, 12);
  while (cursor <= end) {
    for (const d of scheduledInMonth(s, cursor.getFullYear(), cursor.getMonth())) {
      const n = dayNumber(d);
      if (n >= lo && n < hi && !seen.has(n)) {
        seen.add(n);
        out.push(startOfLocalDay(d));
      }
    }
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return out.sort((a, b) => a.getTime() - b.getTime());
}

/**
 * The next payday strictly after `now`'s calendar day. A payday that is today has already paid
 * out, so "until next payday" is measured to the one after it. Null for a schedule that can't
 * produce a date (a malformed anchor).
 */
export function nextPayday(s: PaydaySchedule, now: Date): Date | null {
  const tomorrow = startOfLocalDay(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const limit = new Date(tomorrow);
  limit.setDate(limit.getDate() + 70);
  return paydaysBetween(s, tomorrow, limit)[0] ?? null;
}

/** A schedule as stored can come from an older build or a backup file; anything off is dropped. */
export function sanitizePayday(raw: unknown): PaydaySchedule | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  const day = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 31;
  const shift = (v: unknown): WeekendShift => (v === 'before' || v === 'after' ? v : 'none');
  switch (s.kind) {
    case 'monthlyDay':
      return day(s.day) ? { kind: 'monthlyDay', day: s.day as number, weekend: shift(s.weekend) } : null;
    case 'lastDay':
      return { kind: 'lastDay' };
    case 'lastBusinessDay':
      return { kind: 'lastBusinessDay' };
    case 'twiceMonthly': {
      const days = s.days;
      if (!Array.isArray(days) || days.length !== 2 || !days.every(day)) return null;
      const sorted = [...(days as number[])].sort((a, b) => a - b) as [number, number];
      return { kind: 'twiceMonthly', days: sorted, weekend: shift(s.weekend) };
    }
    case 'biweekly':
      return typeof s.anchor === 'string' && parseLocalDate(s.anchor) ? { kind: 'biweekly', anchor: s.anchor } : null;
    case 'weekly':
      return typeof s.weekday === 'number' && Number.isInteger(s.weekday) && s.weekday >= 0 && s.weekday <= 6
        ? { kind: 'weekly', weekday: s.weekday }
        : null;
    default:
      return null;
  }
}

/**
 * The first day of the week for a locale (1 = Monday … 7 = Sunday, as Intl reports it), for
 * ordering weekday pickers. Hermes and older engines may lack `weekInfo`; Monday is the
 * ISO-8601 default and what most of the app's languages use.
 */
export function firstDayOfWeek(locale: string): number {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & {
      weekInfo?: { firstDay: number };
      getWeekInfo?: () => { firstDay: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info && info.firstDay >= 1 && info.firstDay <= 7) return info.firstDay;
  } catch {
    /* fall through */
  }
  return /-(US|CA|JP|KR|TW|HK|BR|MX|IN|IL|PH)\b/.test(locale) ? 7 : 1;
}

/** Weekday numbers (0 = Sunday) in the order a locale's week runs. */
export function weekdayOrder(locale: string): number[] {
  const first = firstDayOfWeek(locale) % 7;
  return Array.from({ length: 7 }, (_, i) => (first + i) % 7);
}
