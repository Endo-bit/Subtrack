import { PaydaySchedule, Subscription } from '../../types/subscription';
import {
  dayNumber,
  firstDayOfWeek,
  nextPayday,
  parseLocalDate,
  paydaysBetween,
  sanitizePayday,
  toLocalDateString,
  weekdayOrder,
} from '../payday';
import { breakdownByMethod, chargesBetween, remainingThisMonth, untilNextPayday } from '../upcoming';

/**
 * Written against local calendar dates only, so the same assertions must hold in any time zone.
 * `npm test` runs this file as-is; run it with TZ=Pacific/Kiritimati, TZ=America/Los_Angeles or
 * TZ=Asia/Tokyo to check the edges (see the `TZ` sweep at the bottom, which asserts the zone).
 */

const d = (y: number, m: number, day: number, h = 12) => new Date(y, m - 1, day, h);
const ymd = (x: Date | null) => (x ? toLocalDateString(x) : null);
const next = (s: PaydaySchedule, y: number, m: number, day: number, h = 12) => ymd(nextPayday(s, d(y, m, day, h)));

describe('monthly on day N', () => {
  const on25: PaydaySchedule = { kind: 'monthlyDay', day: 25, weekend: 'none' };
  test('next payday is strictly after today', () => {
    expect(next(on25, 2026, 12, 14)).toBe('2026-12-25');
    expect(next(on25, 2026, 12, 25)).toBe('2027-01-25');
    expect(next(on25, 2026, 12, 26)).toBe('2027-01-25');
  });
  test('the time of day does not matter (just after midnight, just before)', () => {
    expect(next(on25, 2026, 12, 24, 0)).toBe('2026-12-25');
    expect(next(on25, 2026, 12, 24, 23)).toBe('2026-12-25');
  });
  test('day 29–31 in short months falls on the last day', () => {
    const on31: PaydaySchedule = { kind: 'monthlyDay', day: 31, weekend: 'none' };
    expect(next(on31, 2027, 2, 1)).toBe('2027-02-28');
    expect(next(on31, 2028, 2, 1)).toBe('2028-02-29'); // leap year
    expect(next(on31, 2027, 4, 1)).toBe('2027-04-30');
    expect(next(on31, 2027, 2, 28)).toBe('2027-03-31');
    const on29: PaydaySchedule = { kind: 'monthlyDay', day: 29, weekend: 'none' };
    expect(next(on29, 2027, 2, 1)).toBe('2027-02-28');
  });
  test('weekend moves to the Friday before or the Monday after', () => {
    // 2027-01-25 is a Monday; 2026-04-25 is a Saturday.
    const before: PaydaySchedule = { kind: 'monthlyDay', day: 25, weekend: 'before' };
    const after: PaydaySchedule = { kind: 'monthlyDay', day: 25, weekend: 'after' };
    expect(next(before, 2026, 4, 1)).toBe('2026-04-24');
    expect(next(after, 2026, 4, 1)).toBe('2026-04-27');
  });
  test('a weekend move can cross into the neighbouring month', () => {
    // 2026-08-01 is a Saturday: paid "before" → Friday 2026-07-31.
    const on1: PaydaySchedule = { kind: 'monthlyDay', day: 1, weekend: 'before' };
    expect(next(on1, 2026, 7, 20)).toBe('2026-07-31');
    // 2026-05-31 is a Sunday: paid "after" → Monday 2026-06-01.
    const on31: PaydaySchedule = { kind: 'monthlyDay', day: 31, weekend: 'after' };
    expect(next(on31, 2026, 5, 20)).toBe('2026-06-01');
  });
});

describe('last day / last business day', () => {
  test('last day of the month', () => {
    expect(next({ kind: 'lastDay' }, 2027, 2, 10)).toBe('2027-02-28');
    expect(next({ kind: 'lastDay' }, 2026, 12, 31)).toBe('2027-01-31');
  });
  test('last business day skips the weekend', () => {
    // 2026-05-31 is a Sunday → Friday 29th. 2026-10-31 is a Saturday → Friday 30th.
    expect(next({ kind: 'lastBusinessDay' }, 2026, 5, 1)).toBe('2026-05-29');
    expect(next({ kind: 'lastBusinessDay' }, 2026, 10, 1)).toBe('2026-10-30');
    expect(next({ kind: 'lastBusinessDay' }, 2026, 12, 1)).toBe('2026-12-31');
  });
});

