import AsyncStorage from '@react-native-async-storage/async-storage';
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { localeForLanguage, strings } from '@/i18n/strings';
import { AmountView, Language, Person, Subscription } from '@/types/subscription';
import { CurrencyCode, detectDeviceCurrency, ExchangeRates } from '@/utils/currency';
import { scheduleAllReminders } from '@/utils/notifications';
import { STATE_STORAGE_KEY } from '@/utils/persistedState';
import { announceNewHikes, hikesFor } from '@/utils/priceHikeWatch';
import { refreshPriceList } from '@/utils/priceListStore';
import { makeConvert, normalizeSubscription } from '@/utils/subscription';
import { syncWidgetData } from '@/utils/widget';

/**
 * Reminders are OS-scheduled, so they arrive with the app closed — but iOS holds at most 64
 * pending ones, so the queue only reaches so far ahead. This task tops it up in the background
 * (iOS/Android decide exactly when; typically about once a day) so reminders keep arriving for
 * people who never reopen the app. The refill notice in utils/notifications.ts is the fallback
 * for when the OS doesn't run it in time.
 */
export const REMINDER_REFRESH_TASK = 'subtrack-reminder-refresh';

/** The slice of the persisted app state that rebuilding reminders needs. */
type PersistedReminderState = {
  subscriptions?: Subscription[];
  language?: Language;
  currency?: CurrencyCode;
  reminderDays?: 0 | 1 | 3 | 7;
  isPro?: boolean;
  exchangeRates?: ExchangeRates | null;
  people?: Person[];
  tomorrowSummary?: boolean;
  dismissedPriceHikes?: string[];
  amountView?: AmountView;
};

/** Rebuilds the reminder queue from saved state, exactly as the app does on launch. */
export async function refreshRemindersFromStorage(): Promise<void> {
  const raw = await AsyncStorage.getItem(STATE_STORAGE_KEY);
  if (!raw) return;
  const state = JSON.parse(raw) as PersistedReminderState;
  const language = state.language ?? 'en';
  const currency = state.currency ?? detectDeviceCurrency();
  const subscriptions = (state.subscriptions ?? []).map(normalizeSubscription);
  const t = strings[language] ?? strings.en;
  const locale = localeForLanguage(language);
  const convert = makeConvert(state.isPro ?? false, currency, state.exchangeRates ?? null);
  await scheduleAllReminders(subscriptions, state.reminderDays ?? 3, t, locale, currency, convert, {
    people: state.people ?? [],
    tomorrowSummary: state.tomorrowSummary ?? true,
  });
  // The widget's "still to be charged this month" moves on as days pass; redraw it with today's
  // numbers even when the app isn't opened.
  await syncWidgetData(subscriptions, currency, locale, convert, t, state.amountView ?? 'billed').catch(() => {});
}

/** Fetches the hosted price list (when due) and notifies about new hikes it reveals. */
export async function checkPriceListFromStorage(): Promise<void> {
  const stored = await refreshPriceList();
  const raw = await AsyncStorage.getItem(STATE_STORAGE_KEY);
  if (!raw) return;
  const state = JSON.parse(raw) as PersistedReminderState;
  const language = state.language ?? 'en';
  const currency = state.currency ?? detectDeviceCurrency();
  const hikes = hikesFor(
    (state.subscriptions ?? []).map(normalizeSubscription),
    stored?.list ?? null,
    currency,
    state.dismissedPriceHikes ?? [],
  );
  await announceNewHikes(hikes, strings[language] ?? strings.en);
}

// Must be defined at module scope: the OS can launch the app headless just to run this.
if (Platform.OS !== 'web') {
  TaskManager.defineTask(REMINDER_REFRESH_TASK, async () => {
    try {
      // Independent jobs: a failed price-list fetch must not stop the reminder refill.
      await checkPriceListFromStorage().catch(() => {});
      await refreshRemindersFromStorage();
      return BackgroundTask.BackgroundTaskResult.Success;
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });
}

/** Registers the periodic refresh once; registration persists across launches. */
export async function ensureReminderRefreshRegistered(): Promise<void> {
  if (Platform.OS === 'web') return;
  const status = await BackgroundTask.getStatusAsync();
  if (status !== BackgroundTask.BackgroundTaskStatus.Available) return;
  if (await TaskManager.isTaskRegisteredAsync(REMINDER_REFRESH_TASK)) return;
  // Minutes. A floor, not a schedule — the OS picks the actual time.
  await BackgroundTask.registerTaskAsync(REMINDER_REFRESH_TASK, { minimumInterval: 12 * 60 });
}
