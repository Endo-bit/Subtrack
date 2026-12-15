import { PresetService, ServicePlan, Subscription } from '@/types/subscription';
import { CURRENCIES, CurrencyCode } from '@/utils/currency';

/**
 * The catalogue's list prices, updatable without an app release.
 *
 * The prices shipped in data/servicePlans.ts are the baseline. A JSON price list hosted as a
 * static file (no server) can override them per plan and per market; the app fetches it on
 * launch and from the background task, keeps the last good copy on the device, and falls back to
 * the bundled prices offline or when the file is missing or malformed. Nothing about the user is
 * sent: it's a plain GET of a public file.
 *
 * Publishing a new list is editing one JSON file on GitHub — see docs/PRICE_LIST.md.
 */

/**
 * The published list: `price-list.json` on the `price-list` branch of the app's public GitHub
 * repository, served as a static file. Editing that file changes prices in every installed app
 * within about 12 hours, with no App Store release. Empty would disable the remote list.
 */
export const PRICE_LIST_URL: string = 'https://raw.githubusercontent.com/Endo-bit/Subtrack/price-list/price-list.json';

/** The date the prices bundled in data/servicePlans.ts were last checked. */
export const BUNDLED_PRICE_LIST_DATE = '2026-12-14';

export const PRICE_LIST_STORAGE_KEY = 'subslip-price-list-v1';

/** Re-fetch at most this often; the file changes about once a month. */
export const PRICE_LIST_STALE_MS = 12 * 60 * 60 * 1000;

/** Plan id (as built in data/servicePlans.ts, e.g. `netflix-standard`) → price per currency. */
export type PriceList = {
  schema: 1;
  /** `YYYY-MM-DD` the prices were verified. */
  updatedAt: string;
  plans: Record<string, Partial<Record<CurrencyCode, number>>>;
};

export type StoredPriceList = { list: PriceList; fetchedAt: string };

const KNOWN = new Set<string>(CURRENCIES.map((c) => c.code));
/** No subscription costs this much in any currency; a value past it is a typo, not a price. */
const MAX_PRICE = 10_000_000;

/**
 * Validates a price list from the network or storage. Malformed entries are dropped one by one
 * (an unknown currency, a negative or non-numeric price), so one bad line can't take the whole
 * list down — but a file that isn't a price list at all is rejected outright.
 */
export function parsePriceList(raw: unknown): PriceList | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.schema !== 1 || typeof r.updatedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.updatedAt)) return null;
  if (!r.plans || typeof r.plans !== 'object' || Array.isArray(r.plans)) return null;
  const plans: PriceList['plans'] = {};
  for (const [planId, entry] of Object.entries(r.plans as Record<string, unknown>)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const prices: Partial<Record<CurrencyCode, number>> = {};
    for (const [code, value] of Object.entries(entry as Record<string, unknown>)) {
      if (!KNOWN.has(code)) continue;
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > MAX_PRICE) continue;
      prices[code as CurrencyCode] = value;
    }
    if (Object.keys(prices).length > 0) plans[planId] = prices;
  }
  return { schema: 1, updatedAt: r.updatedAt, plans };
}

/**
 * The catalogue with a price list laid over it. A list older than the bundled prices is ignored
 * (an app update can carry newer prices than a stale cached file). Plans the list doesn't mention
 * keep their bundled prices; the list can't add or remove plans.
 */
export function applyPriceList(presets: PresetService[], list: PriceList | null): PresetService[] {
  if (!list || list.updatedAt < BUNDLED_PRICE_LIST_DATE) return presets;
  return presets.map((service) => {
    let changed = false;
    const plans = service.plans.map((plan): ServicePlan => {
      const entry = list.plans[plan.id];
      if (!entry) return plan;
      changed = true;
      const { EUR, ...local } = entry;
      return { ...plan, price: EUR ?? plan.price, prices: { ...plan.prices, ...local } };
    });
    return changed ? { ...service, plans } : service;
  });
}

/** The bundled catalogue as a price list — what docs/PRICE_LIST.md publishes and diffs against. */
export function priceListFromPresets(presets: PresetService[], updatedAt: string = BUNDLED_PRICE_LIST_DATE): PriceList {
  const plans: PriceList['plans'] = {};
  for (const s of presets) {
    for (const p of s.plans) plans[p.id] = { EUR: p.price, ...p.prices };
  }
  return { schema: 1, updatedAt, plans };
}

/**
 * The plan's published price in exactly this currency, or null when that market's price isn't
 * known. Never converted: a price derived from an exchange rate isn't a list price.
 */
export function listPriceIn(plan: ServicePlan, currency: CurrencyCode): number | null {
  if (currency === 'EUR') return plan.price;
  const v = plan.prices?.[currency];
  return typeof v === 'number' ? v : null;
}

/** The catalogue plan a subscription is on, matched by service id and plan name. */
export function findPresetPlan(
  sub: Subscription,
  presets: PresetService[],
): { preset: PresetService; plan: ServicePlan } | null {
  const preset = presets.find((p) => p.id === sub.id.replace(/-\d+$/, ''));
  const plan = preset?.plans.find((p) => p.name === sub.planName);
  return preset && plan ? { preset, plan } : null;
}

/** Fetches and validates the hosted list. Null on any failure — callers keep what they had. */
export async function fetchPriceList(url: string = PRICE_LIST_URL): Promise<PriceList | null> {
  if (!url) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    // A plain GET with simple headers only (no CORS preflight on web). GitHub caches the file
    // for 5 minutes, which is nothing next to the 12-hour refresh.
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    return parsePriceList(await res.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export function priceListIsStale(stored: StoredPriceList | null, now: number = Date.now()): boolean {
  if (!stored) return true;
  const t = new Date(stored.fetchedAt).getTime();
  return !Number.isFinite(t) || now - t > PRICE_LIST_STALE_MS;
}
