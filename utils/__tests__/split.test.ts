import { ME, Subscription, SubscriptionShare } from '../../types/subscription';
import {
  collectionFor,
  familyPlanSuggestion,
  familySavingTip,
  myShareRatio,
  settlementForMonth,
  splitAmount,
  toMinor,
} from '../split';

function makeSub(overrides: Partial<Subscription> = {}): Subscription {
  return {
    id: 'spotify-1',
    name: 'Spotify Family',
    initials: 'SP',
    color: '#1DB954',
    defaultPrice: 1680,
    category: 'music',
    billingCycle: 'monthly',
    plans: [],
    startedAt: new Date(2026, 0, 10, 12).toISOString(),
    nextBillingDate: new Date(2026, 11, 10, 12).toISOString(),
    ...overrides,
  };
}

const equal3: SubscriptionShare = {
  members: [{ id: 'yuki' }, { id: 'ken' }],
  method: 'equal',
  payer: ME,
};

const amounts = (r: ReturnType<typeof splitAmount>) => (r.ok ? r.parts.map((p) => [p.id, p.amount]) : r.reason);
const sumMinor = (r: ReturnType<typeof splitAmount>) => (r.ok ? r.parts.reduce((s, p) => s + p.minor, 0) : NaN);

describe('toMinor', () => {
  test('uses each currency’s minor units', () => {
    expect(toMinor(1680, 'JPY')).toBe(1680);
    expect(toMinor(152000, 'KRW')).toBe(152000);
    expect(toMinor(17.99, 'EUR')).toBe(1799);
    // 0.1 + 0.2 style float noise must not lose a cent.
    expect(toMinor(19.99, 'USD')).toBe(1999);
    expect(toMinor(-5, 'EUR')).toBe(0);
    expect(toMinor(Number.NaN, 'EUR')).toBe(0);
  });
});

describe('splitAmount — equal', () => {
  test('splits evenly when it divides', () => {
    expect(amounts(splitAmount(1680, 'JPY', equal3))).toEqual([
      [ME, 560],
      ['yuki', 560],
      ['ken', 560],
    ]);
  });

  test('yen never gets decimals; the leftover yen goes to the payer', () => {
    const r = splitAmount(1780, 'JPY', equal3);
    expect(amounts(r)).toEqual([
      [ME, 594],
      ['yuki', 593],
      ['ken', 593],
    ]);
    expect(sumMinor(r)).toBe(1780);
  });

  test('when someone else pays, they absorb the leftover first', () => {
    const r = splitAmount(1000, 'KRW', { ...equal3, payer: 'ken' });
    // 1000 / 3 = 333 r1 → ken (payer) gets 334
    expect(amounts(r)).toEqual([
      [ME, 333],
      ['yuki', 333],
      ['ken', 334],
    ]);
  });

  test('cents: €17.99 / 6 adds back up exactly', () => {
    const share: SubscriptionShare = {
      members: ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id })),
      method: 'equal',
      payer: ME,
    };
    const r = splitAmount(17.99, 'EUR', share);
    expect(sumMinor(r)).toBe(1799);
    // 1799 / 6 = 299 r5 → five people get 300, one gets 299
    expect(r.ok && r.parts.map((p) => p.minor).sort()).toEqual([299, 300, 300, 300, 300, 300]);
    expect(r.ok && r.parts[0].minor).toBe(300); // payer first
  });

  test('is deterministic', () => {
    expect(splitAmount(10.01, 'USD', equal3)).toEqual(splitAmount(10.01, 'USD', equal3));
  });

  test('duplicate members and ME in the list are ignored', () => {
    const r = splitAmount(900, 'JPY', {
      members: [{ id: 'yuki' }, { id: 'yuki' }, { id: ME }],
      method: 'equal',
      payer: ME,
    });
    expect(amounts(r)).toEqual([
      [ME, 450],
      ['yuki', 450],
    ]);
  });

  test('no members: the user pays everything', () => {
    expect(amounts(splitAmount(12.5, 'GBP', { members: [], method: 'equal', payer: ME }))).toEqual([[ME, 12.5]]);
  });

  test('zero and negative bills split to zero', () => {
    expect(sumMinor(splitAmount(0, 'EUR', equal3))).toBe(0);
    expect(sumMinor(splitAmount(-3, 'EUR', equal3))).toBe(0);
  });

  test('a payer who is no longer a member falls back to the user', () => {
    const r = splitAmount(1000, 'JPY', { ...equal3, payer: 'deleted' });
    expect(r.ok && r.parts[0]).toEqual({ id: ME, minor: 334, amount: 334 });
  });
});

