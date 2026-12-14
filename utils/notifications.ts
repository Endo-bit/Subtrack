import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Strings } from '@/i18n/strings';
import { Subscription } from '@/types/subscription';
import { CurrencyCode, formatMoney } from '@/utils/currency';
import type { PriceHike } from '@/utils/insights';
import {
  type ReminderKind,
  type ReminderOptions,
  buildMonthlyDigestCandidates,
  buildReminderCandidates,
  buildTomorrowCandidates,
  buildWeekAheadCandidates,
  dayKey,
  selectReminders,
} from '@/utils/reminderSchedule';
import { ConvertFn } from '@/utils/subscription';

export {
  parseReminderPayload,
  type ReminderKind,
  type ReminderPayload,
} from '@/utils/reminderSchedule';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * How a reminder announces itself. Without a sound iOS delivers it quietly to Notification
 * Center, where people never notice it; the red badge stays on the icon until the app is opened.
 * Charges and trial endings are time-sensitive, so Focus and the scheduled summary let them
 * through (needs the time-sensitive entitlement in app.json); the rest are ordinary alerts.
 */
function deliveryFor(kind: ReminderKind | undefined): Pick<Notifications.NotificationContentInput, 'sound' | 'badge' | 'interruptionLevel'> {
  const urgent = kind === 'dayOf' || kind === 'trialEnd' || kind === 'trialBefore' || kind === 'before';
  return { sound: 'default', badge: 1, interruptionLevel: urgent ? 'timeSensitive' : 'active' };
}

/** The red badge is a "you have something to look at" marker; opening the app clears it. */
export async function clearBadge(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.setBadgeCountAsync(0).catch(() => {});
}

/** Fires one reminder-shaped notification a few seconds from now, so people can see they work. */
export async function sendTestNotification(t: Strings): Promise<void> {
  if (Platform.OS === 'web') return;
  await ensureAndroidChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title: t.testNotificationTitle, body: t.testNotificationBody, ...deliveryFor('dayOf') },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: REMINDER_CHANNEL_ID },
  });
}

/** What is actually queued with the OS right now: how many reminders and when the next one fires. */
export async function getScheduledReminderSummary(): Promise<{ count: number; next: Date | null }> {
  if (Platform.OS === 'web') return { count: 0, next: null };
  const all = await Notifications.getAllScheduledNotificationsAsync();
  let next: Date | null = null;
  for (const n of all) {
    const trigger = n.trigger as { value?: number; date?: number | string } | null;
    const at = trigger?.value ?? trigger?.date;
    if (at == null) continue;
    const d = new Date(at);
    if (!Number.isNaN(d.getTime()) && (!next || d < next)) next = d;
  }
  return { count: all.length, next };
}

const REMINDER_CHANNEL_ID = 'reminders';

/** Android 8+ requires a channel with real importance or notifications post silently/invisibly. */
async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: 'Billing reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 200],
  });
}

/** 'granted' | 'denied' | 'undetermined' | 'unsupported' (web). */
export type NotificationPermissionStatus = 'granted' | 'denied' | 'undetermined' | 'unsupported';

export async function getNotificationPermissionStatus(): Promise<NotificationPermissionStatus> {
  if (Platform.OS === 'web') return 'unsupported';
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return 'granted';
  return current.canAskAgain ? 'undetermined' : 'denied';
}

/** Shows the OS prompt. Only works while status is 'undetermined' — once denied, iOS/Android won't re-prompt. */
export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/* ── Catch-up ledger ──────────────────────────────────────────────────────
 * scheduleAllReminders() cancels and rebuilds every pending notification on every call —
 * including calls triggered by an unrelated subscription being edited. Without a record of
 * which missed slots have already fired, every rebuild would re-fire the catch-up for every
 * slot missed today, spamming the user each time they touch anything. The ledger is persisted
 * rather than in-memory because reopening the app is exactly when a rebuild happens — an
 * in-memory set resets on every launch and so suppresses nothing in practice.
 */
const CATCH_UP_STORAGE_KEY = 'subtrack-catchup-fired-v1';
/** Entries are keyed by calendar day; anything older than this can never re-fire, so drop it. */
const CATCH_UP_RETENTION_DAYS = 45;

let catchUpCache: Set<string> | null = null;

async function loadCatchUpLedger(): Promise<Set<string>> {
  if (catchUpCache) return catchUpCache;
  try {
    const raw = await AsyncStorage.getItem(CATCH_UP_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    catchUpCache = new Set(Array.isArray(parsed) ? (parsed as string[]) : []);
  } catch {
    catchUpCache = new Set();
  }
  return catchUpCache;
}

/*
 * What the last rebuild handed to the OS, with fire times. A slot whose time has passed by the
 * next rebuild was delivered by the OS itself, so it goes into the ledger above: otherwise
 * opening the app shortly after a reminder (often by tapping it) would see that slot as "missed
 * in the last 24 hours" and fire it a second time.
 */
const SCHEDULED_STORAGE_KEY = 'subslip-scheduled-slots-v1';

async function markDeliveredSlots(ledger: Set<string>, now: number): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(SCHEDULED_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return false;
    let added = false;
    for (const entry of parsed as [string, number][]) {
      if (!Array.isArray(entry) || typeof entry[0] !== 'string' || typeof entry[1] !== 'number') continue;
      if (entry[1] <= now && !ledger.has(entry[0])) {
        ledger.add(entry[0]);
        added = true;
      }
    }
    return added;
  } catch {
    return false;
  }
}

async function saveScheduledSlots(slots: [string, number][]): Promise<void> {
  try {
    await AsyncStorage.setItem(SCHEDULED_STORAGE_KEY, JSON.stringify(slots));
  } catch {
    /* best effort */
  }
}

