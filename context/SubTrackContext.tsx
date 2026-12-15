import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Appearance, AppState } from 'react-native';
import { PRESET_SERVICES } from '@/data/services';
import { localeForLanguage, strings } from '@/i18n/strings';
import {
  AmountView,
  Language,
  LANGUAGES,
  LocalPrices,
  PaydaySchedule,
  PaymentMethod,
  Person,
  Subscription,
  SubscriptionShare,
  VatMode,
} from '@/types/subscription';
import { posthog, track } from '@/utils/analytics';
import {
  convertAmount,
  currencyDecimals,
  CurrencyCode,
  detectDeviceCurrency,
  ExchangeRates,
  formatMoney,
  roundForCurrency,
} from '@/utils/currency';
import { exportBackupFile, exportCsvFile, pickBackupFile } from '@/utils/dataExport';
import { DiagnosisRecord } from '@/utils/diagnosis';
import { fetchExchangeRates, ratesAreStale } from '@/utils/exchangeRates';
import { detectPriceHikes, PriceHike } from '@/utils/insights';
import { sanitizePayday } from '@/utils/payday';
import { announceNewHikes, currentCatalog } from '@/utils/priceHikeWatch';
import { findPresetPlan, listPriceIn, StoredPriceList } from '@/utils/priceList';
import { loadStoredPriceList, refreshPriceList } from '@/utils/priceListStore';
import { billingCurrency, cleanMembers, myShareRatio, peopleInUse } from '@/utils/split';
import {
  getNotificationPermissionStatus,
  NotificationPermissionStatus,
  requestNotificationPermission,
  scheduleAllReminders,
} from '@/utils/notifications';
import { STATE_STORAGE_KEY as storageKey } from '@/utils/persistedState';
import { syncWidgetData } from '@/utils/widget';
import {
  addEntitlementListener,
  configurePurchases,
  entitlementIsActive,
  fetchCustomerInfo,
  fetchProPriceOptions,
  linkAnalyticsUser,
  ProPriceOption,
  restorePurchases as restorePurchasesRC,
} from '@/utils/purchases';
import {
  computeCancelEffectiveMonth,
  ConvertFn,
  makeConvert,
  monthly,
  normalizeSubscription,
} from '@/utils/subscription';


/**
 * A catalogue price ready to display. `exact` is false when it came from converting the euro
 * price rather than from that market's published one, so the UI can mark it as approximate.
 */
export type CatalogPrice = { amount: number; currency: CurrencyCode; exact: boolean };

/** How long after a free trial ends the "did you cancel?" prompt stays worth asking. */
const TRIAL_FOLLOW_UP_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * The pre-permission ("primer") sheet is asked at most this many times, this far apart. iOS shows
 * its own notification prompt exactly once — a "Don't Allow" there is permanent — so the system
 * prompt is only ever raised after someone has said yes to ours.
 */
const PRIMER_MAX_ASKS = 3;
const PRIMER_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;

// On web, use localStorage directly so data survives tab close.
// On native, AsyncStorage is persistent already.
const isWeb = typeof window !== 'undefined' && typeof document !== 'undefined';

const storage = {
  getItem: async (key: string): Promise<string | null> => {
    if (isWeb) return window.localStorage.getItem(key);
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (isWeb) { window.localStorage.setItem(key, value); return; }
    return AsyncStorage.setItem(key, value);
  },
};

/** 'system' follows the phone; the others pin the app regardless of the phone's setting. */
export type ThemeMode = 'system' | 'light' | 'dark';

type State = {
  subscriptions: Subscription[];
  language: Language;
  vatMode: VatMode;
  currency: CurrencyCode;
  reminderDays: 0 | 1 | 3 | 7;
  hasSeenOnboarding: boolean;
  isPro: boolean;
  diagnosisHistory: DiagnosisRecord[];
  exchangeRates: ExchangeRates | null;
  exchangeRatesUpdatedAt: string | null;
  /** Lifetime count of subscriptions ever added — gates the "rate the app" prompt. */
  subscriptionsAdded: number;
  /** Set once the App Store review prompt has been offered, so it's never shown twice. */
  hasAskedForReview: boolean;
  /** Times the reminder primer was dismissed with "Not now". */
  notificationPrimerAskCount: number;
  /** ISO timestamp of the last "Not now" on the reminder primer. */
  notificationPrimerLastAskedAt: string | null;
  /** The Home Screen widget tip on the dashboard was dismissed. */
  widgetTipDismissed: boolean;
  /** Optional, for the receipt's "hours of work" line. Never leaves the device. */
  hourlyWage: number | null;
  /** PriceHike keys the user chose to ignore; a later, different price shows again. */
  dismissedPriceHikes: string[];
  themeMode: ThemeMode;
  /** People the user splits subscriptions with. Names only, on this device. */
  people: Person[];
  /** Whether Home, totals and the receipt show billed amounts or the user's own share. */
  amountView: AmountView;
  /** Optional, for "until next payday". */
  payday: PaydaySchedule | null;
  /** The grouped evening-before "tomorrow: …" notification. */
  tomorrowSummary: boolean;
  /** Settlement transfers marked as settled (`Transfer.key`: month, pair and currency). */
  settledTransfers: string[];
  /** The "what's new" tour last shown (WHATS_NEW_ID); null = never. */
  whatsNewSeen: string | null;
  /** The Home "split a subscription" hint was closed. */
  splitHintDismissed: boolean;
};

