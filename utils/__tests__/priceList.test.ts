import { PRESET_SERVICES } from '../../data/services';
import { PresetService } from '../../types/subscription';
import { detectPriceHikes } from '../insights';
import {
  applyPriceList,
  BUNDLED_PRICE_LIST_DATE,
  fetchPriceList,
  findPresetPlan,
  listPriceIn,
  parsePriceList,
  priceListFromPresets,
  priceListIsStale,
} from '../priceList';

const netflix: PresetService = {
  id: 'netflix',
  name: 'Netflix',
  initials: 'N',
  color: '#E50914',
  defaultPrice: 17.99,
  category: 'streaming',
  billingCycle: 'monthly',
  plans: [
    { id: 'netflix-standard', name: 'Standard', price: 13.99, prices: { USD: 17.99, JPY: 1590 } },
    { id: 'netflix-premium', name: 'Premium', price: 17.99 },
  ],
};

describe('parsePriceList', () => {
  test('accepts a valid list', () => {
    const list = parsePriceList({ schema: 1, updatedAt: '2027-01-14', plans: { 'netflix-standard': { JPY: 1890, EUR: 14.99 } } });
    expect(list).toEqual({ schema: 1, updatedAt: '2027-01-14', plans: { 'netflix-standard': { JPY: 1890, EUR: 14.99 } } });
  });

  test('rejects anything that is not a price list', () => {
    for (const bad of [null, 'x', 42, [], {}, { schema: 2, updatedAt: '2027-01-01', plans: {} }, { schema: 1, updatedAt: 'Jan 1', plans: {} }, { schema: 1, updatedAt: '2027-01-01', plans: [] }]) {
      expect(parsePriceList(bad)).toBeNull();
    }
  });

  test('drops bad entries one by one', () => {
    const list = parsePriceList({
      schema: 1,
      updatedAt: '2027-01-14',
      plans: {
        a: { JPY: 1000, XXX: 5, USD: -1, EUR: 'ten', GBP: Number.NaN, KRW: 99_999_999 },
        b: 'nope',
        c: { CHF: 0 },
        d: {},
      },
    });
    expect(list?.plans).toEqual({ a: { JPY: 1000 }, c: { CHF: 0 } });
  });
});

describe('applyPriceList', () => {
  test('overrides only the listed plans and markets', () => {
    const [s] = applyPriceList([netflix], { schema: 1, updatedAt: '2027-01-14', plans: { 'netflix-standard': { JPY: 1890, EUR: 14.99 } } });
    expect(s.plans[0]).toMatchObject({ price: 14.99, prices: { USD: 17.99, JPY: 1890 } });
    expect(s.plans[1]).toBe(netflix.plans[1]);
  });

  test('a list older than the bundled prices is ignored', () => {
    const out = applyPriceList([netflix], { schema: 1, updatedAt: '2020-01-01', plans: { 'netflix-standard': { JPY: 1 } } });
    expect(out[0]).toBe(netflix);
  });

  test('null list → bundled catalogue unchanged', () => {
    expect(applyPriceList([netflix], null)[0]).toBe(netflix);
  });

  test('the bundled catalogue round-trips through its own price list unchanged', () => {
    const list = parsePriceList(JSON.parse(JSON.stringify(priceListFromPresets(PRESET_SERVICES))))!;
    expect(list.updatedAt).toBe(BUNDLED_PRICE_LIST_DATE);
    const applied = applyPriceList(PRESET_SERVICES, list);
    applied.forEach((s, i) => {
      s.plans.forEach((p, j) => {
        expect(p.price).toBe(PRESET_SERVICES[i].plans[j].price);
        expect(p.prices ?? {}).toEqual(PRESET_SERVICES[i].plans[j].prices ?? {});
      });
    });
  });

  test('every catalogue plan id is unique, so a list entry can only mean one plan', () => {
    const ids = PRESET_SERVICES.flatMap((s) => s.plans.map((p) => p.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('end to end: a published price change reaches hike detection', () => {
  const sub = {
    ...netflix,
    id: 'netflix-1700000000000',
    planName: 'Standard',
    defaultPrice: 1590,
    listPrice: { currency: 'JPY' as const, amount: 1590 },
    startedAt: '2026-01-01T12:00:00.000Z',
    nextBillingDate: '2027-01-01T12:00:00.000Z',
  };

  test('JPY user, JPY price raised → one hike', () => {
    const presets = applyPriceList([netflix], { schema: 1, updatedAt: '2027-01-14', plans: { 'netflix-standard': { JPY: 1890 } } });
    expect(detectPriceHikes([sub], presets, 'JPY').map((h) => [h.trackedPrice, h.currentPrice, h.pct])).toEqual([[1590, 1890, 19]]);
  });

  test('only the USD price raised → no hike for a JPY subscription', () => {
    const presets = applyPriceList([netflix], { schema: 1, updatedAt: '2027-01-14', plans: { 'netflix-standard': { USD: 19.99 } } });
    expect(detectPriceHikes([sub], presets, 'JPY')).toEqual([]);
  });
});

describe('helpers', () => {
  test('listPriceIn never converts', () => {
    expect(listPriceIn(netflix.plans[0], 'EUR')).toBe(13.99);
    expect(listPriceIn(netflix.plans[0], 'JPY')).toBe(1590);
    expect(listPriceIn(netflix.plans[0], 'GBP')).toBeNull();
  });

  test('findPresetPlan by service id and plan name', () => {
    const sub = { ...netflix, id: 'netflix-123', planName: 'Premium', startedAt: '', nextBillingDate: '' };
    expect(findPresetPlan(sub, [netflix])?.plan.id).toBe('netflix-premium');
    expect(findPresetPlan({ ...sub, planName: 'Gone' }, [netflix])).toBeNull();
    expect(findPresetPlan({ ...sub, id: 'manual-1' }, [netflix])).toBeNull();
  });

  test('staleness', () => {
    const now = Date.parse('2027-01-14T12:00:00Z');
    const list = { schema: 1 as const, updatedAt: '2027-01-14', plans: {} };
    expect(priceListIsStale(null, now)).toBe(true);
    expect(priceListIsStale({ list, fetchedAt: '2027-01-14T06:00:00Z' }, now)).toBe(false);
    expect(priceListIsStale({ list, fetchedAt: '2027-01-13T06:00:00Z' }, now)).toBe(true);
    expect(priceListIsStale({ list, fetchedAt: 'garbage' }, now)).toBe(true);
  });
});

describe('fetchPriceList', () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
  });

  test('returns the validated list', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ schema: 1, updatedAt: '2027-01-14', plans: { a: { JPY: 1 } } }) }) as never;
    expect(await fetchPriceList('https://example.test/p.json')).toEqual({ schema: 1, updatedAt: '2027-01-14', plans: { a: { JPY: 1 } } });
  });

  test('404, network error and garbage all fall back to null', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({}) }) as never;
    expect(await fetchPriceList('https://example.test/p.json')).toBeNull();
    global.fetch = jest.fn().mockRejectedValue(new Error('offline')) as never;
    expect(await fetchPriceList('https://example.test/p.json')).toBeNull();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => '<html>' }) as never;
    expect(await fetchPriceList('https://example.test/p.json')).toBeNull();
  });
});
