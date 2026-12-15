import { strings } from '@/i18n/strings';
import { PLAN_MEMBER_LIMITS } from '@/data/servicePlans';
import { PRESET_SERVICES } from '@/data/services';
import { APP_STORE_URL, settlementMessage, signedMoney } from '@/utils/settlementMessage';
import type { Transfer } from '@/utils/split';

const t = strings.en;
const people = [
  { id: 'p1', name: 'Aki' },
  { id: 'p2', name: 'Ben' },
];

const tr = (over: Partial<Transfer>): Transfer => ({
  from: 'p1',
  to: 'me',
  currency: 'JPY',
  amount: 600,
  minor: 600,
  items: [{ subscriptionId: 's1', name: 'Netflix', amount: 600 }],
  key: '2026-12|p1|me|JPY',
  ...over,
});

describe('settlementMessage', () => {
  test('lists open transfers with their items, then the footer and store link', () => {
    const msg = settlementMessage([tr({})], [], 'December 2026', people, t);
    const lines = msg.split('\n');
    expect(lines[0]).toBe('Split costs · December 2026');
    expect(msg).toContain('From Aki to You: ¥600');
    // Each line says whose share it is and who paid the bill, so it reads without the app.
    expect(msg).toContain('  Netflix ¥600 (For Aki · You paid the bill)');
    expect(msg).toContain(t.settlementExplain);
    expect(lines[lines.length - 1]).toBe(APP_STORE_URL);
    expect(lines[lines.length - 2]).toBe('— Split with Subslip');
  });

  test('settled transfers are left out; all settled says so', () => {
    const x = tr({});
    expect(settlementMessage([x], [x.key], 'Dec', people, t)).toContain(t.settlementNothing);
    const y = tr({ from: 'p2', key: '2026-12|p2|me|JPY' });
    const msg = settlementMessage([x, y], [x.key], 'Dec', people, t);
    expect(msg).not.toContain('Aki');
    expect(msg).toContain('From Ben to You');
  });

  test('offset items show with a real minus and keep currency decimals', () => {
    const x = tr({
      currency: 'USD',
      amount: 4.5,
      minor: 450,
      items: [
        { subscriptionId: 'a', name: 'Spotify', amount: 7.5 },
        { subscriptionId: 'b', name: 'iCloud', amount: -3 },
      ],
    });
    const msg = settlementMessage([x], [], 'Dec', people, t);
    expect(msg).toContain('From Aki to You: $4.50');
    expect(msg).toContain('Spotify +$7.50 (For Aki · You paid the bill)');
    // The other way round: Aki paid iCloud, so the user's share of it is subtracted.
    expect(msg).toContain('iCloud −$3.00 (For You · Aki paid the bill)');
    expect(signedMoney(-600, 'JPY')).toBe('−¥600');
  });

  test('a removed person still renders without crashing', () => {
    const msg = settlementMessage([tr({ from: 'gone' })], [], 'Dec', people, t);
    expect(msg.split('\n')[2]).toMatch(/ to You: ¥600$/);
  });
});

describe('PLAN_MEMBER_LIMITS', () => {
  test('every key is a real preset plan id, so the family tip can actually show', () => {
    const ids = new Set(PRESET_SERVICES.flatMap((s) => s.plans.map((p) => p.id)));
    const unknown = Object.keys(PLAN_MEMBER_LIMITS).filter((k) => !ids.has(k));
    expect(unknown).toEqual([]);
  });

  test('limits are whole numbers of at least 2', () => {
    for (const v of Object.values(PLAN_MEMBER_LIMITS)) {
      expect(Number.isInteger(v) && v >= 2).toBe(true);
    }
  });
});