/** Bump to show the "what's new" tour once more to people who already use the app. */
export const WHATS_NEW_ID = '2026-12-split';

const isPerson = (p: unknown): p is Person =>
  !!p && typeof (p as Person).id === 'string' && typeof (p as Person).name === 'string' && (p as Person).id !== 'me';

/** A share from storage or a backup file, made safe to compute with; null drops it. */
function sanitizeShare(raw: unknown, people: Person[]): SubscriptionShare | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Partial<SubscriptionShare>;
  if (!Array.isArray(r.members)) return undefined;
  const known = new Set(people.map((p) => p.id));
  const members = cleanMembers(
    r.members
      .filter((m) => m && typeof m.id === 'string' && known.has(m.id))
      .map((m) => (typeof m.value === 'number' && Number.isFinite(m.value) ? { id: m.id, value: m.value } : { id: m.id })),
  );
  const method = r.method === 'fixed' || r.method === 'percent' ? r.method : 'equal';
  const payer = typeof r.payer === 'string' && (r.payer === 'me' || members.some((m) => m.id === r.payer)) ? r.payer : 'me';
  return { members, method, payer };
}

function sanitizePaymentMethod(raw: unknown): PaymentMethod | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Partial<PaymentMethod>;
  if (typeof r.label !== 'string' || !r.label.trim()) return undefined;
  const type = r.type === 'card' || r.type === 'bank' || r.type === 'wallet' ? r.type : 'other';
  return { label: r.label.slice(0, 40), type };
}

/**
 * Subscriptions added before list-price snapshots existed get one when their price still equals
 * the catalogue's published price in the display currency — then it's certainly a list price, and
 * from here on hikes are judged against it. Anything else stays on the older comparison.
 */
function seedListPrice(sub: Subscription, displayCurrency: CurrencyCode): Subscription {
  if (sub.listPrice || sub.customPrice || sub.currency || sub.priceFromFx || !sub.planName) return sub;
  const found = findPresetPlan(sub, PRESET_SERVICES);
  if (!found) return sub;
  const list = listPriceIn(found.plan, displayCurrency);
  return list !== null && list === sub.defaultPrice ? { ...sub, listPrice: { currency: displayCurrency, amount: list } } : sub;
}

const migrateState = (raw: State): State => {
  const currency = raw.currency ?? detectDeviceCurrency();
  const people = Array.isArray(raw.people) ? raw.people.filter(isPerson) : [];
  return {
  ...raw,
  currency: raw.currency ?? detectDeviceCurrency(),
  diagnosisHistory: raw.diagnosisHistory ?? [],
  exchangeRates: raw.exchangeRates ?? null,
  exchangeRatesUpdatedAt: raw.exchangeRatesUpdatedAt ?? null,
  // Installs from before this counter existed have no history to count, so seed it from the
  // subscriptions they already have: someone who has been tracking five of them has long since
  // passed the bar the review prompt is looking for.
  subscriptionsAdded: raw.subscriptionsAdded ?? raw.subscriptions.length,
  hasAskedForReview: raw.hasAskedForReview ?? false,
  notificationPrimerAskCount: raw.notificationPrimerAskCount ?? 0,
  notificationPrimerLastAskedAt: raw.notificationPrimerLastAskedAt ?? null,
  widgetTipDismissed: raw.widgetTipDismissed ?? false,
  hourlyWage: raw.hourlyWage ?? null,
  dismissedPriceHikes: raw.dismissedPriceHikes ?? [],
  themeMode: raw.themeMode ?? 'system',
  people,
  amountView: raw.amountView === 'mine' ? 'mine' : 'billed',
  payday: sanitizePayday(raw.payday),
  tomorrowSummary: raw.tomorrowSummary ?? true,
  whatsNewSeen: typeof raw.whatsNewSeen === 'string' ? raw.whatsNewSeen : null,
  splitHintDismissed: raw.splitHintDismissed === true,
  settledTransfers: Array.isArray(raw.settledTransfers)
    ? raw.settledTransfers.filter((k): k is string => typeof k === 'string')
    : [],
  subscriptions: raw.subscriptions.map((s) =>
    seedListPrice(
      normalizeSubscription({
        ...s,
        share: sanitizeShare(s.share, people),
        paymentMethod: sanitizePaymentMethod(s.paymentMethod),
      }),
      currency,
    ),
  ),
  };
};