describe('splitAmount — fixed', () => {
  test('others pay their fixed amounts; the user covers the rest', () => {
    const r = splitAmount(1680, 'JPY', {
      members: [
        { id: 'yuki', value: 500 },
        { id: 'ken', value: 400 },
      ],
      method: 'fixed',
      payer: ME,
    });
    expect(amounts(r)).toEqual([
      [ME, 780],
      ['yuki', 500],
      ['ken', 400],
    ]);
  });

  test('fixed amounts are rounded to the currency', () => {
    const r = splitAmount(1000, 'JPY', { members: [{ id: 'yuki', value: 333.7 }], method: 'fixed', payer: ME });
    expect(amounts(r)).toEqual([
      [ME, 666],
      ['yuki', 334],
    ]);
  });

  test('more than the bill is rejected', () => {
    expect(
      splitAmount(10, 'EUR', { members: [{ id: 'yuki', value: 6 }, { id: 'ken', value: 5 }], method: 'fixed', payer: ME }),
    ).toEqual({ ok: false, reason: 'over' });
  });
});

describe('splitAmount — percent', () => {
  test('largest remainder keeps the total exact', () => {
    const r = splitAmount(100, 'JPY', {
      members: [
        { id: 'yuki', value: 33.33 },
        { id: 'ken', value: 33.33 },
      ],
      method: 'percent',
      payer: ME,
    });
    expect(sumMinor(r)).toBe(100);
    expect(amounts(r)).toEqual([
      [ME, 34],
      ['yuki', 33],
      ['ken', 33],
    ]);
  });

  test('cents with percentages', () => {
    const r = splitAmount(9.99, 'USD', { members: [{ id: 'yuki', value: 25 }], method: 'percent', payer: 'yuki' });
    // 999 * 25% = 249.75 → yuki 250 (largest fraction), me 749.25 → 749
    expect(amounts(r)).toEqual([
      [ME, 7.49],
      ['yuki', 2.5],
    ]);
  });

  test('more than 100% is rejected; exactly 100% leaves the user nothing', () => {
    expect(splitAmount(10, 'EUR', { members: [{ id: 'a', value: 60 }, { id: 'b', value: 41 }], method: 'percent', payer: ME }).ok).toBe(false);
    const r = splitAmount(10, 'EUR', { members: [{ id: 'a', value: 60 }, { id: 'b', value: 40 }], method: 'percent', payer: ME });
    expect(amounts(r)).toEqual([
      [ME, 0],
      ['a', 6],
      ['b', 4],
    ]);
  });
});

describe('myShareRatio', () => {
  test('1 when not shared', () => {
    expect(myShareRatio(makeSub(), 'JPY')).toBe(1);
  });
  test('the user’s part over the bill', () => {
    expect(myShareRatio(makeSub({ share: equal3 }), 'JPY')).toBeCloseTo(1 / 3);
  });
  test('1 when the split is invalid', () => {
    const share: SubscriptionShare = { members: [{ id: 'a', value: 5000 }], method: 'fixed', payer: ME };
    expect(myShareRatio(makeSub({ share }), 'JPY')).toBe(1);
  });
  test('uses the subscription’s own billing currency', () => {
    // 10.01 USD / 3: me (payer) 3.35 → ratio 335/1001
    expect(myShareRatio(makeSub({ defaultPrice: 10.01, currency: 'USD', share: equal3 }), 'JPY')).toBeCloseTo(335 / 1001);
  });
});

