import { PresetService, Subscription } from '../../types/subscription';
import { buildRotationPlan, detectPriceHikes, hikesToAnnounce, lifetimeSpend, workHours } from '../insights';

function makeSub(overrides: Partial<Subscription> = {}): Subscription {
  return {
    id: 'netflix-1',
    name: 'Netflix',
    initials: 'NF',
    color: '#FF3B30',
    defaultPrice: 10,
    category: 'streaming',
    billingCycle: 'monthly',
    plans: [],
    startedAt: new Date(2026, 0, 15, 12).toISOString(),
    nextBillingDate: new Date(2026, 9, 15, 12).toISOString(),
    ...overrides,
  };
}

describe('lifetimeSpend', () => {
  test('counts every charge up to today, and this month only once its day has passed', () => {
    // Jan 15 → Oct 14: Jan..Sep billed = 9 charges; Oct 15 hasn't happened yet.
    expect(lifetimeSpend(makeSub(), undefined, new Date(2026, 9, 14, 12))).toBe(90);
    expect(lifetimeSpend(makeSub(), undefined, new Date(2026, 9, 15, 13))).toBe(100);
  });

  test('is zero before the subscription starts', () => {
    expect(lifetimeSpend(makeSub(), undefined, new Date(2025, 5, 1))).toBe(0);
  });

  test('annual plans charge once a year', () => {
    const sub = makeSub({ billingCycle: 'annual', defaultPrice: 99, startedAt: new Date(2024, 2, 1, 12).toISOString() });
    expect(lifetimeSpend(sub, undefined, new Date(2026, 9, 14))).toBe(99 * 3);
  });
});

describe('workHours', () => {
  test('divides by the wage, and is null without one', () => {
    expect(workHours(300, 15)).toBe(20);
    expect(workHours(300, null)).toBeNull();
    expect(workHours(300, 0)).toBeNull();
  });
});

describe('detectPriceHikes', () => {
  const preset: PresetService = {
    id: 'netflix',
    name: 'Netflix',
    initials: 'N',
    color: '#E50914',
    defaultPrice: 17.99,
    category: 'streaming',
    billingCycle: 'monthly',
    plans: [{ id: 'netflix-standard', name: 'Standard', price: 15.99, prices: { USD: 19.99, JPY: 1890 } }],
  };

  test('flags a catalogue plan that now costs more than the tracked price', () => {
    const sub = makeSub({ id: 'netflix-123', planName: 'Standard', defaultPrice: 13.99 });
    const [hike] = detectPriceHikes([sub], [preset], 'EUR');
    expect(hike.currentPrice).toBe(15.99);
    expect(hike.currency).toBe('EUR');
    expect(hike.pct).toBe(14);
  });

  test('ignores custom prices, cancelled subs, unknown markets and dismissed hikes', () => {
    const base = { id: 'netflix-123', planName: 'Standard', defaultPrice: 13.99 };
    expect(detectPriceHikes([makeSub({ ...base, customPrice: true })], [preset], 'EUR')).toEqual([]);
    expect(detectPriceHikes([makeSub({ ...base, isCancelled: true })], [preset], 'EUR')).toEqual([]);
    // No published GBP price: never compared against a converted one.
    expect(detectPriceHikes([makeSub(base)], [preset], 'GBP')).toEqual([]);
    expect(detectPriceHikes([makeSub(base)], [preset], 'EUR', ['netflix-123|15.99'])).toEqual([]);
  });

  test('tiny differences are rounding, not a hike', () => {
    expect(detectPriceHikes([makeSub({ id: 'netflix-1', planName: 'Standard', defaultPrice: 15.95 })], [preset], 'EUR')).toEqual([]);
  });

  test('a price that came from a currency switch is never a hike', () => {
    // Added at €13.99, display switched to USD: stored $16.10 by exchange rate, list price $19.99.
    const sub = makeSub({ id: 'netflix-1', planName: 'Standard', defaultPrice: 16.1, priceFromFx: true });
    expect(detectPriceHikes([sub], [preset], 'USD')).toEqual([]);
  });

  test('a snapshot is compared in its own market only', () => {
    const jp = makeSub({
      id: 'netflix-1',
      planName: 'Standard',
      defaultPrice: 1590,
      listPrice: { currency: 'JPY', amount: 1590 },
    });
    expect(detectPriceHikes([jp], [preset], 'JPY').map((h) => [h.currentPrice, h.currency, h.pct])).toEqual([[1890, 'JPY', 19]]);
    // Display currency changed to USD since: the JPY snapshot can't be compared with USD prices.
    expect(detectPriceHikes([{ ...jp, defaultPrice: 10.6, priceFromFx: true }], [preset], 'USD')).toEqual([]);
  });

  test('a subscription billed in its own currency (Pro) is compared in that currency', () => {
    const usd = makeSub({
      id: 'netflix-1',
      planName: 'Standard',
      defaultPrice: 17.99,
      currency: 'USD',
      listPrice: { currency: 'USD', amount: 17.99 },
    });
    // Display currency is JPY; the JPY list price is irrelevant to a USD bill.
    expect(detectPriceHikes([usd], [preset], 'JPY').map((h) => [h.currentPrice, h.currency])).toEqual([[19.99, 'USD']]);
    // Without a snapshot an own-currency subscription isn't compared at all (legacy rule).
    expect(detectPriceHikes([{ ...usd, listPrice: undefined }], [preset], 'JPY')).toEqual([]);
  });

  test('a price cut is not a hike', () => {
    const sub = makeSub({ id: 'netflix-1', planName: 'Standard', defaultPrice: 2000, listPrice: { currency: 'JPY', amount: 2000 } });
    expect(detectPriceHikes([sub], [preset], 'JPY')).toEqual([]);
  });
});

describe('hikesToAnnounce', () => {
  test('only hikes whose key was not announced yet', () => {
    const preset: PresetService = {
      id: 'netflix',
      name: 'Netflix',
      initials: 'N',
      color: '#E50914',
      defaultPrice: 17.99,
      category: 'streaming',
      billingCycle: 'monthly',
      plans: [{ id: 'netflix-standard', name: 'Standard', price: 15.99 }],
    };
    const hikes = detectPriceHikes(
      [
        makeSub({ id: 'netflix-1', planName: 'Standard', defaultPrice: 13.99 }),
        makeSub({ id: 'netflix-2', planName: 'Standard', defaultPrice: 12.99 }),
      ],
      [preset],
      'EUR',
    );
    expect(hikesToAnnounce(hikes, new Set(['netflix-1|15.99'])).map((h) => h.subscription.id)).toEqual(['netflix-2']);
  });
});

describe('buildRotationPlan', () => {
  test('needs at least two monthly streaming services', () => {
    expect(buildRotationPlan([makeSub()])).toBeNull();
    expect(buildRotationPlan([makeSub(), makeSub({ id: 'x', category: 'music' })])).toBeNull();
  });

  test('saves the difference between the stack and one-at-a-time', () => {
    const plan = buildRotationPlan(
      [makeSub({ id: 'a', defaultPrice: 20 }), makeSub({ id: 'b', defaultPrice: 10 })],
      undefined,
      new Date(2026, 9, 14),
    )!;
    expect(plan.monthlyNow).toBe(30);
    expect(plan.monthlyRotating).toBe(15);
    expect(plan.yearlySaving).toBe(180);
    expect(plan.schedule.map((s) => s.subscription.id)).toEqual(['a', 'b', 'a', 'b', 'a', 'b']);
  });
});
