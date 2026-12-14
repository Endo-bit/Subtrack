import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  fetchPriceList,
  PRICE_LIST_URL,
  parsePriceList,
  PRICE_LIST_STORAGE_KEY,
  priceListIsStale,
  StoredPriceList,
} from '@/utils/priceList';

/**
 * Device-side storage for the hosted price list and for which price hikes have already been
 * announced by a notification. Both live under their own keys rather than in the app state, so
 * the background task can update them without racing the app's own saves of that state.
 */

export async function loadStoredPriceList(): Promise<StoredPriceList | null> {
  try {
    const raw = await AsyncStorage.getItem(PRICE_LIST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { list?: unknown; fetchedAt?: unknown };
    const list = parsePriceList(parsed.list);
    if (!list || typeof parsed.fetchedAt !== 'string') return null;
    return { list, fetchedAt: parsed.fetchedAt };
  } catch {
    return null;
  }
}

/**
 * Returns the freshest usable list: a new download when the stored one is stale and the network
 * cooperates, otherwise what's stored (possibly null — then the bundled prices apply).
 */
export async function refreshPriceList(force = false): Promise<StoredPriceList | null> {
  // No hosted list configured: bundled prices only, nothing stored or fetched.
  if (!PRICE_LIST_URL) return null;
  const stored = await loadStoredPriceList();
  if (!force && !priceListIsStale(stored)) return stored;
  const list = await fetchPriceList();
  if (!list) return stored;
  const next: StoredPriceList = { list, fetchedAt: new Date().toISOString() };
  try {
    await AsyncStorage.setItem(PRICE_LIST_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* keep using it for this session anyway */
  }
  return next;
}

/* ── Announced hikes ─────────────────────────────────────────────────────── */

const ANNOUNCED_KEY = 'subslip-hikes-announced-v1';

/**
 * Null until the first run on this version: hikes that were already on the dashboard card before
 * notifications existed are recorded silently then, so updating the app doesn't set off a burst
 * of notifications about old news.
 */
export async function loadAnnouncedHikes(): Promise<Set<string> | null> {
  try {
    const raw = await AsyncStorage.getItem(ANNOUNCED_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed.filter((k): k is string => typeof k === 'string') : []);
  } catch {
    return new Set();
  }
}

export async function saveAnnouncedHikes(keys: Set<string>): Promise<void> {
  try {
    // Keep it bounded; a key only matters while that exact price is current.
    await AsyncStorage.setItem(ANNOUNCED_KEY, JSON.stringify(Array.from(keys).slice(-500)));
  } catch {
    /* worst case a hike is announced again */
  }
}
