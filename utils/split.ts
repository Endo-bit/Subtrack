import {
  ME,
  ParticipantId,
  Person,
  ShareParticipant,
  Subscription,
  SubscriptionShare,
} from '@/types/subscription';
import { CurrencyCode, currencyDecimals } from '@/utils/currency';
import { chargeAmountInMonth } from '@/utils/subscription';

/**
 * Split costs ("割り勘"): who owes what on a shared subscription, and who owes whom at the end of
 * the month. Everything is done in the currency's minor units (cents, or whole yen/won) so every
 * share is an amount that can actually be paid, the parts always add back up to the bill exactly,
 * and the odd cent left over by a division always lands on the same person.
 */

const scale = (code: CurrencyCode) => 10 ** currencyDecimals(code);

/** Amount → whole minor units (¥1680 → 1680, €17.99 → 1799). Negative and non-finite → 0. */
export function toMinor(amount: number, code: CurrencyCode): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount * scale(code));
}

export function fromMinor(minor: number, code: CurrencyCode): number {
  return minor / scale(code);
}

export type SplitPart = { id: ParticipantId; minor: number; amount: number };

export type SplitResult =
  | { ok: true; parts: SplitPart[] }
  /** Fixed amounts or percentages for the others add up to more than the whole bill. */
  | { ok: false; reason: 'over' };

