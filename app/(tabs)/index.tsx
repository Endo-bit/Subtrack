/**
 * Dashboard — Apple × Revolut design language
 *
 * Revolut: heroBalance 56px/600 with letterSpacing -2.5, true-black dark, surface-elevated cards
 * Apple:   parchment bg, body 16px/400, label 17px/600, rounded 18px cards, subtle hairlines
 */
import { LinearGradient } from 'expo-linear-gradient';
import { Href, router, useLocalSearchParams } from 'expo-router';
import { BellOff, ChevronRight, LayoutGrid, PackageOpen, PartyPopper, ReceiptText, Trash2, Users, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { MomDelta } from '@/components/MomDelta';
import { NotificationPrimer } from '@/components/NotificationPrimer';
import { PopularServicesGrid } from '@/components/PopularServicesGrid';
import { PriceHikeCard } from '@/components/PriceHikeCard';
import { QuickStart } from '@/components/QuickStart';
import { RatePrompt } from '@/components/RatePrompt';
import { ReceiptSheet } from '@/components/ReceiptSheet';
import { ServiceLogo } from '@/components/ServiceLogo';
import { TrialFollowUpModal } from '@/components/TrialFollowUpModal';
import { TutorialModal } from '@/components/TutorialModal';
import { TutorialSlides } from '@/components/TutorialSlides';
import { UpcomingCard } from '@/components/UpcomingCard';
import { useSubTrack, WHATS_NEW_ID } from '@/context/SubTrackContext';
import { theme, type as t_ } from '@/constants/theme';
import { useFocusedNow } from '@/hooks/useFocusedNow';
import { track } from '@/utils/analytics';
import { BillingCycle, Category, PresetService, SortMode, Subscription } from '@/types/subscription';
import { formatMoney } from '@/utils/currency';
import { personName, settlementForMonth } from '@/utils/split';
import {
  calendarDaysUntil,
  chargeAmountInMonth,
  dailyCost,
  isInTrial,
  monthly,
  nextRelevantDate,
  subscriptionStartedAt,
} from '@/utils/subscription';

type CycleFilter = 'all' | BillingCycle;

const categoryColor: Record<Category, string> = {
  streaming: '#FF3B30',
  music: '#30D158',
  productivity: '#007AFF',
  gaming: '#FF9F0A',
  health: '#FF2D55',
  news: '#32ADE6',
  other: '#8E8E93',
};

export default function DashboardScreen() {
  const {
    t,
    locale,
    currency,
    subscriptions,
    amountView,
    hasShared,
    showWhatsNew,
    markWhatsNewSeen,
    splitHintDismissed,
    viewMonthly,
    viewFactor,
    people,
    settledTransfers,
    hasSeenOnboarding,
    updateSettings,
    removeSubscription,
    convert,
    reminderDays,
    notificationPermission,
    enableNotifications,
    shouldShowNotificationPrimer,
    widgetTipDismissed,
    dismissWidgetTip,
    subMoney,
  } = useSubTrack();
  // The tour ends on picking a first subscription rather than on an empty dashboard.
  const [onboardingStep, setOnboardingStep] = useState<'slides' | 'quickStart'>('slides');
  const [receiptOpen, setReceiptOpen] = useState(false);
  // Set by the add screen after the very first subscription: the tour's closing card.
  const { firstAdded } = useLocalSearchParams<{ firstAdded?: string }>();
  const [firstAddedClosed, setFirstAddedClosed] = useState(false);
  const money = (n: number) => formatMoney(n, currency);
  const [sort, setSort] = useState<SortMode>('date');
  const [cycleFilter, setCycleFilter] = useState<CycleFilter>('all');
  const scheme = useColorScheme();
  const dark = scheme === 'dark';

  // `active` powers the hero totals (always the true overall numbers).
  // `visible` is the cycle-filtered subset shown in the list below.
  const active = subscriptions.filter((s) => !s.isCancelled);
  const visible = active.filter((s) => cycleFilter === 'all' || s.billingCycle === cycleFilter);

  // Resynced on focus so this doesn't go stale if the app stays open across a month boundary.
  const today = useFocusedNow();
  // Hero totals follow the "billed / my share" switch.
  const monthlyTotal = useMemo(() => active.reduce((sum, s) => sum + viewMonthly(s), 0), [active, viewMonthly]);
  const annualTotal = monthlyTotal * 12;
  const lastMonthTotal = useMemo(() => {
    const d = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    return subscriptions.reduce(
      (sum, s) => sum + chargeAmountInMonth(s, d.getFullYear(), d.getMonth(), convert) * viewFactor(s),
      0,
    );
  }, [subscriptions, convert, today, viewFactor]);
  // This month's open settle-ups, for the split card.
  const openTransfers = useMemo(
    () =>
      settlementForMonth(subscriptions, today.getFullYear(), today.getMonth(), currency).filter(
        (x) => !settledTransfers.includes(x.key),
      ),
    [subscriptions, today, currency, settledTransfers],
  );
  const momPct = lastMonthTotal > 0 ? ((monthlyTotal - lastMonthTotal) / lastMonthTotal) * 100 : null;
  const sorted = useMemo(
    () =>
      [...visible].sort((a, b) =>
        sort === 'cost'
          ? viewMonthly(b) - viewMonthly(a)
          : sort === 'alpha'
            ? a.name.localeCompare(b.name)
            : nextRelevantDate(a, today).getTime() - nextRelevantDate(b, today).getTime(),
      ),
    [visible, sort, viewMonthly, today],
  );

  const confirmDelete = (s: Subscription) => {
    Alert.alert(t.deleteTitle, t.deleteMessage.replace('{name}', s.name), [
      { text: t.cancel, style: 'cancel' },
      { text: t.delete, style: 'destructive', onPress: () => removeSubscription(s.id) },
    ]);
  };

  const openService = (service: PresetService, source: 'onboarding' | 'empty_home') => {
    track.quickStartPicked(service.id, source);
    router.push(`/service/${service.id}` as Href);
  };

  if (!hasSeenOnboarding) {
    if (onboardingStep === 'slides') {
      return (
        <TutorialSlides
          finishLabel={t.firstAddCta}
          onDone={() => {
            track.onboardingCompleted();
            setOnboardingStep('quickStart');
          }}
        />
      );
    }
    return (
      <QuickStart
        onPick={(service) => {
          updateSettings({ hasSeenOnboarding: true, whatsNewSeen: WHATS_NEW_ID });
          openService(service, 'onboarding');
        }}
        onBrowse={() => {
          track.quickStartSkipped('browse');
          updateSettings({ hasSeenOnboarding: true, whatsNewSeen: WHATS_NEW_ID });
          router.push('/add');
        }}
        onSkip={() => {
          track.quickStartSkipped('skip');
          updateSettings({ hasSeenOnboarding: true, whatsNewSeen: WHATS_NEW_ID });
        }}
      />
    );
  }

  // Without notifications nothing ever brings a user back, so say so plainly while it's the case.
  // Not shown while the primer is about to ask anyway, nor when reminders were switched off on purpose.
  const showRemindersOff =
    active.length > 0 &&
    reminderDays > 0 &&
    !shouldShowNotificationPrimer &&
    (notificationPermission === 'denied' || notificationPermission === 'undetermined');
  const onRemindersOffPress = () => {
    track.remindersBannerTapped(notificationPermission);
    if (notificationPermission === 'denied') Linking.openSettings().catch(() => {});
    else enableNotifications('banner').catch(() => {});
  };
  const showWidgetTip = Platform.OS === 'ios' && active.length > 0 && !widgetTipDismissed;

  const bg = dark ? theme.creamDark : theme.cream;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: bg }]}
      contentContainerStyle={styles.content}
    >
      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Image
              source={require('@/assets/images/icon.png')}
              style={styles.brandMarkImage}
              accessibilityIgnoresInvertColors
            />
          </View>
          <View>
            {/* Apple display-md, Subslip brand */}
            <Text style={[styles.brand, dark && styles.textOnDark]}>Subslip</Text>
            <Text style={styles.tagline}>{t.tagline}</Text>
          </View>
        </View>
        <Pressable style={styles.addPill} onPress={() => router.push('/add')}>
          <Text style={styles.addPillText}>+ {t.add}</Text>
        </Pressable>
      </View>

      <UpcomingCard />

      {/* ── Hero — Revolut dark balance card ── */}
      {/* Revolut heroBalance: 56px/600/letterSpacing -2.5, true-black surface */}
      <LinearGradient
        colors={dark ? ['#17120F', '#0A0807'] : ['#1E1611', '#0D0908']}
        locations={[0, 1]}
        style={styles.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Revolut caption-style label */}
        <View style={styles.heroLabelRow}>
          <Text style={styles.heroLabel}>{t.monthly}</Text>
          {hasShared && (
            <View style={styles.viewToggle}>
              {(
                [
                  ['billed', t.viewBilled],
                  ['mine', t.viewMine],
                ] as const
              ).map(([v, label]) => (
                <Pressable
                  key={v}
                  onPress={() => {
                    updateSettings({ amountView: v });
                    track.amountViewChanged(v);
                  }}
                  style={[styles.viewToggleItem, amountView === v && styles.viewToggleItemActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: amountView === v }}
                >
                  <Text style={[styles.viewToggleText, amountView === v && styles.viewToggleTextActive]}>{label}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Revolut display-xl adapted: 56px 600 with tight letter-spacing */}
        <Text style={styles.heroValue}>{money(monthlyTotal)}</Text>
        <View style={styles.heroMomRow}>
          <MomDelta pct={momPct} t={t} variant="dark" />
        </View>

        {/* Three stats in a row (Apple hairline dividers) */}
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>{t.yearly}</Text>
            <Text style={styles.heroStatValue}>{money(annualTotal)}</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>{t.active}</Text>
            <Text style={styles.heroStatValue}>{active.length}</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatLabel}>{t.dailyCostLabel}</Text>
            <Text style={styles.heroStatValue}>
              {money(active.reduce((s, sub) => s + dailyCost(sub, convert) * viewFactor(sub), 0))}
            </Text>
          </View>
        </View>

        {active.length > 0 && (
          <Pressable
            onPress={() => setReceiptOpen(true)}
            style={styles.receiptBtn}
            accessibilityRole="button"
          >
            <ReceiptText size={15} color="#FFFFFF" />
            <Text style={styles.receiptBtnText}>{t.receiptButton}</Text>
          </Pressable>
        )}
      </LinearGradient>

      <PriceHikeCard />

      {/* ── First subscription added — what happens now ── */}
      {firstAdded === '1' && !firstAddedClosed && active.length > 0 && (
        <View style={[styles.notice, { backgroundColor: dark ? theme.cardDark : theme.card }]}>
          <View style={styles.noticeIcon}>
            <PartyPopper size={18} color={theme.accent} />
          </View>
          <View style={styles.noticeMain}>
            <Text style={[styles.noticeTitle, dark && styles.textOnDark]}>{t.firstAddDoneTitle}</Text>
            <Text style={styles.noticeBody}>{t.firstAddDoneBody.replace('{add}', `+ ${t.add}`)}</Text>
          </View>
          <Pressable
            onPress={() => setFirstAddedClosed(true)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t.cancel}
          >
            <X size={16} color={theme.textMuted} />
          </Pressable>
        </View>
      )}

      {/* ── Split costs — this month's settle-up at a glance ── */}
      {hasShared && (
        <Pressable
          onPress={() => router.push('/settlement' as Href)}
          style={[styles.notice, { backgroundColor: dark ? theme.cardDark : theme.card }]}
          accessibilityRole="button"
        >
          <View style={styles.noticeIcon}>
            <Users size={18} color={theme.accent} />
          </View>
          <View style={styles.noticeMain}>
            <Text style={[styles.noticeTitle, dark && styles.textOnDark]}>{t.settlementTitle}</Text>
            <Text style={styles.noticeBody} numberOfLines={2}>
              {openTransfers.length === 0
                ? t.settlementAllSettled
                : openTransfers
                    .slice(0, 2)
                    .map(
                      (x) =>
                        `${personName(x.from, people, t.shareYou)} → ${personName(x.to, people, t.shareYou)} ${formatMoney(x.amount, x.currency)}`,
                    )
                    .join(' · ') + (openTransfers.length > 2 ? ' …' : '')}
            </Text>
          </View>
          <ChevronRight size={18} color={theme.textMuted} />
        </Pressable>
      )}

      {/* ── Split costs — where to start, until something is shared ── */}
      {!hasShared && !splitHintDismissed && subscriptions.some((s) => !s.isCancelled) && (
        <Pressable
          onPress={() => router.push('/settlement' as Href)}
          style={[styles.notice, { backgroundColor: dark ? theme.cardDark : theme.card }]}
          accessibilityRole="button"
        >
          <View style={styles.noticeIcon}>
            <Users size={18} color={theme.accent} />
          </View>
          <View style={styles.noticeMain}>
            <Text style={[styles.noticeTitle, dark && styles.textOnDark]}>{t.splitHintTitle}</Text>
            <Text style={styles.noticeBody} numberOfLines={2}>
              {t.splitHintBody}
            </Text>
          </View>
          <Pressable
            onPress={() => updateSettings({ splitHintDismissed: true })}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t.cancel}
          >
            <X size={16} color={theme.textMuted} />
          </Pressable>
        </Pressable>
      )}

      {/* ── Reminders off — the one setting retention depends on ── */}
      {showRemindersOff && (
        <Pressable
          onPress={onRemindersOffPress}
          style={[styles.notice, { backgroundColor: dark ? theme.cardDark : theme.card }]}
          accessibilityRole="button"
        >
          <View style={styles.noticeIcon}>
            <BellOff size={18} color={theme.accent} />
          </View>
          <View style={styles.noticeMain}>
            <Text style={[styles.noticeTitle, dark && styles.textOnDark]}>{t.remindersOffTitle}</Text>
            <Text style={styles.noticeBody}>{t.remindersOffBody}</Text>
          </View>
          <Text style={styles.noticeCta}>
            {notificationPermission === 'denied' ? t.openSettingsBtn : t.remindersOffCta}
          </Text>
        </Pressable>
      )}

      {/* ── Widget tip — a glanceable reason to think of Subslip without opening it ── */}
      {showWidgetTip && (
        <View style={[styles.notice, { backgroundColor: dark ? theme.cardDark : theme.card }]}>
          <View style={styles.noticeIcon}>
            <LayoutGrid size={18} color={theme.accent} />
          </View>
          <View style={styles.noticeMain}>
            <Text style={[styles.noticeTitle, dark && styles.textOnDark]}>{t.widgetTipTitle}</Text>
            <Text style={styles.noticeBody}>{t.widgetBody}</Text>
          </View>
          <Pressable
            onPress={dismissWidgetTip}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t.widgetTipDismiss}
          >
            <X size={16} color={theme.textMuted} />
          </Pressable>
        </View>
      )}

      {/* ── Sort chips — Apple configurator-option-chip style ── */}
      <View style={styles.sortRow}>
        {(
          [
            ['date', t.sortDate],
            ['cost', t.sortCost],
            ['alpha', t.sortAlpha],
          ] as [SortMode, string][]
        ).map(([m, label]) => (
          <Pressable
            key={m}
            onPress={() => setSort(m)}
            style={[
              styles.chip,
              { backgroundColor: dark ? theme.cardDark : theme.card },
              sort === m && styles.chipActive,
            ]}
          >
            <Text style={[styles.chipText, sort === m && styles.chipTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {/* ── Billing-cycle filter — monthly vs. yearly view ── */}
      <View style={styles.sortRow}>
        {(
          [
            ['all', t.filterAll],
            ['monthly', t.cycleMonthly],
            ['quarterly', t.cycleQuarterly],
            ['annual', t.cycleAnnual],
          ] as [CycleFilter, string][]
        ).map(([c, label]) => (
          <Pressable
            key={c}
            onPress={() => setCycleFilter(c)}
            style={[
              styles.chip,
              { backgroundColor: dark ? theme.cardDark : theme.card },
              cycleFilter === c && styles.chipActive,
            ]}
          >
            <Text style={[styles.chipText, cycleFilter === c && styles.chipTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {/* ── Empty state ── */}
      {visible.length === 0 ? (
        <View style={[styles.empty, { backgroundColor: dark ? theme.cardDark : theme.card }]}>
          <View style={styles.emptyIconBadge}>
            <PackageOpen size={26} color={theme.accent} strokeWidth={1.75} />
          </View>
          <Text style={[styles.emptyTitle, dark && styles.textOnDark]}>{t.emptyHomeTitle}</Text>
          <Text style={[styles.emptyBody]}>{t.emptyHomeBody}</Text>
          {active.length === 0 && (
            <View style={styles.emptyPopular}>
              <Text style={styles.emptyPopularLabel}>{t.popularServicesTitle}</Text>
              <PopularServicesGrid
                onPick={(service) => openService(service, 'empty_home')}
                variant={dark ? 'onLightDark' : 'onLight'}
              />
            </View>
          )}
          <Pressable style={styles.emptyCta} onPress={() => router.push('/add')}>
            <Text style={styles.emptyCtaText}>{active.length === 0 ? t.quickStartBrowse : t.addSub}</Text>
          </Pressable>
        </View>
      ) : (
        /* ── Subscription list — Apple store-utility-card style ── */
        sorted.map((s) => {
          const daysUntil = calendarDaysUntil(today, nextRelevantDate(s, today));
          const isDueSoon = daysUntil < 7 && daysUntil >= 0;
          return (
            <Pressable
              key={s.id}
              onPress={() => router.push(`/subscription/${s.id}` as Href)}
              style={[styles.row, { backgroundColor: dark ? theme.cardDark : theme.card }]}
            >
              {/* Revolut category accent strip */}
              <View style={[styles.rowAccent, { backgroundColor: categoryColor[s.category] }]} />

              <ServiceLogo service={s} size={40} />

              <View style={styles.rowMain}>
                <View style={styles.rowNameRow}>
                  <Text
                    style={[styles.rowName, dark && styles.textOnDark]}
                    numberOfLines={1}
                  >
                    {s.name}
                  </Text>
                  {isInTrial(s, today) && (
                    <View style={styles.trialBadge}>
                      <Text style={styles.trialBadgeText}>{t.freeTrialBadge}</Text>
                    </View>
                  )}
                  {isDueSoon && (
                    <View style={styles.dueBadge}>
                      <Text style={styles.dueBadgeText}>
                        {daysUntil === 0 ? t.dueToday : `${daysUntil}d`}
                      </Text>
                    </View>
                  )}
                </View>
                {/* Apple caption style */}
                <Text style={styles.rowMeta}>
                  {subscriptionStartedAt(s).toLocaleDateString(locale)} ·{' '}
                  {subMoney(s, (c) => dailyCost(s, c) * viewFactor(s)).own}{t.perDay}
                </Text>
              </View>

              <View style={styles.rowRight}>
                {(({ own, approx }) => (
                  <>
                    <Text style={[styles.rowCost, dark && styles.textOnDark]}>{own}</Text>
                    <Text style={styles.rowCostSub}>{approx ? `${approx}/mo` : '/mo'}</Text>
                  </>
                ))(subMoney(s, (c) => monthly(s, c) * viewFactor(s)))}
              </View>

              <Pressable
                onPress={(e) => { e.stopPropagation?.(); confirmDelete(s); }}
                hitSlop={12}
                style={styles.deleteBtn}
                accessibilityRole="button"
                accessibilityLabel={`${t.delete}: ${s.name}`}
              >
                <Trash2 size={15} color={theme.textMuted} />
              </Pressable>
            </Pressable>
          );
        })
      )}

      <TrialFollowUpModal />
      <NotificationPrimer />
      <ReceiptSheet visible={receiptOpen} onClose={() => setReceiptOpen(false)} />
      <RatePrompt />
      <TutorialModal visible={showWhatsNew} onClose={markWhatsNewSeen} mode="whatsNew" />
    </ScrollView>
  );
}

/* ─────────────────────────────────────────────────────────────────── Styles ── */
const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingTop: 58, paddingBottom: 32, gap: 10 },

  // Header — Apple sub-nav style
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 2,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: theme.accent,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  brandMarkImage: {
    width: '100%',
    height: '100%',
  },
  brand: {
    ...t_.displayMd,
    fontSize: 26,
    color: theme.text,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0,
    color: theme.accent,
    marginTop: 1,
  },
  textOnDark: { color: '#FFFFFF' },
  // Revolut button-primary (inverted: brand orange pill)
  addPill: {
    backgroundColor: theme.accent,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 9999,
  },
  addPillText: {
    ...t_.captionBold,
    color: '#FFFFFF',
    fontSize: 14,
  },

  // Hero — Revolut hero-band-dark adapted
  hero: {
    marginHorizontal: 20,
    borderRadius: 20,  // Revolut rounded.lg
    padding: 22,
    paddingBottom: 20,
  },
  // Revolut caption style
  heroLabelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  viewToggle: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 9999, padding: 2 },
  viewToggleItem: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 9999 },
  viewToggleItemActive: { backgroundColor: '#FFFFFF' },
  viewToggleText: { fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },
  viewToggleTextActive: { color: '#1D1D1F' },
  heroLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.5)',
  },
  // Revolut display-xl adapted for mobile: heroBalance scale
  heroValue: {
    ...t_.heroBalance,
    color: '#FFFFFF',
    marginTop: 6,
    marginBottom: 6,
  },
  heroMomRow: { minHeight: 14, marginBottom: 6 },
  heroStats: { flexDirection: 'row', alignItems: 'center' },
  heroStat: { flex: 1, alignItems: 'center' },
  // Apple caption: 13px/400
  heroStatLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.45)',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  // Revolut body-md-bold
  heroStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginTop: 3,
  },
  // Revolut hairline-dark
  heroDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },

  receiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 9999,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  receiptBtnText: { ...t_.captionBold, color: '#FFFFFF' },

  // Sort — Apple configurator-option-chip
  sortRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 20 },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 9999,  // Revolut rounded.full
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  chipActive: { backgroundColor: theme.accent },
  chipText: { ...t_.captionBold, color: theme.textMuted },
  chipTextActive: { color: '#FFFFFF' },

  // Rows — Apple store-utility-card + Revolut feature-card-dark
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    borderRadius: 18,  // Apple rounded.lg
    padding: 14,
    paddingLeft: 0,
    overflow: 'hidden',
    // Apple: hairline border instead of shadow
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.07)',
  },
  rowAccent: { width: 3.5, alignSelf: 'stretch', borderRadius: 2 },
  rowMain: { flex: 1, gap: 2 },
  rowNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  // Apple body-strong: 17px/600
  rowName: { ...t_.labelStrong, color: theme.text, flex: 1 },
  // Apple caption: 13px/400
  rowMeta: { ...t_.caption, color: theme.textMuted },
  rowRight: { alignItems: 'flex-end', gap: 1 },
  // Revolut heading-sm adapted
  rowCost: { fontSize: 17, fontWeight: '700', letterSpacing: -0.3, color: theme.text },
  rowCostSub: { ...t_.caption, color: theme.textMuted },
  dueBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  dueBadgeText: { fontSize: 10, fontWeight: '700', color: '#FFF' },
  trialBadge: {
    backgroundColor: theme.accent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  trialBadgeText: { fontSize: 10, fontWeight: '700', color: '#FFF' },
  deleteBtn: { padding: 4, marginLeft: 2 },

  // Empty
  empty: {
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    borderRadius: 18,
    padding: 32,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.border,
  },
  emptyIconBadge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: theme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { ...t_.sectionHead, color: theme.text },
  emptyBody: { ...t_.body, color: theme.textMuted, textAlign: 'center' },
  emptyCta: {
    marginTop: 6,
    backgroundColor: theme.accent,
    paddingVertical: 13,
    paddingHorizontal: 28,
    borderRadius: 9999,  // Revolut pill
  },
  emptyCtaText: { ...t_.button, color: '#FFF' },
  emptyPopular: { alignSelf: 'stretch', gap: 10, marginTop: 6 },
  emptyPopularLabel: { ...t_.captionBold, color: theme.textMuted, textAlign: 'center' },

  // Notices — reminders off, widget tip
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 20,
    borderRadius: 18,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.07)',
  },
  noticeIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: theme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeMain: { flex: 1, gap: 2 },
  noticeTitle: { ...t_.captionBold, fontSize: 14, color: theme.text },
  noticeBody: { ...t_.caption, color: theme.textMuted },
  noticeCta: { ...t_.captionBold, color: theme.accent },
});