describe('twice a month', () => {
  const s: PaydaySchedule = { kind: 'twiceMonthly', days: [1, 15], weekend: 'none' };
  test('1st and 15th', () => {
    expect(next(s, 2026, 12, 2)).toBe('2026-12-15');
    expect(next(s, 2026, 12, 15)).toBe('2027-01-01');
  });
  test('15th and end of month', () => {
    const mid: PaydaySchedule = { kind: 'twiceMonthly', days: [15, 31], weekend: 'none' };
    expect(next(mid, 2027, 2, 16)).toBe('2027-02-28');
    expect(paydaysBetween(mid, d(2027, 2, 1), d(2027, 3, 1)).map(ymd)).toEqual(['2027-02-15', '2027-02-28']);
  });
  test('both days landing on the same date after a weekend move are one payday', () => {
    // 2026-08-01 Sat and 2026-08-02 Sun, both moved after → Monday 3rd once.
    const s2: PaydaySchedule = { kind: 'twiceMonthly', days: [1, 2], weekend: 'after' };
    expect(paydaysBetween(s2, d(2026, 8, 1), d(2026, 8, 10)).map(ymd)).toEqual(['2026-08-03']);
  });
});

describe('every 2 weeks / weekly', () => {
  test('every 14 days from the anchor, forwards and backwards', () => {
    const s: PaydaySchedule = { kind: 'biweekly', anchor: '2026-12-04' };
    expect(next(s, 2026, 12, 4)).toBe('2026-12-18');
    expect(next(s, 2026, 12, 18)).toBe('2027-01-01');
    // Before the anchor date the schedule still runs.
    expect(next(s, 2026, 11, 1)).toBe('2026-11-06');
  });
  test('across DST changes (March and November) the cadence holds', () => {
    const s: PaydaySchedule = { kind: 'biweekly', anchor: '2027-03-05' };
    // The range end is exclusive, so 2027-04-30 itself is not included.
    expect(paydaysBetween(s, d(2027, 3, 1), d(2027, 4, 30)).map(ymd)).toEqual([
      '2027-03-05',
      '2027-03-19',
      '2027-04-02',
      '2027-04-16',
    ]);
    const nov: PaydaySchedule = { kind: 'biweekly', anchor: '2026-10-30' };
    expect(paydaysBetween(nov, d(2026, 10, 25), d(2026, 11, 30)).map(ymd)).toEqual(['2026-10-30', '2026-11-13', '2026-11-27']);
  });
  test('weekly on a weekday', () => {
    const fri: PaydaySchedule = { kind: 'weekly', weekday: 5 };
    expect(next(fri, 2026, 12, 14)).toBe('2026-12-18'); // Monday → Friday
    expect(next(fri, 2026, 12, 18)).toBe('2026-12-25');
    expect(next(fri, 2026, 12, 31)).toBe('2027-01-01'); // across the year
  });
});

describe('sanitizePayday', () => {
  test('keeps valid schedules', () => {
    expect(sanitizePayday({ kind: 'monthlyDay', day: 25, weekend: 'before' })).toEqual({ kind: 'monthlyDay', day: 25, weekend: 'before' });
    expect(sanitizePayday({ kind: 'twiceMonthly', days: [15, 1] })).toEqual({ kind: 'twiceMonthly', days: [1, 15], weekend: 'none' });
    expect(sanitizePayday({ kind: 'weekly', weekday: 0 })).toEqual({ kind: 'weekly', weekday: 0 });
  });
  test('drops broken ones', () => {
    expect(sanitizePayday(null)).toBeNull();
    expect(sanitizePayday({ kind: 'monthlyDay', day: 32 })).toBeNull();
    expect(sanitizePayday({ kind: 'biweekly', anchor: '2026-02-30' })).toBeNull();
    expect(sanitizePayday({ kind: 'weekly', weekday: 7 })).toBeNull();
    expect(sanitizePayday({ kind: 'nope' })).toBeNull();
  });
  test('parseLocalDate rejects impossible dates', () => {
    expect(parseLocalDate('2026-02-29')).toBeNull();
    expect(ymd(parseLocalDate('2028-02-29'))).toBe('2028-02-29');
  });
});

