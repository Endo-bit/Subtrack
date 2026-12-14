import { CurrencyCode } from '@/utils/currency';

/** Every language the app ships in. Right-to-left scripts aren't supported by the layout yet. */
export const LANGUAGES = [
  'en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'sv', 'da', 'nb',
  'fi', 'pl', 'cs', 'tr', 'ru', 'uk', 'ja', 'ko', 'zh-Hans', 'zh-Hant',
] as const;
export type Language = (typeof LANGUAGES)[number];
export type BillingCycle = 'monthly' | 'quarterly' | 'annual';
export type Category = 'streaming' | 'music' | 'productivity' | 'gaming' | 'health' | 'news' | 'other';
export type VatMode = 'de' | 'fr' | 'none';

/**
 * Published list prices in other markets, keyed by currency. A subscription costs what the vendor
 * charges in that country, which is rarely the euro price run through an exchange rate — Netflix
 * Standard is EUR 13.99, USD 19.99 and JPY 1590, and no FX rate reconciles those. Where a market
 * is missing here the euro price is converted instead, which is an approximation.
 */
export type LocalPrices = Partial<Record<CurrencyCode, number>>;

export type ServicePlan = {
  id: string;
  name: string;
  /** The euro list price. Other markets live in `prices`. */
  price: number;
  currency?: string;
  billingCycle?: BillingCycle;
  prices?: LocalPrices;
  /**
   * How many people the plan covers in total, the subscriber included (Spotify Family = 6).
   * Only set where the vendor publishes it; split-cost savings tips are shown only then.
   */
  maxMembers?: number;
};

export type PresetService = {
  id: string;
  name: string;
  initials: string;
  color: string;
  logo?: string;
  defaultPrice: number;
  category: Category;
  billingCycle: BillingCycle;
  plans: ServicePlan[];
  cancelUrl?: string;
  /** Local prices for the headline figure shown while browsing. */
  prices?: LocalPrices;
};

export type Subscription = PresetService & {
  /** Next charge date (derived from startedAt + cycle, kept for calendar/reminders). */
  nextBillingDate: string;
  /** Contract start date (ISO). Spending history starts here. */
  startedAt: string;
  note?: string;
  isCancelled?: boolean;
  /**
   * ISO date (1st of month) — the first billing month with no charge once cancelled.
   * Set at cancel time based on whether that month's bill had already gone out.
   * Legacy cancellations from before this field existed have isCancelled without it,
   * which chargesInMonth() treats as "cancelled from the start" (excluded everywhere).
   */
  cancelEffectiveMonth?: string;
  planName?: string;
  /** ISO date when price/plan last changed. */
  planChangedAt?: string;
  customPrice?: boolean;
  /** ISO date the free trial ends. While in the future, billing is treated as €0. */
  trialEndsAt?: string;
  /** Currency this subscription is actually billed in (Pro only). Defaults to the app's display currency when unset. */
  currency?: CurrencyCode;
  /**
   * ISO timestamp of when the user answered the post-trial "did you cancel or continue?"
   * prompt. While a trial has ended and this is unset, the prompt is still pending — that's
   * what stops it reappearing forever once answered.
   */
  trialFollowUpAnsweredAt?: string;
  /** Split costs: who shares this subscription and how. Unset = not shared. */
  share?: SubscriptionShare;
  /** Optional label for how this subscription is paid, for the month's per-method breakdown. */
  paymentMethod?: PaymentMethod;
  /**
   * The published list price this subscription was added at, in the currency of the market it
   * came from. Price-hike detection compares the current list price in that same currency
   * against this, so an exchange-rate move or a display-currency switch is never read as a hike.
   * Unset for custom prices and for subscriptions added before this field existed.
   */
  listPrice?: { currency: CurrencyCode; amount: number };
  /**
   * Set when `defaultPrice` was produced by converting through an exchange rate (switching the
   * display currency). Such a price is not a list price, so it never takes part in hike detection.
   */
  priceFromFx?: boolean;
};

/* ── Split costs ─────────────────────────────────────────────────────────── */

/** Someone the user shares subscriptions with. Name only; stored on the device, no account. */
export type Person = { id: string; name: string };

/** The user themself, as a participant or payer of a shared subscription. */
export const ME = 'me' as const;
export type ParticipantId = typeof ME | string;

export type SplitMethod = 'equal' | 'fixed' | 'percent';

export type ShareParticipant = {
  /** `ME` or a `Person.id`. */
  id: ParticipantId;
  /**
   * `fixed`: amount in the subscription's billing currency. `percent`: 0–100.
   * Ignored for `equal`, and for `ME`, whose part is always what the others leave.
   */
  value?: number;
};

export type SubscriptionShare = {
  /** The other people on the plan (never `ME`; the user is always a participant). */
  members: ShareParticipant[];
  method: SplitMethod;
  /** Who the vendor charges: `ME` or a member's `Person.id`. */
  payer: ParticipantId;
};

/* ── Payment methods ─────────────────────────────────────────────────────── */

export type PaymentMethodType = 'card' | 'bank' | 'wallet' | 'other';
export type PaymentMethod = { label: string; type: PaymentMethodType };

/* ── Payday ──────────────────────────────────────────────────────────────── */

/** Saturday/Sunday paydays move to the business day before or after, or stay put. */
export type WeekendShift = 'none' | 'before' | 'after';

export type PaydaySchedule =
  /** Day N of each month; past the month's end it falls on the last day (31 → Feb 28/29). */
  | { kind: 'monthlyDay'; day: number; weekend: WeekendShift }
  | { kind: 'lastDay' }
  | { kind: 'lastBusinessDay' }
  /** Two days each month, e.g. 1 and 15 (or 15 and 31 = last day). */
  | { kind: 'twiceMonthly'; days: [number, number]; weekend: WeekendShift }
  /** Every 14 days counted from a known payday, `YYYY-MM-DD` in local time. */
  | { kind: 'biweekly'; anchor: string }
  /** Every week on this weekday, 0 = Sunday … 6 = Saturday. */
  | { kind: 'weekly'; weekday: number };

/** Home and the receipt can show what is billed, or only the user's own share of it. */
export type AmountView = 'billed' | 'mine';

export type SortMode = 'date' | 'cost' | 'alpha';
export type AddListMode = 'alpha' | 'category';
