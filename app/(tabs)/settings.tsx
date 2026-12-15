import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { Href, router } from 'expo-router';
import { GraduationCap, LayoutGrid, MessageSquare, Share2, ShieldCheck } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, useColorScheme, View } from 'react-native';
import { FeedbackModal } from '@/components/FeedbackModal';
import { describePayday, PaydaySheet } from '@/components/PaydaySheet';
import { ShareSummarySheet } from '@/components/ShareSummarySheet';
import { TutorialModal } from '@/components/TutorialModal';
import { useSubTrack } from '@/context/SubTrackContext';
import { theme } from '@/constants/theme';
import { LANGUAGE_NAMES } from '@/i18n/strings';
import { Language, LANGUAGES, VatMode } from '@/types/subscription';
import { CURRENCIES, CurrencyCode } from '@/utils/currency';
import { track } from '@/utils/analytics';
import { proPriceSummary } from '@/utils/proPricing';
import { getScheduledReminderSummary, sendTestNotification } from '@/utils/notifications';
import { widgetDiagnostics } from '@/utils/widget';
import { BUNDLED_PRICE_LIST_DATE } from '@/utils/priceList';

export default function SettingsScreen() {
  const {
    t,
    language,
    vatMode,
    currency,
    reminderDays,
    isPro,
    locale,
    updateSettings,
    changeCurrency,
    exportCsv,
    exportBackup,
    importBackup,
    resetAllData,
    notificationPermission,
    enableNotifications,
    proPriceOptions,
    themeMode,
    payday,
    tomorrowSummary,
    people,
    priceListUpdatedAt,
  } = useSubTrack();
  const [paydayOpen, setPaydayOpen] = useState(false);
  const dark = useColorScheme() === 'dark';
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  // Test notification: confirm the tap right away (it takes a few seconds to arrive) and ignore
  // repeat taps until it has had time to show up.
  const [testSentAt, setTestSentAt] = useState<number | null>(null);
  useEffect(() => {
    if (testSentAt === null) return;
    const timer = setTimeout(() => setTestSentAt(null), 8000);
    return () => clearTimeout(timer);
  }, [testSentAt]);
  const sendTest = () => {
    if (testSentAt !== null) return;
    setTestSentAt(Date.now());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    sendTestNotification(t).catch(() => {});
  };
  const [shareOpen, setShareOpen] = useState(false);
  // What the OS actually has queued, so "are my reminders coming?" has a visible answer.
  const [queued, setQueued] = useState<{ count: number; next: Date | null } | null>(null);
  useEffect(() => {
    if (notificationPermission !== 'granted') return;
    getScheduledReminderSummary().then(setQueued).catch(() => {});
  }, [notificationPermission, reminderDays]);
  // Storefront-localized, straight from the store. Null until the offering loads, or forever in
  // Expo Go / on a device with no store access — the blurb alone still reads fine without it.
  const priceSummary = proPriceSummary(proPriceOptions, t);
  // Recomputed on every render so it reflects the container as it is right now, not at mount.
  const widgetDiag = widgetDiagnostics();
  const widgetStatusText =
    widgetDiag.state === 'ok'
      ? t.widgetDiagOk
          .replace('{total}', widgetDiag.monthTotal ?? '')
          .replace('{n}', String(widgetDiag.upcomingCount ?? 0))
      : widgetDiag.state === 'missing'
        ? t.widgetDiagMissing
        : widgetDiag.state === 'unreachable'
          ? t.widgetDiagUnreachable
          : t.widgetDiagEmpty;

  const onNotificationsPress = () => {
    if (notificationPermission === 'denied') {
      Linking.openSettings();
    } else if (notificationPermission === 'undetermined') {
      enableNotifications();
    }
  };

  const requirePro = (action: () => void) => {
    if (!isPro) {
      router.push({ pathname: '/paywall', params: { source: 'settings' } });
      return;
    }
    action();
  };

  // Full currency choice is a Pro perk; everyone else can still toggle between the two most
  // common ones, but picking anything further sends them to the same upsell as any other
  // Pro-gated row instead of silently doing nothing.
  const onCurrencyPress = async (code: CurrencyCode) => {
    const result = await changeCurrency(code);
    if (result === 'requires-pro') {
      router.push({ pathname: '/paywall', params: { source: 'settings' } });
    } else if (result === 'rates-unavailable') {
      Alert.alert(t.currencyChangeFailedTitle, t.currencyChangeFailedBody);
    }
  };

  const onRestore = () =>
    requirePro(async () => {
      const result = await importBackup();
      if (result === 'success') Alert.alert(t.restoreSuccess);
      else if (result === 'invalid') Alert.alert(t.restoreInvalid);
    });

  const onReset = () => {
    Alert.alert(t.resetConfirmTitle, t.resetConfirmMessage, [
      { text: t.cancel, style: 'cancel' },
      { text: t.resetData, style: 'destructive', onPress: resetAllData },
    ]);
  };

  const vatLabels: Record<VatMode, string> = {
    de: t.vatDe,
    fr: t.vatFr,
    none: t.vatNone,
  };

  const reminderLabel = (d: 0 | 1 | 3 | 7) =>
    d === 0 ? t.reminderOff : `${d} ${t.reminderDaysBefore}`;

  const bg = dark ? theme.creamDark : theme.cream;
  const cardBg = dark ? theme.cardDark : '#FFFFFF';
  const textCol = dark ? '#F5EDE8' : theme.text;
  const mutedCol = dark ? '#9CA3AF' : theme.textMuted;

  return (
    <>
      <ScrollView
        style={[styles.screen, { backgroundColor: bg }]}
        contentContainerStyle={styles.content}
      >
        <Text style={[styles.title, { color: textCol }]}>{t.settings}</Text>

        {/* Privacy */}
        <View style={[styles.shield, { backgroundColor: dark ? '#1E2A1A' : theme.accentSoft }]}>
          <ShieldCheck color={theme.accent} size={26} />
          <Text style={[styles.shieldTitle, { color: textCol }]}>{t.dataPrivacy}</Text>
          <Text style={[styles.shieldText, { color: mutedCol }]}>{t.privacy}</Text>
        </View>

        {/* Language */}
        <SettingGroup title={t.language} dark={dark}>
          {LANGUAGES.map((l) => (
            <Pill
              key={l}
              label={LANGUAGE_NAMES[l]}
              active={language === l}
              onPress={() => updateSettings({ language: l })}
              dark={dark}
            />
          ))}
        </SettingGroup>

        {/* Appearance — follow the phone, or pin light/dark */}
        <SettingGroup title={t.appearance} dark={dark}>
          {(
            [
              ['system', t.themeSystem],
              ['light', t.themeLight],
              ['dark', t.themeDark],
            ] as const
          ).map(([mode, label]) => (
            <Pill
              key={mode}
              label={label}
              active={themeMode === mode}
              onPress={() => {
                track.themeChanged(mode);
                updateSettings({ themeMode: mode });
              }}
              dark={dark}
            />
          ))}
        </SettingGroup>

        {/* VAT */}
        <SettingGroup title={t.vat} dark={dark}>
          {(['de', 'fr', 'none'] as VatMode[]).map((v) => (
            <Pill
              key={v}
              label={vatLabels[v]}
              active={vatMode === v}
              onPress={() => updateSettings({ vatMode: v })}
              dark={dark}
            />
          ))}
        </SettingGroup>

        {/* Currency — the full list is a Pro perk; everyone else only gets EUR/USD */}
        <SettingGroup title={t.currency} dark={dark}>
          {CURRENCIES.map((c) => {
            // Don't flag the currency already in use as "Pro" — e.g. a non-Pro device that
            // auto-detected JPY as its default shouldn't see its own active currency locked.
            const locked = !isPro && c.code !== currency && c.code !== 'EUR' && c.code !== 'USD';
            return (
              <Pill
                key={c.code}
                label={locked ? `${c.symbol} ${c.code} · Pro` : `${c.symbol} ${c.code}`}
                active={currency === c.code}
                onPress={() => onCurrencyPress(c.code)}
                dark={dark}
              />
            );
          })}
        </SettingGroup>

        {/* Reminders */}
        <SettingGroup title={t.reminders} dark={dark}>
          {([0, 1, 3, 7] as const).map((d) => (
            <Pill
              key={d}
              label={reminderLabel(d)}
              active={reminderDays === d}
              onPress={() => updateSettings({ reminderDays: d })}
              dark={dark}
            />
          ))}
        </SettingGroup>

        {/* Notification permission status */}
        <Pressable
          style={[styles.row, { backgroundColor: cardBg }]}
          onPress={onNotificationsPress}
          disabled={notificationPermission === 'granted' || notificationPermission === 'unsupported'}
        >
          <Text style={[styles.rowText, { color: textCol }]}>{t.notificationsLabel}</Text>
          {notificationPermission === 'granted' ? (
            <Text style={styles.notificationsOnText}>{t.notificationsOn}</Text>
          ) : (
            <Text style={styles.notificationsOffText}>
              {notificationPermission === 'denied' ? t.openSettingsBtn : t.enableNotificationsBtn}
            </Text>
          )}
        </Pressable>
        {notificationPermission === 'granted' && reminderDays > 0 && (
          <View style={[styles.reminderStatus, { backgroundColor: cardBg }]}>
            <Text style={[styles.reminderStatusText, { color: textCol }]}>
              {queued?.next
                ? t.nextReminderLine
                    .replace('{date}', queued.next.toLocaleDateString(locale, { day: 'numeric', month: 'short' }))
                    .replace('{n}', String(queued.count))
                : t.noRemindersScheduled}
            </Text>
            <Pressable
              onPress={sendTest}
              disabled={testSentAt !== null}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityState={{ disabled: testSentAt !== null }}
            >
              <Text style={[styles.notificationsOffText, testSentAt !== null && styles.testSent]}>
                {testSentAt !== null ? `✓ ${t.testNotificationSent}` : t.testNotificationBtn}
              </Text>
            </Pressable>
          </View>
        )}

        {/* Evening-before summary */}
        {reminderDays > 0 && (
          <View style={[styles.reminderStatus, { backgroundColor: cardBg }]}>
            <View style={styles.switchRow}>
              <Text style={[styles.rowText, styles.flex, { color: textCol }]}>{t.tomorrowSummaryLabel}</Text>
              <Switch
                value={tomorrowSummary}
                onValueChange={(v) => updateSettings({ tomorrowSummary: v })}
                trackColor={{ true: theme.accent, false: undefined }}
              />
            </View>
            <Text style={[styles.reminderStatusText, { color: textCol }]}>{t.tomorrowSummaryHint}</Text>
          </View>
        )}

        {/* Money: payday and split costs */}
        <View style={styles.group}>
          <View style={styles.rowStack}>
            <Pressable style={[styles.row, { backgroundColor: cardBg }]} onPress={() => setPaydayOpen(true)}>
              <Text style={[styles.rowText, { color: textCol }]}>{t.paydayTitle}</Text>
              <Text style={styles.notificationsOffText} numberOfLines={1}>
                {describePayday(payday, t, locale)}
              </Text>
            </Pressable>
            <Pressable style={[styles.row, { backgroundColor: cardBg }]} onPress={() => router.push('/settlement' as Href)}>
              <Text style={[styles.rowText, { color: textCol }]}>{t.settlementTitle}</Text>
              <Text style={styles.notificationsOffText}>{people.length > 0 ? String(people.length) : '→'}</Text>
            </Pressable>
          </View>
          <Text style={[styles.reminderStatusText, { color: textCol }]}>
            {t.priceListCheckedLine.replace(
              '{date}',
              new Date(`${priceListUpdatedAt ?? BUNDLED_PRICE_LIST_DATE}T12:00:00`).toLocaleDateString(locale, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              }),
            )}
          </Text>
        </View>
        <PaydaySheet visible={paydayOpen} onClose={() => setPaydayOpen(false)} />

        {/* Data (Pro) */}
        <View style={styles.group}>
          <View style={styles.rowStack}>
            <Pressable style={[styles.row, { backgroundColor: cardBg }]} onPress={() => requirePro(exportCsv)}>
              <Text style={[styles.rowText, { color: textCol }]}>{t.export} · Pro</Text>
              <Text style={styles.badge}>CSV</Text>
            </Pressable>
            <Pressable style={[styles.row, { backgroundColor: cardBg }]} onPress={() => requirePro(exportBackup)}>
              <Text style={[styles.rowText, { color: textCol }]}>{t.backupData} · Pro</Text>
              <Text style={styles.badge}>JSON</Text>
            </Pressable>
            <Pressable style={[styles.row, { backgroundColor: cardBg }]} onPress={onRestore}>
              <Text style={[styles.rowText, { color: textCol }]}>{t.restoreData} · Pro</Text>
            </Pressable>
            <Pressable style={[styles.row, { backgroundColor: cardBg }]} onPress={onReset}>
              <Text style={[styles.rowText, styles.dangerText]}>{t.resetData}</Text>
            </Pressable>
          </View>
        </View>

        {/* Pro */}
        {isPro ? (
          <Pressable style={styles.pro} onPress={() => router.push({ pathname: '/paywall', params: { source: 'settings' } })}>
            <Text style={styles.proTitle}>{t.paywallActiveTitle}</Text>
            <Text style={styles.proText}>{t.paywallActiveBody}</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.pro} onPress={() => router.push({ pathname: '/paywall', params: { source: 'settings' } })}>
            <Text style={styles.proTitle}>Subslip Pro</Text>
            <Text style={styles.proText}>
              {priceSummary ? `${priceSummary} · ${t.proBlurb}` : t.proBlurb}
            </Text>
          </Pressable>
        )}

        {/* Manage / cancel subscription — Apple requires this be easy to find regardless of Pro status */}
        <Pressable
          style={[styles.row, { backgroundColor: cardBg }]}
          onPress={() => Linking.openURL('itms-apps://apps.apple.com/account/subscriptions').catch(() => {})}
        >
          <Text style={[styles.rowText, { color: textCol }]}>{t.manageSubscription}</Text>
          <Text style={{ color: theme.textMuted, fontSize: 18 }}>›</Text>
        </Pressable>

        {/* Share a summary — also offered at the end of a check-in */}
        <Pressable
          style={[styles.feedbackBtn, { backgroundColor: cardBg }]}
          onPress={() => setShareOpen(true)}
        >
          <Share2 size={20} color={theme.accent} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.feedbackTitle, { color: textCol }]}>{t.share}</Text>
            <Text style={[styles.feedbackSub, { color: mutedCol }]}>{t.shareSubtitle}</Text>
          </View>
          <Text style={{ color: theme.textMuted, fontSize: 18 }}>›</Text>
        </Pressable>

        {/* Widget — iOS only; there's no Android widget target in this build.
            The status line turns an invisible failure ("the widget just shows dashes") into
            something reportable: it says whether the bridge exists, whether the App Group is
            reachable, and what the app last wrote there. */}
        {Platform.OS === 'ios' && (
          <View style={[styles.feedbackBtn, { backgroundColor: cardBg }]}>
            <LayoutGrid size={20} color={theme.accent} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.feedbackTitle, { color: textCol }]}>{t.widgetTitle}</Text>
              <Text style={[styles.feedbackSub, { color: mutedCol }]}>{t.widgetBody}</Text>
              <Text style={[styles.feedbackSub, { color: widgetDiag.state === 'ok' ? theme.success : '#D64545' }]}>
                {t.widgetDiagLabel}: {widgetStatusText}
              </Text>
            </View>
          </View>
        )}

        {/* Tutorial */}
        <Pressable
          style={[styles.feedbackBtn, { backgroundColor: cardBg }]}
          onPress={() => setTutorialOpen(true)}
        >
          <GraduationCap size={20} color={theme.accent} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.feedbackTitle, { color: textCol }]}>{t.viewTutorial}</Text>
          </View>
          <Text style={{ color: theme.textMuted, fontSize: 18 }}>›</Text>
        </Pressable>

        {/* Feedback */}
        <Pressable
          style={[styles.feedbackBtn, { backgroundColor: cardBg }]}
          onPress={() => setFeedbackOpen(true)}
        >
          <MessageSquare size={20} color={theme.accent} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.feedbackTitle, { color: textCol }]}>
              {feedbackLabel(language)}
            </Text>
            <Text style={[styles.feedbackSub, { color: mutedCol }]}>
              {feedbackSub(language)}
            </Text>
          </View>
          <Text style={{ color: theme.textMuted, fontSize: 18 }}>›</Text>
        </Pressable>

        <Text style={[styles.version, { color: mutedCol }]}>
          {t.version} {Constants.expoConfig?.version ?? ''}
        </Text>
      </ScrollView>

      <FeedbackModal visible={feedbackOpen} onClose={() => setFeedbackOpen(false)} locale={locale} />
      <TutorialModal visible={tutorialOpen} onClose={() => setTutorialOpen(false)} />
      <ShareSummarySheet visible={shareOpen} onClose={() => setShareOpen(false)} source="settings" />
    </>
  );
}