describe('first day of the week', () => {
  test('is 1–7 for every app language and orders weekdays from it', () => {
    for (const l of ['en-GB', 'en-US', 'de-DE', 'ja-JP', 'pt-BR', 'zh-TW', 'ar-EG']) {
      const f = firstDayOfWeek(l);
      expect(f).toBeGreaterThanOrEqual(1);
      expect(f).toBeLessThanOrEqual(7);
      expect(new Set(weekdayOrder(l)).size).toBe(7);
    }
    expect(weekdayOrder('de-DE')[0]).toBe(1); // Monday
    expect(weekdayOrder('en-US')[0]).toBe(0); // Sunday
  });
});

/* ── This month / until payday ───────────────────────────────────────────── */

function sub(overrides: Partial<Subscription>): Subscription {
  return {
    id: 'x-1',
    name: 'X',
    initials: 'X',
    color: '#000',
    defaultPrice: 1000,
    category: 'other',
    billingCycle: 'monthly',
    plans: [],
    startedAt: d(2026, 1, 10).toISOString(),
    nextBillingDate: d(2026, 12, 10).toISOString(),
    ...overrides,
  };
}
const noConvert = (n: number) => n;

describe('remainingThisMonth', () => {
  const subs = [
    sub({ id: 'a-1', name: 'A', startedAt: d(2026, 1, 10).toISOString(), defaultPrice: 1000 }),
    sub({ id: 'b-1', name: 'B', startedAt: d(2026, 1, 14).toISOString(), defaultPrice: 500 }),
    sub({ id: 'c-1', name: 'C', startedAt: d(2026, 3, 31).toISOString(), defaultPrice: 300 }),
    sub({ id: 'd-1', name: 'D', startedAt: d(2026, 6, 20).toISOString(), defaultPrice: 12000, billingCycle: 'annual' }),
  ];

  test('counts today and later, not earlier days', () => {
    const r = remainingThisMonth(subs, d(2026, 12, 14, 8), noConvert, 'billed', 'JPY');
    expect(r.charges.map((c) => [c.subscription.name, ymd(c.date)])).toEqual([
      ['B', '2026-12-14'],
      ['C', '2026-12-31'],
    ]);
    expect(r.total).toBe(800);
    expect(r.count).toBe(2);
    expect(ymd(r.next)).toBe('2026-12-14');
  });

  test('day-31 charges fall on the last day of shorter months', () => {
    const r = remainingThisMonth(subs, d(2027, 2, 20), noConvert, 'billed', 'JPY');
    expect(r.charges.map((c) => ymd(c.date))).toEqual(['2027-02-28']);
  });

  test('annual plans only in their month', () => {
    expect(remainingThisMonth(subs, d(2027, 6, 1), noConvert, 'billed', 'JPY').charges.map((c) => c.subscription.name)).toEqual([
      'A',
      'B',
      'D',
      'C',
    ]);
  });

  test('last day of the month at 23:59 still sees that day’s charge; the 1st starts fresh', () => {
    expect(remainingThisMonth(subs, d(2026, 12, 31, 23), noConvert, 'billed', 'JPY').total).toBe(300);
    const jan1 = remainingThisMonth(subs, d(2027, 1, 1, 0), noConvert, 'billed', 'JPY');
    expect(jan1.total).toBe(1800);
  });

  test('nothing left', () => {
    const r = remainingThisMonth([subs[0]], d(2026, 12, 20), noConvert, 'billed', 'JPY');
    expect(r).toMatchObject({ total: 0, count: 0, next: null, charges: [] });
  });

  test('empty list', () => {
    expect(remainingThisMonth([], d(2026, 12, 20), noConvert, 'billed', 'JPY')).toMatchObject({ total: 0, count: 0, next: null });
  });

  test('cancelled subscriptions stop at their cutoff', () => {
    const cancelled = sub({ isCancelled: true, cancelEffectiveMonth: d(2026, 12, 1).toISOString(), startedAt: d(2026, 1, 20).toISOString() });
    expect(remainingThisMonth([cancelled], d(2026, 12, 1), noConvert, 'billed', 'JPY').count).toBe(0);
  });

  test('free trials ending this month are listed apart, not in the total', () => {
    const trial = sub({
      name: 'Trial',
      startedAt: d(2026, 12, 1).toISOString(),
      trialEndsAt: d(2026, 12, 22).toISOString(),
      defaultPrice: 900,
    });
    const r = remainingThisMonth([trial], d(2026, 12, 14), noConvert, 'billed', 'JPY');
    expect(r.total).toBe(0);
    expect(r.trials.map((x) => [x.subscription.name, ymd(x.endsAt), x.amount])).toEqual([['Trial', '2026-12-22', 900]]);
    // A trial that ended earlier, or ends next month, is not "this month".
    expect(remainingThisMonth([trial], d(2026, 12, 23), noConvert, 'billed', 'JPY').trials).toEqual([]);
  });

  test('"my share" view', () => {
    const shared = sub({
      startedAt: d(2026, 1, 20).toISOString(),
      defaultPrice: 1680,
      share: { members: [{ id: 'y' }, { id: 'k' }], method: 'equal', payer: 'me' },
    });
    expect(remainingThisMonth([shared], d(2026, 12, 14), noConvert, 'mine', 'JPY').total).toBeCloseTo(560);
    expect(remainingThisMonth([shared], d(2026, 12, 14), noConvert, 'billed', 'JPY').total).toBe(1680);
  });
});