/** The members with duplicates, `ME` and blank ids removed — the user is always a participant. */
export function cleanMembers(members: readonly ShareParticipant[]): ShareParticipant[] {
  const seen = new Set<string>();
  return members.filter((m) => {
    if (!m.id || m.id === ME || seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });
}

/** `ME` or a member; anything else (a person deleted since) falls back to the user. */
export function effectivePayer(share: SubscriptionShare): ParticipantId {
  return share.payer !== ME && cleanMembers(share.members).some((m) => m.id === share.payer) ? share.payer : ME;
}

/**
 * The order leftover minor units are handed out in: the payer first (they're the one already out
 * of pocket, so the extra cent stays with them and nobody else is asked for more than an even
 * part), then everyone else in the order they were added. Deterministic, so the same bill always
 * splits the same way on every screen, notification and shared message.
 */
function remainderOrder(ids: ParticipantId[], payer: ParticipantId): ParticipantId[] {
  return [payer, ...ids.filter((id) => id !== payer)];
}

/** Splits one bill of `total` (in `currency`) among the user and the share's members. */
export function splitAmount(total: number, currency: CurrencyCode, share: SubscriptionShare): SplitResult {
  const members = cleanMembers(share.members);
  const ids: ParticipantId[] = [ME, ...members.map((m) => m.id)];
  const totalMinor = toMinor(total, currency);
  const payer = effectivePayer(share);
  const minor = new Map<ParticipantId, number>(ids.map((id) => [id, 0]));

  const finish = (): SplitResult => ({
    ok: true,
    parts: ids.map((id) => ({ id, minor: minor.get(id)!, amount: fromMinor(minor.get(id)!, currency) })),
  });

  if (members.length === 0) {
    minor.set(ME, totalMinor);
    return finish();
  }

  if (share.method === 'fixed') {
    let others = 0;
    for (const m of members) {
      const v = toMinor(m.value ?? 0, currency);
      minor.set(m.id, v);
      others += v;
    }
    if (others > totalMinor) return { ok: false, reason: 'over' };
    minor.set(ME, totalMinor - others);
    return finish();
  }

  if (share.method === 'percent') {
    const pct = new Map<ParticipantId, number>();
    let othersPct = 0;
    for (const m of members) {
      const v = Number.isFinite(m.value) ? Math.min(100, Math.max(0, m.value as number)) : 0;
      pct.set(m.id, v);
      othersPct += v;
    }
    // Typed percentages like 33.33 + 33.33 + 33.34 must not trip over float noise.
    if (othersPct > 100 + 1e-9) return { ok: false, reason: 'over' };
    pct.set(ME, Math.max(0, 100 - othersPct));
    // Largest-remainder: everyone gets the floor of their exact part, then the leftover units go
    // to the biggest fractions, ties broken by the payer-first order.
    const exact = ids.map((id) => ({ id, exact: (totalMinor * pct.get(id)!) / 100 }));
    let given = 0;
    for (const e of exact) {
      const f = Math.floor(e.exact + 1e-9);
      minor.set(e.id, f);
      given += f;
    }
    const order = remainderOrder(ids, payer);
    const byFraction = [...exact].sort((a, b) => {
      const fa = a.exact - Math.floor(a.exact + 1e-9);
      const fb = b.exact - Math.floor(b.exact + 1e-9);
      if (Math.abs(fb - fa) > 1e-9) return fb - fa;
      return order.indexOf(a.id) - order.indexOf(b.id);
    });
    for (let left = totalMinor - given, i = 0; left > 0; left--, i++) {
      const id = byFraction[i % byFraction.length].id;
      minor.set(id, minor.get(id)! + 1);
    }
    return finish();
  }

  // equal
  const base = Math.floor(totalMinor / ids.length);
  for (const id of ids) minor.set(id, base);
  const order = remainderOrder(ids, payer);
  for (let left = totalMinor - base * ids.length, i = 0; left > 0; left--, i++) {
    minor.set(order[i], minor.get(order[i])! + 1);
  }
  return finish();
}

/** True when the subscription is shared with at least one other person. */
export function isShared(sub: Subscription): boolean {
  return !!sub.share && cleanMembers(sub.share.members).length > 0;
}

/** The currency a subscription is billed in. */
export const billingCurrency = (sub: Subscription, displayCurrency: CurrencyCode): CurrencyCode =>
  sub.currency ?? displayCurrency;

/**
 * The user's part of this subscription's bill as a fraction of the whole (1 when not shared, or
 * when the split is invalid and so can't be trusted to shrink anything). Used to turn monthly,
 * yearly and daily figures into "my share" figures.
 */
export function myShareRatio(sub: Subscription, displayCurrency: CurrencyCode): number {
  if (!isShared(sub) || sub.defaultPrice <= 0) return 1;
  const currency = billingCurrency(sub, displayCurrency);
  const result = splitAmount(sub.defaultPrice, currency, sub.share!);
  const total = toMinor(sub.defaultPrice, currency);
  if (!result.ok || total === 0) return 1;
  return result.parts.find((p) => p.id === ME)!.minor / total;
}

/* ── Month settlement ────────────────────────────────────────────────────── */

export type SettlementItem = {
  subscriptionId: string;
  name: string;
  /** Positive: `from` owes `to` this much for it. Negative: it offsets the other way. */
  amount: number;
};

export type Transfer = {
  from: ParticipantId;
  to: ParticipantId;
  currency: CurrencyCode;
  amount: number;
  minor: number;
  items: SettlementItem[];
  /** Stable for (month, pair, currency): what "settled" is recorded against. */
  key: string;
};

export const monthKey = (year: number, month: number) => `${year}-${String(month + 1).padStart(2, '0')}`;

/**
 * Who owes whom for a month, netted per pair of people and per currency. If Yuki owes the user
 * ¥560 for Spotify and the user owes Yuki ¥300 for Netflix, the result is one transfer, Yuki → me
 * ¥260. Currencies are never mixed: converting a debt through an exchange rate would produce an
 * amount neither side actually paid.
 */
export function settlementForMonth(
  subs: Subscription[],
  year: number,
  month: number,
  displayCurrency: CurrencyCode,
): Transfer[] {
  type Pair = { a: ParticipantId; b: ParticipantId; currency: CurrencyCode; net: number; items: SettlementItem[] };
  const pairs = new Map<string, Pair>();
  for (const sub of subs) {
    if (!isShared(sub)) continue;
    const charge = chargeAmountInMonth(sub, year, month);
    if (charge <= 0) continue;
    const currency = billingCurrency(sub, displayCurrency);
    const result = splitAmount(charge, currency, sub.share!);
    if (!result.ok) continue;
    const payer = effectivePayer(sub.share!);
    for (const part of result.parts) {
      if (part.id === payer || part.minor <= 0) continue;
      // Canonical pair order so both directions land in the same bucket.
      const [a, b] = [part.id, payer].sort();
      const k = `${a}|${b}|${currency}`;
      const pair = pairs.get(k) ?? { a, b, currency, net: 0, items: [] };
      // net > 0 means a owes b.
      const sign = part.id === a ? 1 : -1;
      pair.net += sign * part.minor;
      pair.items.push({ subscriptionId: sub.id, name: sub.name, amount: sign * part.amount });
      pairs.set(k, pair);
    }
  }
  const mk = monthKey(year, month);
  const out: Transfer[] = [];
  for (const p of pairs.values()) {
    if (p.net === 0) continue;
    const forward = p.net > 0;
    const from = forward ? p.a : p.b;
    const to = forward ? p.b : p.a;
    const minor = Math.abs(p.net);
    out.push({
      from,
      to,
      currency: p.currency,
      minor,
      amount: fromMinor(minor, p.currency),
      items: p.items.map((i) => ({ ...i, amount: forward ? i.amount : -i.amount })),
      key: `${mk}|${from}|${to}|${p.currency}`,
    });
  }
  const involvesMe = (t: Transfer) => (t.from === ME || t.to === ME ? 0 : 1);
  return out.sort(
    (x, y) => involvesMe(x) - involvesMe(y) || y.minor - x.minor || x.key.localeCompare(y.key),
  );
}

/* ── Billing-day collection line ────────────────────────────────────────── */

export type Collection =
  /** The user pays the vendor and collects from the others. `each` is set when every part is equal. */
  | { kind: 'collect'; from: ParticipantId[]; count: number; total: number; each: number | null; currency: CurrencyCode }
  /** Someone else pays the vendor; the user owes them their part. */
  | { kind: 'owe'; to: ParticipantId; amount: number; currency: CurrencyCode };

/** What to collect or pay on the day a shared subscription's bill of `charge` goes out. */
export function collectionFor(sub: Subscription, charge: number, displayCurrency: CurrencyCode): Collection | null {
  if (!isShared(sub) || charge <= 0) return null;
  const currency = billingCurrency(sub, displayCurrency);
  const result = splitAmount(charge, currency, sub.share!);
  if (!result.ok) return null;
  const payer = effectivePayer(sub.share!);
  if (payer === ME) {
    const others = result.parts.filter((p) => p.id !== ME && p.minor > 0);
    if (others.length === 0) return null;
    const totalMinor = others.reduce((s, p) => s + p.minor, 0);
    const allEqual = others.every((p) => p.minor === others[0].minor);
    return {
      kind: 'collect',
      from: others.map((p) => p.id),
      count: others.length,
      total: fromMinor(totalMinor, currency),
      each: allEqual ? others[0].amount : null,
      currency,
    };
  }
  const mine = result.parts.find((p) => p.id === ME)!;
  if (mine.minor <= 0) return null;
  return { kind: 'owe', to: payer, amount: mine.amount, currency };
}

/* ── Family-plan savings tip ─────────────────────────────────────────────── */

/**
 * "Add 3 more → ¥280 each": what an even split would come to with the plan full. Only when the
 * plan's member limit is known and there's room left; `each` is the smallest even part.
 */
export function familySavingTip(
  sub: Subscription,
  maxMembers: number | undefined,
  displayCurrency: CurrencyCode,
): { extra: number; each: number } | null {
  if (!maxMembers || maxMembers < 2 || sub.defaultPrice <= 0) return null;
  const now = 1 + (sub.share ? cleanMembers(sub.share.members).length : 0);
  if (now >= maxMembers) return null;
  const currency = billingCurrency(sub, displayCurrency);
  const each = Math.floor(toMinor(sub.defaultPrice, currency) / maxMembers);
  return { extra: maxMembers - now, each: fromMinor(each, currency) };
}

/**
 * A plan of the same service that fits everyone on this split — "Spotify Family covers 6, ¥430
 * each" — when the current plan doesn't (an individual plan, or a family plan that's too small).
 * `options` are the service's plans priced in the subscription's currency. Picks the plan with
 * the lowest monthly cost that has room; `each` is that plan's price split evenly (floored).
 */
export function familyPlanSuggestion(
  current: { name?: string; maxMembers?: number } | undefined,
  options: { name: string; maxMembers?: number; amount: number; months: number }[],
  people: number,
  currency: CurrencyCode,
): { name: string; amount: number; months: number; maxMembers: number; each: number } | null {
  if (people < 2) return null;
  if (current?.maxMembers && current.maxMembers >= people) return null;
  const fits = options
    .filter((o) => o.name !== current?.name && o.maxMembers !== undefined && o.maxMembers >= people && o.amount > 0)
    .sort((a, b) => a.amount / a.months - b.amount / b.months);
  const best = fits[0];
  if (!best) return null;
  const each = fromMinor(Math.floor(toMinor(best.amount, currency) / people), currency);
  return { name: best.name, amount: best.amount, months: best.months, maxMembers: best.maxMembers!, each };
}

/* ── Names ───────────────────────────────────────────────────────────────── */

export function personName(id: ParticipantId, people: readonly Person[], youLabel: string): string {
  if (id === ME) return youLabel;
  return people.find((p) => p.id === id)?.name ?? '?';
}

/** People still referenced by some subscription's share (so deleting them would break a split). */
export function peopleInUse(subs: Subscription[]): Set<string> {
  const used = new Set<string>();
  for (const s of subs) {
    if (!s.share) continue;
    for (const m of s.share.members) used.add(m.id);
    if (s.share.payer !== ME) used.add(s.share.payer);
  }
  return used;
}