describe('settlementForMonth', () => {
  test('collects from each member', () => {
    const t = settlementForMonth([makeSub({ share: equal3 })], 2026, 11, 'JPY');
    expect(t.map((x) => [x.from, x.to, x.amount])).toEqual([
      ['ken', ME, 560],
      ['yuki', ME, 560],
    ]);
  });

  test('offsets both directions between the same two people', () => {
    const spotify = makeSub({ share: { members: [{ id: 'yuki' }], method: 'equal', payer: ME } }); // yuki owes me 840
    const netflix = makeSub({
      id: 'netflix-2',
      name: 'Netflix',
      defaultPrice: 1200,
      share: { members: [{ id: 'yuki' }], method: 'equal', payer: 'yuki' }, // I owe yuki 600
    });
    const t = settlementForMonth([spotify, netflix], 2026, 11, 'JPY');
    expect(t).toHaveLength(1);
    expect([t[0].from, t[0].to, t[0].amount]).toEqual(['yuki', ME, 240]);
    expect(t[0].items).toEqual([
      { subscriptionId: 'spotify-1', name: 'Spotify Family', amount: 840 },
      { subscriptionId: 'netflix-2', name: 'Netflix', amount: -600 },
    ]);
  });

  test('perfectly offsetting debts produce no transfer', () => {
    const a = makeSub({ share: { members: [{ id: 'yuki' }], method: 'equal', payer: ME }, defaultPrice: 1000 });
    const b = makeSub({ id: 'x-2', share: { members: [{ id: 'yuki' }], method: 'equal', payer: 'yuki' }, defaultPrice: 1000 });
    expect(settlementForMonth([a, b], 2026, 11, 'JPY')).toEqual([]);
  });

  test('never mixes currencies', () => {
    const jpy = makeSub({ share: { members: [{ id: 'yuki' }], method: 'equal', payer: ME } });
    const usd = makeSub({
      id: 'x-2',
      currency: 'USD',
      defaultPrice: 10,
      share: { members: [{ id: 'yuki' }], method: 'equal', payer: 'yuki' },
    });
    const t = settlementForMonth([jpy, usd], 2026, 11, 'JPY');
    expect(t.map((x) => [x.from, x.to, x.currency, x.amount]).sort()).toEqual(
      [
        ['yuki', ME, 'JPY', 840],
        [ME, 'yuki', 'USD', 5],
      ].sort(),
    );
  });

  test('debts between two other people are kept, after the user’s own', () => {
    const sub = makeSub({ share: { ...equal3, payer: 'yuki' } });
    const t = settlementForMonth([sub], 2026, 11, 'JPY');
    expect(t.map((x) => [x.from, x.to])).toEqual([
      [ME, 'yuki'],
      ['ken', 'yuki'],
    ]);
  });

  test('skips months with no charge: annual plans, before the start, after cancelling, in a trial', () => {
    const annual = makeSub({ billingCycle: 'annual', share: equal3 }); // billed in January
    expect(settlementForMonth([annual], 2026, 5, 'JPY')).toEqual([]);
    expect(settlementForMonth([annual], 2026, 0, 'JPY')).toHaveLength(2);
    expect(settlementForMonth([makeSub({ share: equal3 })], 2025, 11, 'JPY')).toEqual([]);
    const cancelled = makeSub({
      share: equal3,
      isCancelled: true,
      cancelEffectiveMonth: new Date(2026, 10, 1, 12).toISOString(),
    });
    expect(settlementForMonth([cancelled], 2026, 11, 'JPY')).toEqual([]);
    expect(settlementForMonth([cancelled], 2026, 9, 'JPY')).toHaveLength(2);
    const trial = makeSub({ share: equal3, trialEndsAt: new Date(2026, 11, 20).toISOString() });
    expect(settlementForMonth([trial], 2026, 11, 'JPY')).toEqual([]);
  });

  test('keys are stable per month and pair', () => {
    const [t] = settlementForMonth([makeSub({ share: { members: [{ id: 'yuki' }], method: 'equal', payer: ME } })], 2026, 11, 'JPY');
    expect(t.key).toBe('2026-12|yuki|me|JPY');
  });

  test('empty input', () => {
    expect(settlementForMonth([], 2026, 11, 'EUR')).toEqual([]);
  });
});