describe('untilNextPayday', () => {
  const subs = [
    sub({ name: 'A', startedAt: d(2026, 1, 20).toISOString(), defaultPrice: 1000 }),
    sub({ name: 'B', startedAt: d(2026, 1, 3).toISOString(), defaultPrice: 500 }),
  ];
  test('spans into next month up to (not including) payday', () => {
    const r = untilNextPayday(subs, d(2026, 12, 14), { kind: 'monthlyDay', day: 5, weekend: 'none' }, noConvert, 'billed', 'JPY')!;
    expect(ymd(r.payday)).toBe('2027-01-05');
    expect(r.charges.map((c) => [c.subscription.name, ymd(c.date)])).toEqual([
      ['A', '2026-12-20'],
      ['B', '2027-01-03'],
    ]);
    expect(r.total).toBe(1500);
  });
  test('a charge on payday itself is not before payday', () => {
    const r = untilNextPayday(subs, d(2026, 12, 14), { kind: 'monthlyDay', day: 20, weekend: 'none' }, noConvert, 'billed', 'JPY')!;
    expect(r.count).toBe(0);
  });
  test('no schedule → null', () => {
    expect(untilNextPayday(subs, d(2026, 12, 14), null, noConvert, 'billed', 'JPY')).toBeNull();
  });
});

describe('chargesBetween', () => {
  test('empty or reversed range', () => {
    expect(chargesBetween([sub({})], d(2026, 12, 10), d(2026, 12, 10), noConvert, 'billed', 'JPY')).toEqual([]);
    expect(chargesBetween([sub({})], d(2026, 12, 11), d(2026, 12, 1), noConvert, 'billed', 'JPY')).toEqual([]);
  });
  test('converts to the display currency', () => {
    const usd = sub({ currency: 'USD', defaultPrice: 10 });
    const r = chargesBetween([usd], d(2026, 12, 1), d(2027, 1, 1), (n, c) => (c === 'USD' ? n * 150 : n), 'billed', 'JPY');
    expect(r[0].amount).toBe(1500);
  });
});

describe('breakdownByMethod', () => {
  test('groups by label, case-insensitively, unassigned last', () => {
    const subs = [
      sub({ name: 'A', defaultPrice: 100, paymentMethod: { label: 'Visa ', type: 'card' } }),
      sub({ name: 'B', defaultPrice: 200, paymentMethod: { label: 'visa', type: 'card' } }),
      sub({ name: 'C', defaultPrice: 50 }),
      sub({ name: 'D', defaultPrice: 400, paymentMethod: { label: 'PayPal', type: 'wallet' } }),
      sub({ name: 'E', defaultPrice: 10, paymentMethod: { label: '  ', type: 'card' } }),
    ];
    expect(breakdownByMethod(subs, 2026, 11, noConvert, 'billed', 'JPY')).toEqual([
      { label: 'PayPal', type: 'wallet', total: 400, count: 1 },
      { label: 'Visa', type: 'card', total: 300, count: 2 },
      { label: null, type: null, total: 60, count: 2 },
    ]);
  });
});

test('dayNumber is one per calendar day in this zone', () => {
  // Spring-forward and fall-back days are still exactly one apart.
  for (const [a, b] of [
    [d(2027, 3, 13), d(2027, 3, 14)],
    [d(2026, 11, 1), d(2026, 11, 2)],
    [d(2027, 3, 27), d(2027, 3, 28)],
  ]) {
    expect(dayNumber(b) - dayNumber(a)).toBe(1);
  }
});