function feedbackLabel(lang: Language): string {
  const map: Record<Language, string> = {
    de: 'Feedback senden',
    fr: 'Envoyer un avis',
    es: 'Enviar opinión',
    en: 'Send feedback',
    it: 'Invia feedback',
    pt: 'Enviar feedback',
    nl: 'Feedback sturen',
    sv: 'Skicka feedback',
    da: 'Send feedback',
    nb: 'Send tilbakemelding',
    fi: 'Lähetä palautetta',
    pl: 'Wyślij opinię',
    cs: 'Odeslat zpětnou vazbu',
    tr: 'Geri bildirim gönder',
    ru: 'Отправить отзыв',
    uk: 'Надіслати відгук',
    ja: 'フィードバックを送る',
    ko: '피드백 보내기',
    'zh-Hans': '发送反馈',
    'zh-Hant': '傳送意見回饋',
  };
  return map[lang] ?? map.en;
}

function feedbackSub(lang: Language): string {
  const map: Record<Language, string> = {
    de: 'Hilf uns, Subslip zu verbessern',
    fr: 'Aidez-nous à améliorer Subslip',
    es: 'Ayúdanos a mejorar Subslip',
    en: 'Help us improve Subslip',
    it: 'Aiutaci a migliorare Subslip',
    pt: 'Ajude a melhorar o Subslip',
    nl: 'Help ons Subslip te verbeteren',
    sv: 'Hjälp oss att förbättra Subslip',
    da: 'Hjælp os med at forbedre Subslip',
    nb: 'Hjelp oss å gjøre Subslip bedre',
    fi: 'Auta meitä parantamaan SubslipiÃ¤',
    pl: 'Pomóż nam ulepszyć Subslip',
    cs: 'Pomozte nám vylepšit Subslip',
    tr: 'Subslip’i geliştirmemize yardım et',
    ru: 'Помогите улучшить Subslip',
    uk: 'Допоможіть покращити Subslip',
    ja: 'Subslipの改善にご協力ください',
    ko: 'Subslip 개선에 도움을 주세요',
    'zh-Hans': '帮助我们改进 Subslip',
    'zh-Hant': '協助我們改善 Subslip',
  };
  return map[lang] ?? map.en;
}