export function detectDeviceLanguage(): Language {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale;
    const lang = locale.split(/[-_]/)[0].toLowerCase();
    // Traditional script is what Taiwan, Hong Kong and Macau read, whether or not the locale
    // spells out the script.
    if (lang === 'zh') return /Hant|TW|HK|MO/i.test(locale) ? 'zh-Hant' : 'zh-Hans';
    // Norwegian arrives as "no", "nb" or "nn"; Bokmål is the written standard most people use.
    if (lang === 'no' || lang === 'nn') return 'nb';
    return (LANGUAGES as readonly string[]).includes(lang) ? (lang as Language) : 'en';
  } catch {
    return 'en';
  }
}

function detectVatMode(lang: Language): VatMode {
  if (lang === 'de') return 'de';
  if (lang === 'fr') return 'fr';
  return 'none';
}

const detectedLang = detectDeviceLanguage();

const initialState: State = {
  subscriptions: [],
  language: detectedLang,
  vatMode: detectVatMode(detectedLang),
  currency: detectDeviceCurrency(),
  reminderDays: 3,
  hasSeenOnboarding: false,
  isPro: false,
  diagnosisHistory: [],
  exchangeRates: null,
  exchangeRatesUpdatedAt: null,
  subscriptionsAdded: 0,
  hasAskedForReview: false,
  notificationPrimerAskCount: 0,
  notificationPrimerLastAskedAt: null,
  widgetTipDismissed: false,
  hourlyWage: null,
  dismissedPriceHikes: [],
  themeMode: 'system',
  people: [],
  amountView: 'billed',
  payday: null,
  tomorrowSummary: true,
  settledTransfers: [],
  whatsNewSeen: null,
  splitHintDismissed: false,
};