describe('collectionFor', () => {
  test('equal parts: collect X each from n people', () => {
    expect(collectionFor(makeSub({ share: equal3 }), 1680, 'JPY')).toEqual({
      kind: 'collect',
      from: ['yuki', 'ken'],
      count: 2,
      total: 1120,
      each: 560,
      currency: 'JPY',
    });
  });
  test('unequal parts: a total', () => {
    const c = collectionFor(makeSub({ share: equal3 }), 1780, 'JPY');
    // 1780 / 3 → me 594 (payer), yuki 593, ken 593: the others' parts are equal.
    expect(c).toEqual({ kind: 'collect', from: ['yuki', 'ken'], count: 2, total: 1186, each: 593, currency: 'JPY' });
    const fixed = collectionFor(
      makeSub({ share: { members: [{ id: 'a', value: 500 }, { id: 'b', value: 300 }], method: 'fixed', payer: ME } }),
      1680,
      'JPY',
    );
    expect(fixed).toEqual({ kind: 'collect', from: ['a', 'b'], count: 2, total: 800, each: null, currency: 'JPY' });
  });
  test('someone else pays: the user owes them', () => {
    expect(collectionFor(makeSub({ share: { ...equal3, payer: 'yuki' } }), 1680, 'JPY')).toEqual({
      kind: 'owe',
      to: 'yuki',
      amount: 560,
      currency: 'JPY',
    });
  });
  test('not shared', () => {
    expect(collectionFor(makeSub(), 1680, 'JPY')).toBeNull();
  });
});

describe('familySavingTip', () => {
  test('room left on a 6-person plan', () => {
    expect(familySavingTip(makeSub({ share: equal3 }), 6, 'JPY')).toEqual({ extra: 3, each: 280 });
  });
  test('unknown limit or a full plan: nothing', () => {
    expect(familySavingTip(makeSub({ share: equal3 }), undefined, 'JPY')).toBeNull();
    expect(familySavingTip(makeSub({ share: equal3 }), 3, 'JPY')).toBeNull();
  });
  test('cents are floored to a payable amount', () => {
    expect(familySavingTip(makeSub({ defaultPrice: 17.99, currency: 'EUR' }), 6, 'JPY')).toEqual({ extra: 5, each: 2.99 });
  });
});

describe('familyPlanSuggestion', () => {
  const plans = [
    { name: 'Individual', amount: 1080, months: 1 },
    { name: 'Duo', maxMembers: 2, amount: 1480, months: 1 },
    { name: 'Family', maxMembers: 6, amount: 1780, months: 1 },
  ];
  test('individual plan split three ways: the family plan, split evenly', () => {
    expect(familyPlanSuggestion({ name: 'Individual' }, plans, 3, 'JPY')).toEqual({
      name: 'Family',
      amount: 1780,
      months: 1,
      maxMembers: 6,
      each: 593,
    });
  });
  test('two people: the cheaper plan that fits (Duo)', () => {
    expect(familyPlanSuggestion({ name: 'Individual' }, plans, 2, 'JPY')?.name).toBe('Duo');
  });
  test('already on a plan that fits, alone, or nothing big enough: no suggestion', () => {
    expect(familyPlanSuggestion({ name: 'Family', maxMembers: 6 }, plans, 4, 'JPY')).toBeNull();
    expect(familyPlanSuggestion({ name: 'Individual' }, plans, 1, 'JPY')).toBeNull();
    expect(familyPlanSuggestion({ name: 'Individual' }, plans, 7, 'JPY')).toBeNull();
  });
  test('a family plan that is too small points to a bigger one', () => {
    expect(familyPlanSuggestion({ name: 'Duo', maxMembers: 2 }, plans, 3, 'JPY')?.name).toBe('Family');
  });
});