function SettingGroup({
  title,
  children,
  dark,
}: {
  title: string;
  children: React.ReactNode;
  dark: boolean;
}) {
  return (
    <View style={styles.group}>
      <Text style={[styles.groupTitle, dark && { color: theme.accentMuted }]}>{title}</Text>
      <View style={styles.wrap}>{children}</View>
    </View>
  );
}

function Pill({
  label,
  active,
  onPress,
  dark,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  dark: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.pill,
        { backgroundColor: dark ? theme.cardDark : '#FFFFFF' },
        active && styles.pillActive,
      ]}
    >
      <Text style={[styles.pillText, { color: dark ? '#9CA3AF' : theme.textMuted }, active && styles.pillTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingTop: 62, gap: 16, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  shield: { borderRadius: 20, padding: 18, gap: 8 },
  shieldTitle: { fontSize: 17, fontWeight: '700' },
  shieldText: { lineHeight: 22, fontWeight: '500' },
  group: { gap: 10 },
  groupTitle: { fontSize: 13, fontWeight: '600', color: theme.accent, textTransform: 'uppercase', letterSpacing: 0.4 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999 },
  pillActive: { backgroundColor: theme.accent },
  pillText: { fontWeight: '600' },
  pillTextActive: { color: '#fff' },
  row: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowStack: { gap: 10 },
  rowText: { fontWeight: '600' },
  dangerText: { color: '#D64545' },
  notificationsOnText: { color: theme.success, fontWeight: '700' },
  notificationsOffText: { color: theme.accent, fontWeight: '700' },
  testSent: { color: theme.success },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1 },
  reminderStatus: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, marginTop: 8, gap: 8 },
  reminderStatusText: { fontSize: 13, opacity: 0.75 },
  badge: {
    backgroundColor: theme.accentSoft,
    color: theme.accent,
    fontWeight: '700',
    padding: 8,
    borderRadius: 10,
    overflow: 'hidden',
  },
  pro: { backgroundColor: theme.text, borderRadius: 18, padding: 18 },
  proTitle: { color: '#fff', fontSize: 17, fontWeight: '700' },
  proText: { color: '#C4B8B0', marginTop: 6, lineHeight: 20 },
  feedbackBtn: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  feedbackTitle: { fontWeight: '700', fontSize: 15 },
  feedbackSub: { fontSize: 13, marginTop: 2 },
  version: { textAlign: 'center', fontWeight: '500' },
});