async function saveCatchUpLedger(ledger: Set<string>): Promise<void> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - CATCH_UP_RETENTION_DAYS);
  const cutoffKey = dayKey(cutoff);
  // Key format is `id|kind|YYYY-MM-DD`, so the trailing segment compares as a date.
  const kept = Array.from(ledger).filter((k) => (k.split('|')[2] ?? '') >= cutoffKey);
  catchUpCache = new Set(kept);
  try {
    await AsyncStorage.setItem(CATCH_UP_STORAGE_KEY, JSON.stringify(kept));
  } catch {
    /* the ledger is an optimisation, not correctness-critical */
  }
}

/**
 * Cancels all scheduled reminders and reschedules the soonest ones across every active
 * subscription: the user's chosen days-before reminder, the billing day itself, and — for a
 * free trial — a warning, a last-day alert, and the next-day "did you cancel?" follow-up. On top
 * of those, a 1st-of-the-month digest of what the month's subscriptions add up to.
 *
 * These are OS-scheduled one-shot triggers, so they keep arriving whether or not the app is
 * ever reopened; this call only ever refreshes the queue. It runs both from the app and from the
 * background refresh task (utils/backgroundReminders.ts), so calls are queued: two interleaved
 * cancel-then-schedule passes would leave duplicates behind.
 */
let pending: Promise<void> = Promise.resolve();

export function scheduleAllReminders(
  subscriptions: Subscription[],
  reminderDays: 0 | 1 | 3 | 7,
  t: Strings,
  locale: string,
  displayCurrency: CurrencyCode,
  convert: ConvertFn,
  opts: ReminderOptions = {},
): Promise<void> {
  const run = pending.then(() =>
    rebuildReminders(subscriptions, reminderDays, t, locale, displayCurrency, convert, opts),
  );
  pending = run.catch(() => {});
  return run;
}

async function rebuildReminders(
  subscriptions: Subscription[],
  reminderDays: 0 | 1 | 3 | 7,
  t: Strings,
  locale: string,
  displayCurrency: CurrencyCode,
  convert: ConvertFn,
  opts: ReminderOptions,
): Promise<void> {
  if (Platform.OS === 'web') return;

  const ledger = await loadCatchUpLedger();
  const now = Date.now();
  const delivered = await markDeliveredSlots(ledger, now);

  await Notifications.cancelAllScheduledNotificationsAsync();
  if (reminderDays === 0) {
    await saveScheduledSlots([]);
    if (delivered) await saveCatchUpLedger(ledger);
    return;
  }

  const status = await getNotificationPermissionStatus();
  if (status !== 'granted') {
    await saveScheduledSlots([]);
    if (delivered) await saveCatchUpLedger(ledger);
    return;
  }

  await ensureAndroidChannel();

  const candidates = [
    ...buildReminderCandidates(subscriptions, reminderDays, t, locale, displayCurrency, convert, opts, now),
    ...buildMonthlyDigestCandidates(subscriptions, reminderDays, t, locale, displayCurrency, convert, now),
    ...buildWeekAheadCandidates(subscriptions, reminderDays, t, displayCurrency, convert, now),
    ...buildTomorrowCandidates(subscriptions, reminderDays, t, displayCurrency, convert, opts, now),
  ];
  const { scheduled, catchUpKeys, refillNoticeAt } = selectReminders(candidates, ledger, now);
  await saveScheduledSlots(scheduled.filter((c) => c.date.getTime() > now).map((c) => [c.key, c.date.getTime()]));

  for (const c of scheduled) {
    const isCatchUp = c.date.getTime() <= now;
    await Notifications.scheduleNotificationAsync({
      content: { title: c.title, body: c.body, data: c.data, ...deliveryFor(c.data.kind) },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        // Overdue slots can't be scheduled in the past — fire them in a few seconds instead.
        date: isCatchUp ? new Date(now + 15000) : c.date,
        channelId: REMINDER_CHANNEL_ID,
      },
    });
  }

  // The queue couldn't hold every upcoming reminder. If the background refresh hasn't topped it
  // up by the time it runs dry, ask the user to open the app rather than going silent.
  if (refillNoticeAt) {
    await Notifications.scheduleNotificationAsync({
      content: { title: t.reminderRefillTitle, body: t.reminderRefillBody, ...deliveryFor(undefined) },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: refillNoticeAt,
        channelId: REMINDER_CHANNEL_ID,
      },
    });
  }

  if (catchUpKeys.length > 0 || delivered) {
    for (const key of catchUpKeys) ledger.add(key);
    await saveCatchUpLedger(ledger);
  }
}

/**
 * Announces price hikes found in a newly fetched price list, one notification each, right away.
 * Presented immediately rather than scheduled, so the reminder rebuild (which cancels everything
 * scheduled) can't swallow them. The caller records which hikes were announced.
 */
export async function announcePriceHikes(hikes: PriceHike[], t: Strings): Promise<void> {
  if (Platform.OS === 'web' || hikes.length === 0) return;
  if ((await getNotificationPermissionStatus()) !== 'granted') return;
  await ensureAndroidChannel();
  for (const h of hikes.slice(0, 5)) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: t.hikeNotificationTitle.replace('{name}', h.subscription.name),
        body: t.hikeNotificationBody
          .replace('{old}', formatMoney(h.trackedPrice, h.currency))
          .replace('{new}', formatMoney(h.currentPrice, h.currency))
          .replace('{pct}', String(h.pct)),
        data: { kind: 'priceHike', subscriptionId: h.subscription.id },
        ...deliveryFor('priceHike'),
      },
      trigger: null,
    });
  }
}
