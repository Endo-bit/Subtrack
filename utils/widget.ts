import { Platform } from 'react-native';
import type { Strings } from '@/i18n/strings';
import { AmountView, Subscription } from '@/types/subscription';
import { CurrencyCode, formatMoney } from '@/utils/currency';
import { dayNumber, toLocalDateString } from '@/utils/payday';
import { myShareRatio } from '@/utils/split';
import { ConvertFn, isInTrial, monthly, nextRelevantDate } from '@/utils/subscription';
import { remainingThisMonth } from '@/utils/upcoming';
import { isWidgetBridgeAvailable, readWidgetPayload, setWidgetPayload } from '@/modules/subtrack-widget';

/**
 * App Group the app and its widget extension share. Must match, byte for byte:
 *   - `ios.entitlements` in app.json (the app's side)
 *   - `entitlements` in targets/widget/expo-target.config.js (the widget's side)
 *   - the identifier registered in the Apple Developer portal
 * A mismatch fails silently — `UserDefaults(suiteName:)` just returns nil and the widget
 * renders its placeholder forever.
 */
export const WIDGET_APP_GROUP = 'group.com.cutedogstoryai.subtrack';

/** How many upcoming charges the widget shows at its largest size. */
const UPCOMING_COUNT = 3;

/** Mirrors `WidgetPayload` in targets/widget/index.swift — keep the two in step. */
export type WidgetPayload = {
  /** Localized word for the headline figure, matching the dashboard's own label. */
  totalLabel: string;
  monthTotal: string;
  upcoming: {
    name: string;
    initials: string;
    /** Hex, e.g. `#FF5C35` — the widget parses this into a SwiftUI Color. */
    color: string;
    dateLabel: string;
    amount: string;
    /** Remote icon URL; the widget falls back to the initials chip when absent or unreachable. */
    logo?: string;
  }[];
  updatedAt: string;
  /*
   * "Still to be charged this month", for the second widget. Optional so a payload written by an
   * older build still decodes. The figure drops as each charge day passes, and the widget redraws
   * daily without the app, so it carries one pre-formatted step per remaining charge day and
   * picks the first whose `until` (local `YYYY-MM-DD`) is today or later.
   */
  remainingTitle?: string;
  /** `YYYY-MM` the steps belong to; past it the widget asks to open the app. */
  remainingMonth?: string;
  remainingSteps?: { until: string; amount: string; detail: string }[];
  /** Shown with `remainingZero` once every step has passed. */
  remainingDone?: string;
  remainingZero?: string;
  remainingStale?: string;
};

export type RemainingWidgetLabels = {
  title: string;
  /** `{n}` charges left, next on `{date}`. */
  detail: string;
  done: string;
  stale: string;
};

/** The pre-formatted per-day steps of this month's remaining total. */
export function buildRemainingSteps(
  subscriptions: Subscription[],
  currency: CurrencyCode,
  locale: string,
  convert: ConvertFn,
  view: AmountView,
  detailTemplate: string,
  now: Date = new Date(),
): { until: string; amount: string; detail: string }[] {
  const { charges } = remainingThisMonth(subscriptions, now, convert, view, currency);
  const days = [...new Set(charges.map((c) => dayNumber(c.date)))].sort((a, b) => a - b);
  return days.map((day) => {
    const rest = charges.filter((c) => dayNumber(c.date) >= day);
    const date = rest[0].date;
    return {
      until: toLocalDateString(date),
      amount: formatMoney(
        rest.reduce((s, c) => s + c.amount, 0),
        currency,
      ),
      detail: detailTemplate
        .replace('{n}', String(rest.length))
        .replace('{date}', date.toLocaleDateString(locale, { month: 'short', day: 'numeric' })),
    };
  });
}

