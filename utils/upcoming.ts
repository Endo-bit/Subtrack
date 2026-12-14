import { AmountView, PaymentMethodType, PaydaySchedule, Subscription } from '@/types/subscription';
import { CurrencyCode } from '@/utils/currency';
import { dayNumber, localNoon, nextPayday, startOfLocalDay } from '@/utils/payday';
import { myShareRatio } from '@/utils/split';
import { billingDayInMonth, chargeAmountInMonth, ConvertFn } from '@/utils/subscription';

/**
 * "Still to be charged this month" and "until next payday": the charges that haven't gone out
 * yet, in calendar days. A charge dated today counts as still to come — it goes out some time
 * during the day, and the dashboard's own "due today" badge treats it the same way.
 */

export type UpcomingCharge = {
  subscription: Subscription;
  /** Local noon on the charge day. */
  date: Date;
  /** In the display currency, after "my share" when that view is on. */
  amount: number;
};

/** Amount for one charge in the chosen view. */
function viewAmount(sub: Subscription, amount: number, view: AmountView, displayCurrency: CurrencyCode): number {
  return view === 'mine' ? amount * myShareRatio(sub, displayCurrency) : amount;
}

/**
 * Every charge on or after `from` and before `to` (calendar days). Built on the same month logic
 * as the calendar and analysis screens, so cancellations, contract starts, short months and free
 * trials are handled the same everywhere.
 */
export function chargesBetween(
  subs: Subscription[],
  from: Date,
  to: Date,
  convert: ConvertFn,
  view: AmountView,
  displayCurrency: CurrencyCode,
): UpcomingCharge[] {
  const lo = dayNumber(from);
  const hi = dayNumber(to);
  if (hi <= lo) return [];
  const out: UpcomingCharge[] = [];
  for (const sub of subs) {
    const cursor = new Date(from.getFullYear(), from.getMonth(), 1, 12);
    const end = new Date(to.getFullYear(), to.getMonth(), 1, 12);
    while (cursor <= end) {
      const y = cursor.getFullYear();
      const m = cursor.getMonth();
      const day = billingDayInMonth(sub, y, m);
      if (day !== null) {
        const date = localNoon(y, m, day);
        const n = dayNumber(date);
        if (n >= lo && n < hi) {
          const amount = chargeAmountInMonth(sub, y, m, convert);
          if (amount > 0) out.push({ subscription: sub, date, amount: viewAmount(sub, amount, view, displayCurrency) });
        }
      }
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime() || a.subscription.name.localeCompare(b.subscription.name));
}

export type TrialEnding = { subscription: Subscription; endsAt: Date; amount: number };

export type UpcomingSummary = {
  total: number;
  count: number;
  /** The first charge still to come, or null when nothing is left. */
  next: Date | null;
  charges: UpcomingCharge[];
  /**
   * Free trials that end in the window. Not in `total`: nothing is charged yet, and whether it
   * will be depends on the user cancelling in time — shown apart as "expected after the trial".
   */
  trials: TrialEnding[];
};

function summarize(
  subs: Subscription[],
  from: Date,
  to: Date,
  convert: ConvertFn,
  view: AmountView,
  displayCurrency: CurrencyCode,
): UpcomingSummary {
  const charges = chargesBetween(subs, from, to, convert, view, displayCurrency);
  const lo = dayNumber(from);
  const hi = dayNumber(to);
  const trials: TrialEnding[] = [];
  for (const sub of subs) {
    if (sub.isCancelled || !sub.trialEndsAt) continue;
    const endsAt = new Date(sub.trialEndsAt);
    if (Number.isNaN(endsAt.getTime())) continue;
    const n = dayNumber(endsAt);
    if (n < lo || n >= hi) continue;
    trials.push({
      subscription: sub,
      endsAt: startOfLocalDay(endsAt),
      amount: viewAmount(sub, convert(sub.defaultPrice, sub.currency), view, displayCurrency),
    });
  }
  trials.sort((a, b) => a.endsAt.getTime() - b.endsAt.getTime());
  return {
    total: charges.reduce((s, c) => s + c.amount, 0),
    count: charges.length,
    next: charges[0]?.date ?? null,
    charges,
    trials,
  };
}

/** From today to the end of the current month. */
export function remainingThisMonth(
  subs: Subscription[],
  now: Date,
  convert: ConvertFn,
  view: AmountView,
  displayCurrency: CurrencyCode,
): UpcomingSummary {
  const today = startOfLocalDay(now);
  const nextMonth = localNoon(today.getFullYear(), today.getMonth() + 1, 1);
  return summarize(subs, today, nextMonth, convert, view, displayCurrency);
}

/** From today up to (not including) the next payday. Null without a usable schedule. */
export function untilNextPayday(
  subs: Subscription[],
  now: Date,
  schedule: PaydaySchedule | null,
  convert: ConvertFn,
  view: AmountView,
  displayCurrency: CurrencyCode,
): (UpcomingSummary & { payday: Date }) | null {
  if (!schedule) return null;
  const payday = nextPayday(schedule, now);
  if (!payday) return null;
  return { ...summarize(subs, startOfLocalDay(now), payday, convert, view, displayCurrency), payday };
}

export type MethodBreakdownRow = {
  /** Null for charges with no payment method set. */
  label: string | null;
  type: PaymentMethodType | null;
  total: number;
  count: number;
};

/**
 * The whole month's charges grouped by payment method. Labels are matched case- and
 * space-insensitively ("Visa ", "visa" are one card) and shown as first typed.
 */
export function breakdownByMethod(
  subs: Subscription[],
  year: number,
  month: number,
  convert: ConvertFn,
  view: AmountView,
  displayCurrency: CurrencyCode,
): MethodBreakdownRow[] {
  const charges = chargesBetween(subs, localNoon(year, month, 1), localNoon(year, month + 1, 1), convert, view, displayCurrency);
  const rows = new Map<string, MethodBreakdownRow>();
  for (const c of charges) {
    const pm = c.subscription.paymentMethod;
    const label = pm?.label.trim() ? pm.label.trim() : null;
    const key = label ? `${pm!.type}|${label.toLocaleLowerCase()}` : '';
    const row = rows.get(key) ?? { label, type: label ? pm!.type : null, total: 0, count: 0 };
    row.total += c.amount;
    row.count += 1;
    rows.set(key, row);
  }
  return [...rows.values()].sort((a, b) => {
    if (!a.label !== !b.label) return a.label ? -1 : 1; // unassigned last
    return b.total - a.total;
  });
}
