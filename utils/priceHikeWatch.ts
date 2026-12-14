import { PRESET_SERVICES } from '@/data/services';
import { Strings } from '@/i18n/strings';
import { PresetService, Subscription } from '@/types/subscription';
import { CurrencyCode } from '@/utils/currency';
import { detectPriceHikes, hikesToAnnounce, PriceHike } from '@/utils/insights';
import { announcePriceHikes } from '@/utils/notifications';
import { applyPriceList, PriceList } from '@/utils/priceList';
import { loadAnnouncedHikes, saveAnnouncedHikes } from '@/utils/priceListStore';

/** The catalogue as it stands with the latest price list applied. */
export function currentCatalog(list: PriceList | null): PresetService[] {
  return applyPriceList(PRESET_SERVICES, list);
}

/**
 * Notifies about hikes that haven't been announced yet, once each. Shared by the app (after a
 * launch-time fetch) and the background task. On the very first run the current hikes are only
 * recorded — they were already visible on the dashboard card before this existed.
 */
export async function announceNewHikes(hikes: PriceHike[], t: Strings): Promise<PriceHike[]> {
  const announced = await loadAnnouncedHikes();
  if (announced === null) {
    await saveAnnouncedHikes(new Set(hikes.map((h) => h.key)));
    return [];
  }
  const fresh = hikesToAnnounce(hikes, announced);
  if (fresh.length === 0) return [];
  // Recorded before notifying: a crash between the two must not lead to a second announcement.
  for (const h of fresh) announced.add(h.key);
  await saveAnnouncedHikes(announced);
  await announcePriceHikes(fresh, t);
  return fresh;
}

export function hikesFor(
  subs: Subscription[],
  list: PriceList | null,
  displayCurrency: CurrencyCode,
  dismissed: readonly string[],
): PriceHike[] {
  return detectPriceHikes(subs, currentCatalog(list), displayCurrency, dismissed);
}