export function buildWidgetPayload(
  subscriptions: Subscription[],
  currency: CurrencyCode,
  locale: string,
  convert: ConvertFn,
  totalLabel: string,
  /** Short trial-badge word (e.g. "Trial") shown instead of a price while a subscription's free trial hasn't ended. */
  trialLabel: string,
  now: Date = new Date(),
  extras?: { view: AmountView; remaining: RemainingWidgetLabels },
): WidgetPayload {
  const view = extras?.view ?? 'billed';
  // Must be the same figure the dashboard shows. This used to sum what actually gets charged in
  // the current calendar month, which is a defensible metric on its own but made an annual plan
  // count as zero in eleven months out of twelve — so the widget and the home screen disagreed
  // under the same label. Whichever metric is better, showing two of them is the bug.
  const monthTotal = subscriptions
    .filter((s) => !s.isCancelled)
    .reduce((sum, s) => sum + monthly(s, convert) * (view === 'mine' ? myShareRatio(s, currency) : 1), 0);

  const upcoming = subscriptions
    .filter((s) => !s.isCancelled)
    .sort((a, b) => nextRelevantDate(a, now).getTime() - nextRelevantDate(b, now).getTime())
    .slice(0, UPCOMING_COUNT)
    .map((s) => ({
      name: s.name,
      initials: s.initials,
      color: s.color,
      dateLabel: nextRelevantDate(s, now).toLocaleDateString(locale, {
        month: 'short',
        day: 'numeric',
      }),
      // A trial never actually charges, so the widget must not show its real plan price — that
      // reads as a bill about to hit. Show the trial badge instead; the date above is already
      // the trial's end, not some interim cycle date that happens to fall inside it.
      amount: isInTrial(s, now) ? trialLabel : formatMoney(convert(s.defaultPrice, s.currency), currency),
      logo: s.logo,
    }));

  const payload: WidgetPayload = {
    totalLabel,
    monthTotal: formatMoney(monthTotal, currency),
    upcoming,
    updatedAt: now.toISOString(),
  };
  if (extras) {
    payload.remainingTitle = extras.remaining.title;
    payload.remainingMonth = toLocalDateString(now).slice(0, 7);
    payload.remainingSteps = buildRemainingSteps(subscriptions, currency, locale, convert, view, extras.remaining.detail, now);
    payload.remainingDone = extras.remaining.done;
    payload.remainingZero = formatMoney(0, currency);
    payload.remainingStale = extras.remaining.stale;
  }
  return payload;
}

/**
 * Pushes the current numbers into the shared App Group and asks WidgetKit to redraw. Amounts are
 * written pre-formatted because the widget process has no access to the user's currency setting
 * or FX rates — the app is the only place that can turn a subscription into a display string.
 *
 * No-ops off iOS and in Expo Go, where the native module isn't linked.
 */
export async function syncWidgetData(
  subscriptions: Subscription[],
  currency: CurrencyCode,
  locale: string,
  convert: ConvertFn,
  t: Strings,
  view: AmountView,
): Promise<void> {
  if (Platform.OS !== 'ios') return;
  const payload = buildWidgetPayload(subscriptions, currency, locale, convert, t.monthly, t.freeTrialBadge, new Date(), {
    view,
    remaining: {
      title: t.remainingTitle,
      detail: t.remainingDetail,
      done: t.remainingNone,
      stale: t.widgetOpenToUpdate,
    },
  });
  setWidgetPayload(WIDGET_APP_GROUP, JSON.stringify(payload));
}

/**
 * Where a "the widget shows nothing" report actually comes from. The three states are different
 * faults with different fixes, and none of them is visible from inside the widget:
 *   missing     - the native module is not in this build at all (autolinking / Expo Go)
 *   unreachable - the App Group entitlement is wrong, so even the app cannot open the container
 *   empty       - the app has never written a payload
 *   ok          - the app wrote data and can read it back; any remaining fault is the extension's
 */
export type WidgetDiagnostics = {
  state: 'not-ios' | 'missing' | 'unreachable' | 'empty' | 'ok';
  monthTotal?: string;
  upcomingCount?: number;
};

export function widgetDiagnostics(): WidgetDiagnostics {
  if (Platform.OS !== 'ios') return { state: 'not-ios' };
  if (!isWidgetBridgeAvailable) return { state: 'missing' };
  const raw = readWidgetPayload(WIDGET_APP_GROUP);
  if (raw === null) return { state: 'unreachable' };
  try {
    const parsed = JSON.parse(raw) as WidgetPayload;
    return {
      state: 'ok',
      monthTotal: parsed.monthTotal,
      upcomingCount: parsed.upcoming?.length ?? 0,
    };
  } catch {
    return { state: 'empty' };
  }
}