export const [SubTrackProvider, useSubTrack] = createContextHook(() => {
  const [state, setState] = useState<State>(initialState);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [addTabResetNonce, setAddTabResetNonce] = useState(0);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermissionStatus>('undetermined');
  const [proPriceOptions, setProPriceOptions] = useState<ProPriceOption[]>([]);
  // Subscriptions whose post-trial prompt the user dismissed with "ask me later". Session-only
  // on purpose: "later" should mean the next launch, not never.
  const [deferredTrialFollowUps, setDeferredTrialFollowUps] = useState<string[]>([]);
  // The primer stays down for the rest of the session once answered, whatever the cooldown says.
  const [primerAnsweredThisSession, setPrimerAnsweredThisSession] = useState(false);
  // The hosted price list (utils/priceList.ts). Null = bundled prices only.
  const [priceList, setPriceList] = useState<StoredPriceList | null>(null);
  // Set once this launch's price-list check has finished, so hikes are announced after it.
  const [priceListChecked, setPriceListChecked] = useState(false);
  const t = strings[state.language];
  const locale = localeForLanguage(state.language);

  const convert: ConvertFn = useMemo(
    () => makeConvert(state.currency, state.exchangeRates),
    [state.currency, state.exchangeRates],
  );

  // What the store last said about Pro. The saved state can finish loading after RevenueCat has
  // answered; without this, a stale saved flag would overwrite the live entitlement (an expired
  // or refunded purchase would stay Pro, or a fresh purchase would look lost until the next
  // update from the store).
  const storeIsPro = useRef<boolean | null>(null);
  const withStorePro = (s: State): State =>
    storeIsPro.current === null ? s : { ...s, isPro: storeIsPro.current };

  useEffect(() => {
    const load = async () => {
      try {
        const v2 = await storage.getItem(storageKey);
        if (v2) {
          setState(withStorePro(migrateState(JSON.parse(v2) as State)));
          return;
        }
        const v1 = await storage.getItem('subtrack-eu-state-v1');
        if (v1) {
          const parsed = migrateState(JSON.parse(v1) as State);
          const withoutDemo = {
            ...parsed,
            subscriptions: parsed.subscriptions.filter((s) => !s.id.endsWith('-demo')),
          };
          setState(withStorePro(withoutDemo));
        }
      } catch {
        /* keep defaults */
      } finally {
        setHasLoaded(true);
      }
    };
    load().catch(() => {});
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;
    storage.setItem(storageKey, JSON.stringify(state)).catch(() => {});
  }, [state, hasLoaded]);

  // Every screen reads useColorScheme(), so overriding the app-level scheme here re-themes the
  // whole app at once; null hands control back to the phone's own setting.
  useEffect(() => {
    if (!hasLoaded) return;
    // react-native-web has no setColorScheme; guard so the web build doesn't crash on launch.
    if (typeof Appearance.setColorScheme === 'function') Appearance.setColorScheme(state.themeMode === 'system' ? null : state.themeMode);
  }, [hasLoaded, state.themeMode]);

  const monthlyTotal = useMemo(
    () =>
      state.subscriptions
        .filter((s) => !s.isCancelled)
        .reduce((sum, s) => sum + monthly(s, convert), 0),
    [state.subscriptions, convert],
  );

  const bumpAddTabReset = useCallback(() => {
    setAddTabResetNonce((n) => n + 1);
  }, []);

  const addSubscription = useCallback(
    (sub: Subscription): boolean => {
      if (!state.isPro && state.subscriptions.filter((s) => !s.isCancelled).length >= 5) return false;
      const startedAt = sub.startedAt ?? new Date().toISOString();
      setState((prev) => ({
        ...prev,
        subscriptionsAdded: prev.subscriptionsAdded + 1,
        subscriptions: [
          normalizeSubscription({ ...sub, id: `${sub.id}-${Date.now()}`, startedAt }),
          ...prev.subscriptions,
        ],
      }));
      bumpAddTabReset();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      track.subscriptionAdded({
        name: sub.name,
        category: sub.category,
        billingCycle: sub.billingCycle,
        price: sub.defaultPrice,
        isFirst: state.subscriptionsAdded === 0,
      });
      return true;
    },
    [state.isPro, state.subscriptions, state.subscriptionsAdded, bumpAddTabReset],
  );

  const updateSubscription = useCallback((id: string, patch: Partial<Subscription>) => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id === id ? normalizeSubscription({ ...s, ...patch, id: s.id }) : s,
      ),
    }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const cancelSubscription = useCallback(
    (id: string) =>
      setState((prev) => ({
        ...prev,
        subscriptions: prev.subscriptions.map((s) =>
          s.id === id
            ? { ...s, isCancelled: true, cancelEffectiveMonth: computeCancelEffectiveMonth(s) }
            : s,
        ),
      })),
    [],
  );

  const removeSubscription = useCallback((id: string) => {
    setState((prev) => {
      const sub = prev.subscriptions.find((s) => s.id === id);
      if (sub) track.subscriptionRemoved({ name: sub.name, category: sub.category });
      return { ...prev, subscriptions: prev.subscriptions.filter((s) => s.id !== id) };
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }, []);

  const updateSettings = useCallback((patch: Partial<Omit<State, 'isPro'>>) => {
    if (patch.language) track.languageChanged(patch.language);
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const refreshNotificationPermission = useCallback(async (): Promise<NotificationPermissionStatus> => {
    const status = await getNotificationPermissionStatus();
    setNotificationPermission(status);
    return status;
  }, []);

  useEffect(() => {
    refreshNotificationPermission().catch(() => {});
    const sub = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') refreshNotificationPermission().catch(() => {});
    });
    return () => sub.remove();
  }, [refreshNotificationPermission]);

  useEffect(() => {
    if (!hasLoaded) return;
    scheduleAllReminders(state.subscriptions, state.reminderDays, t, locale, state.currency, convert, {
      people: state.people,
      tomorrowSummary: state.tomorrowSummary,
    }).catch(() => {});
  }, [
    state.subscriptions,
    state.reminderDays,
    hasLoaded,
    t,
    notificationPermission,
    locale,
    state.currency,
    convert,
    state.people,
    state.tomorrowSummary,
  ]);


  // Keep the Home Screen widget in step with whatever the app is showing.
  useEffect(() => {
    if (!hasLoaded) return;
    syncWidgetData(state.subscriptions, state.currency, locale, convert, t, state.amountView).catch(() => {});
  }, [hasLoaded, state.subscriptions, state.currency, locale, convert, t, state.amountView]);

  const enableNotifications = useCallback(
    async (source: 'primer' | 'banner' | 'settings' = 'settings'): Promise<NotificationPermissionStatus> => {
      await requestNotificationPermission();
      const status = await refreshNotificationPermission();
      track.notificationPermissionResult(status, source);
      return status;
    },
    [refreshNotificationPermission],
  );

  // Reconcile local isPro flag with the store's actual entitlement.
  useEffect(() => {
    configurePurchases();
    linkAnalyticsUser(posthog.getDistinctId());
    fetchCustomerInfo().then((info) => {
      if (!info) return;
      const isPro = entitlementIsActive(info);
      storeIsPro.current = isPro;
      setState((prev) => ({ ...prev, isPro }));
    });
    return addEntitlementListener((isPro) => {
      storeIsPro.current = isPro;
      setState((prev) => ({ ...prev, isPro }));
    });
  }, []);

  // Prices are never hardcoded in copy: StoreKit / Play returns them already formatted for the
  // user's storefront currency, which is the only source that stays correct in every territory.
  useEffect(() => {
    fetchProPriceOptions().then(setProPriceOptions).catch(() => {});
  }, []);

  const restorePurchases = useCallback(async (): Promise<boolean> => {
    const restored = await restorePurchasesRC();
    if (restored) {
      storeIsPro.current = true;
      setState((prev) => ({ ...prev, isPro: true }));
    }
    return restored;
  }, []);

  const exportCsv = useCallback(async (): Promise<void> => {
    await exportCsvFile(state.subscriptions, state.currency, t);
  }, [state.subscriptions, state.currency, t]);

  const exportBackup = useCallback(async (): Promise<void> => {
    await exportBackupFile(state);
  }, [state]);

  const importBackup = useCallback(async (): Promise<'success' | 'cancelled' | 'invalid'> => {
    const json = await pickBackupFile();
    if (json === null) return 'cancelled';
    try {
      const parsed = JSON.parse(json);
      if (!Array.isArray(parsed.subscriptions)) return 'invalid';
      setState((prev) => migrateState({ ...initialState, ...parsed, isPro: prev.isPro }));
      return 'success';
    } catch {
      return 'invalid';
    }
  }, []);

  const resetAllData = useCallback(() => {
    setState((prev) => ({ ...prev, subscriptions: [], people: [], settledTransfers: [] }));
  }, []);

  /* ── Split costs ── */

  /** Adds someone to share with and returns their id; an existing name (any case) is reused. */
  const addPerson = useCallback(
    (name: string): string | null => {
      const clean = name.trim().slice(0, 30);
      if (!clean) return null;
      const existing = state.people.find((p) => p.name.toLocaleLowerCase() === clean.toLocaleLowerCase());
      if (existing) return existing.id;
      const id = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      setState((prev) => ({ ...prev, people: [...prev.people, { id, name: clean }] }));
      return id;
    },
    [state.people],
  );

  const renamePerson = useCallback((id: string, name: string) => {
    const clean = name.trim().slice(0, 30);
    if (!clean) return;
    setState((prev) => ({ ...prev, people: prev.people.map((p) => (p.id === id ? { ...p, name: clean } : p)) }));
  }, []);

  /** Removes a person and takes them out of every split they were in. */
  const removePerson = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      people: prev.people.filter((p) => p.id !== id),
      subscriptions: prev.subscriptions.map((s) => {
        if (!s.share) return s;
        const members = s.share.members.filter((m) => m.id !== id);
        if (members.length === 0) return { ...s, share: undefined };
        return { ...s, share: { ...s.share, members, payer: s.share.payer === id ? 'me' : s.share.payer } };
      }),
    }));
  }, []);

  const setShare = useCallback((subId: string, share: SubscriptionShare | undefined) => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id !== subId ? s : { ...s, share: share && cleanMembers(share.members).length > 0 ? { ...share, members: cleanMembers(share.members) } : undefined },
      ),
    }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const toggleSettled = useCallback((key: string) => {
    setState((prev) => ({
      ...prev,
      settledTransfers: prev.settledTransfers.includes(key)
        ? prev.settledTransfers.filter((k) => k !== key)
        : [...prev.settledTransfers, key],
    }));
  }, []);

  const hasShared = useMemo(() => state.subscriptions.some((s) => !s.isCancelled && s.share && cleanMembers(s.share.members).length > 0), [state.subscriptions]);
  const peopleUsed = useMemo(() => peopleInUse(state.subscriptions), [state.subscriptions]);

  /** Monthly cost in the display currency under the current amount view. */
  const viewMonthly = useCallback(
    (s: Subscription) => monthly(s, convert) * (state.amountView === 'mine' ? myShareRatio(s, state.currency) : 1),
    [convert, state.amountView, state.currency],
  );
  /** Scales any per-subscription figure (daily, yearly) to the current amount view. */
  const viewFactor = useCallback(
    (s: Subscription) => (state.amountView === 'mine' ? myShareRatio(s, state.currency) : 1),
    [state.amountView, state.currency],
  );
  /**
   * A per-subscription figure as the subscription itself is billed: "¥1,590" for one entered in
   * yen, plus "≈ €9.65" in the display currency when that differs. Totals stay in the display
   * currency; a single subscription reads in its own. `amount` gets `convert` or nothing (native).
   */
  const subMoney = useCallback(
    (s: Subscription, amount: (c?: ConvertFn) => number): { own: string; approx: string | null } => {
      const billed = billingCurrency(s, state.currency);
      const own = formatMoney(amount(), billed);
      return billed === state.currency
        ? { own, approx: null }
        : { own, approx: `≈ ${formatMoney(amount(convert), state.currency)}` };
    },
    [state.currency, convert],
  );

  /**
   * The subscription whose free trial has ended and whose "did you cancel or continue?" prompt
   * is still unanswered. Oldest first, so a backlog is worked through in the order it built up.
   */
  const pendingTrialFollowUp = useMemo(() => {
    const now = Date.now();
    return (
      state.subscriptions
        .filter((s) => {
          if (!s.trialEndsAt || s.trialFollowUpAnsweredAt || s.isCancelled) return false;
          if (deferredTrialFollowUps.includes(s.id)) return false;
          const endedAgo = now - new Date(s.trialEndsAt).getTime();
          // Only ask about trials that ended recently. Anything older the user has long since
          // dealt with in real life, and asking would just be a queue of stale questions on
          // first launch after this feature ships.
          return endedAgo >= 0 && endedAgo <= TRIAL_FOLLOW_UP_WINDOW_MS;
        })
        .sort((a, b) => new Date(a.trialEndsAt!).getTime() - new Date(b.trialEndsAt!).getTime())[0] ?? null
    );
  }, [state.subscriptions, deferredTrialFollowUps]);

  const answerTrialFollowUp = useCallback(
    (id: string, answer: 'cancelled' | 'continuing' | 'later') => {
      if (answer === 'later') {
        setDeferredTrialFollowUps((prev) => (prev.includes(id) ? prev : [...prev, id]));
        return;
      }
      const answeredAt = new Date().toISOString();
      const sub = state.subscriptions.find((s) => s.id === id);
      if (sub) track.trialFollowUpAnswered({ name: sub.name, answer });
      setState((prev) => ({
        ...prev,
        subscriptions: prev.subscriptions.map((s) =>
          s.id !== id
            ? s
            : answer === 'cancelled'
              ? {
                  ...s,
                  trialFollowUpAnsweredAt: answeredAt,
                  isCancelled: true,
                  cancelEffectiveMonth: computeCancelEffectiveMonth(s),
                }
              : { ...s, trialFollowUpAnsweredAt: answeredAt },
        ),
      }));
    },
    [state.subscriptions],
  );

  /**
   * Reminders are the only thing that brings anyone back to a subscription tracker, so the
   * permission is asked for right after the first subscription is added — but through our own
   * sheet first, which explains what they'll get and can be dismissed without consequence.
   */
  /** Existing users see the new-features tour once, when nothing else is asking for attention. */
  const whatsNewDue =
    hasLoaded && state.hasSeenOnboarding && state.whatsNewSeen !== WHATS_NEW_ID && !pendingTrialFollowUp;
  const markWhatsNewSeen = useCallback(() => updateSettings({ whatsNewSeen: WHATS_NEW_ID }), [updateSettings]);

  const shouldShowNotificationPrimer = useMemo(() => {
    if (!hasLoaded || primerAnsweredThisSession || pendingTrialFollowUp) return false;
    if (notificationPermission !== 'undetermined' || state.reminderDays === 0) return false;
    if (!state.subscriptions.some((s) => !s.isCancelled)) return false;
    if (state.notificationPrimerAskCount >= PRIMER_MAX_ASKS) return false;
    const last = state.notificationPrimerLastAskedAt;
    return !last || Date.now() - new Date(last).getTime() >= PRIMER_COOLDOWN_MS;
  }, [
    hasLoaded,
    primerAnsweredThisSession,
    pendingTrialFollowUp,
    notificationPermission,
    state.reminderDays,
    state.subscriptions,
    state.notificationPrimerAskCount,
    state.notificationPrimerLastAskedAt,
  ]);
  // The notification primer goes first; the tour waits for the next time Home is shown.
  const showWhatsNew = whatsNewDue && !shouldShowNotificationPrimer;

  const answerNotificationPrimer = useCallback(
    async (accepted: boolean): Promise<void> => {
      setPrimerAnsweredThisSession(true);
      track.notificationPrimerAnswered(accepted);
      if (accepted) {
        await enableNotifications('primer');
        return;
      }
      setState((prev) => ({
        ...prev,
        notificationPrimerAskCount: prev.notificationPrimerAskCount + 1,
        notificationPrimerLastAskedAt: new Date().toISOString(),
      }));
    },
    [enableNotifications],
  );

  const dismissWidgetTip = useCallback(() => {
    track.widgetTipDismissed();
    setState((prev) => ({ ...prev, widgetTipDismissed: true }));
  }, []);

  const markReviewAsked = useCallback(() => {
    setState((prev) => ({ ...prev, hasAskedForReview: true }));
  }, []);

  const recordDiagnosis = useCallback((record: DiagnosisRecord) => {
    setState((prev) => ({ ...prev, diagnosisHistory: [record, ...prev.diagnosisHistory] }));
  }, []);

  const refreshExchangeRates = useCallback(async (): Promise<void> => {
    const rates = await fetchExchangeRates();
    if (rates) {
      setState((prev) => ({ ...prev, exchangeRates: rates, exchangeRatesUpdatedAt: new Date().toISOString() }));
    }
  }, []);

  /**
   * Switching the display currency used to just relabel every amount with the new symbol — a
   * subscription typed in as €20 read as "¥20" the moment someone switched to yen, because
   * `defaultPrice` for a subscription with no explicit `currency` is stored *in whatever the
   * display currency was when it was added*, not in a fixed unit. Only subscriptions with their
   * own explicit `currency` (the Pro per-subscription billing-currency feature) are genuinely
   * billed in another currency and are left untouched here — `convert()` already retargets those
   * correctly on every render.
   */
  const changeCurrency = useCallback(
    async (code: CurrencyCode): Promise<'ok' | 'rates-unavailable'> => {
      // Free for everyone: amounts are converted once here, not by the Pro-only live `convert`.
      if (code === state.currency) return 'ok';

      // "Real-time" per the user's own request — always try a fresh rate rather than settling
      // for whatever was cached up to 12h ago, but fall back to the cache if the fetch fails so
      // a flaky connection doesn't block the change outright.
      const fresh = await fetchExchangeRates();
      const rates = fresh ?? state.exchangeRates;
      if (!rates) return 'rates-unavailable';

      const from = state.currency;
      setState((prev) => ({
        ...prev,
        currency: code,
        exchangeRates: rates,
        exchangeRatesUpdatedAt: fresh ? new Date().toISOString() : prev.exchangeRatesUpdatedAt,
        subscriptions: prev.subscriptions.map((s) => {
          if (s.currency) return s;
          const converted = convertAmount(s.defaultPrice, from, code, rates);
          const rounded = roundForCurrency(converted, code);
          // Fixed split amounts are in the same currency as the price, so they move with it.
          // Rounded down to whole minor units so the others never add up to more than the
          // converted bill; any rounding slack stays with the user.
          const share =
            s.share && s.share.method === 'fixed'
              ? {
                  ...s.share,
                  members: s.share.members.map((m) => {
                    if (typeof m.value !== 'number') return m;
                    const unit = 10 ** currencyDecimals(code);
                    return { ...m, value: Math.floor(convertAmount(m.value, from, code, rates) * unit + 1e-9) / unit };
                  }),
                }
              : s.share;
          // An exchange-rate price is not a list price: keep it out of hike detection.
          return { ...s, defaultPrice: rounded, priceFromFx: true, share };
        }),
      }));
      return 'ok';
    },
    [state.currency, state.exchangeRates],
  );

  // Rates are fetched for everyone, not just Pro: the preset catalogue is priced in EUR, so
  // without them a JPY user browsing Add sees "EUR 20" rendered as a bare 20 with a yen sign.
  // Pro still gates per-subscription FX (see `convert`); this only makes the catalogue honest.
  useEffect(() => {
    if (!hasLoaded) return;
    if (ratesAreStale(state.exchangeRatesUpdatedAt)) {
      refreshExchangeRates().catch(() => {});
    }
  }, [hasLoaded, state.exchangeRatesUpdatedAt, refreshExchangeRates]);

  /**
   * Converts a preset catalogue price (always EUR — see data/servicePlans.ts) into the display
   * currency. Returns the currency actually used, because when no rate is available it is far
   * better to show a true "EUR 19.99" than a false "JPY 19.99".
   */
  const catalogPrice = useCallback(
    (eurAmount: number, localPrices?: LocalPrices): CatalogPrice => {
      // What the vendor actually charges in that market beats anything an exchange rate can
      // produce: Netflix Standard is EUR 13.99 / USD 19.99 / JPY 1590, and no rate maps between
      // them. Only fall back to converting when that market's price isn't known.
      const local = localPrices?.[state.currency];
      if (local !== undefined) return { amount: local, currency: state.currency, exact: true };

      const rate = state.exchangeRates?.[state.currency];
      if (state.currency === 'EUR' || !rate) return { amount: eurAmount, currency: 'EUR', exact: true };
      const converted = convertAmount(eurAmount, 'EUR', state.currency, state.exchangeRates);
      // Currencies without minor units read as noise at two decimals.
      const rounded = roundForCurrency(converted, state.currency);
      return { amount: rounded, currency: state.currency, exact: false };
    },
    [state.currency, state.exchangeRates],
  );

  // The hosted price list: what's stored right away, then a fresh copy when the stored one is due.
  useEffect(() => {
    let alive = true;
    (async () => {
      const stored = await loadStoredPriceList();
      if (alive && stored) setPriceList(stored);
      const fresh = await refreshPriceList();
      if (alive && fresh) setPriceList(fresh);
    })()
      .catch(() => {})
      .finally(() => {
        if (alive) setPriceListChecked(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const presetServices = useMemo(() => currentCatalog(priceList?.list ?? null), [priceList]);

  const priceHikes = useMemo(
    () => detectPriceHikes(state.subscriptions, presetServices, state.currency, state.dismissedPriceHikes),
    [state.subscriptions, presetServices, state.currency, state.dismissedPriceHikes],
  );

  // Announce hikes the price list revealed, once each (utils/priceHikeWatch.ts keeps the record).
  const hikeKeys = priceHikes.map((h) => h.key).join(',');
  useEffect(() => {
    if (!hasLoaded || !priceListChecked) return;
    announceNewHikes(priceHikes, t).catch(() => {});
    // Keyed on the hike set, not the array identity, so re-renders don't re-run it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasLoaded, priceListChecked, hikeKeys]);

  /** Moves a subscription onto its plan's new price from today on. */
  const applyPriceHike = useCallback((hike: PriceHike) => {
    track.priceHikeAnswered(hike.subscription.name, hike.pct, true);
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id === hike.subscription.id
          ? normalizeSubscription({
              ...s,
              defaultPrice: hike.currentPrice,
              planChangedAt: new Date().toISOString(),
              listPrice: { currency: hike.currency, amount: hike.currentPrice },
              priceFromFx: false,
            })
          : s,
      ),
    }));
  }, []);

  const dismissPriceHike = useCallback((hike: PriceHike) => {
    track.priceHikeAnswered(hike.subscription.name, hike.pct, false);
    setState((prev) => ({ ...prev, dismissedPriceHikes: [...prev.dismissedPriceHikes, hike.key] }));
  }, []);

  return {
    ...state,
    t,
    locale,
    monthlyTotal,
    annualTotal: monthlyTotal * 12,
    addSubscription,
    updateSubscription,
    cancelSubscription,
    removeSubscription,
    updateSettings,
    changeCurrency,
    restorePurchases,
    exportCsv,
    exportBackup,
    importBackup,
    resetAllData,
    recordDiagnosis,
    convert,
    catalogPrice,
    refreshExchangeRates,
    notificationPermission,
    enableNotifications,
    shouldShowNotificationPrimer,
    answerNotificationPrimer,
    dismissWidgetTip,
    priceHikes,
    applyPriceHike,
    dismissPriceHike,
    proPriceOptions,
    pendingTrialFollowUp,
    showWhatsNew,
    markWhatsNewSeen,
    answerTrialFollowUp,
    shouldAskForReview: state.subscriptionsAdded >= 3 && !state.hasAskedForReview,
    markReviewAsked,
    presetServices,
    priceListUpdatedAt: priceList?.list.updatedAt ?? null,
    addPerson,
    renamePerson,
    removePerson,
    setShare,
    toggleSettled,
    hasShared,
    peopleUsed,
    viewMonthly,
    viewFactor,
    subMoney,
    addTabResetNonce,
    bumpAddTabReset,
  };
});
