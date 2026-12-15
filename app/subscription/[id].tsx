import { Href, router, useLocalSearchParams } from 'expo-router';
import { CreditCard, ExternalLink, Globe, Sparkles, Trash2, Users } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { BillingDatePicker } from '@/components/BillingDatePicker';
import { ServiceLogo } from '@/components/ServiceLogo';
import { ShareSheet } from '@/components/ShareSheet';
import { methodTypeLabel } from '@/components/UpcomingCard';
import { useSubTrack } from '@/context/SubTrackContext';
import { useKeyboardScroll } from '@/hooks/useKeyboardScroll';
import { AlternativeKind, ALTERNATIVES } from '@/data/alternatives';
import { theme } from '@/constants/theme';
import { track } from '@/utils/analytics';
import { BillingCycle, PaymentMethodType, ServicePlan } from '@/types/subscription';
import { convertAmount, formatMoney, roundForCurrency } from '@/utils/currency';
import { listPriceIn } from '@/utils/priceList';
import { billingCurrency, effectivePayer, isShared, myShareRatio, personName, splitAmount } from '@/utils/split';
import { lifetimeSpend } from '@/utils/insights';
import {
  computeNextBillingFromStart,
  dailyCost,
  isInTrial,
  monthly,
  subscriptionStartedAt,
  yearly,
} from '@/utils/subscription';

export default function SubscriptionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    t,
    locale,
    currency,
    subscriptions,
    presetServices,
    updateSubscription,
    removeSubscription,
    convert,
    priceHikes,
    applyPriceHike,
    catalogPrice,
    exchangeRates,
    people,
    subMoney,
  } = useSubTrack();
  const dark = useColorScheme() === 'dark';
  const kb = useKeyboardScroll();
  const sub = subscriptions.find((s) => s.id === id);

  const [editingPlan, setEditingPlan] = useState(false);
  const [customPrice, setCustomPrice] = useState('');
  const [planEffective, setPlanEffective] = useState(() => new Date());
  const [shareOpen, setShareOpen] = useState(false);
  const [methodLabel, setMethodLabel] = useState(sub?.paymentMethod?.label ?? '');
  const subMethodLabel = sub?.paymentMethod?.label ?? '';
  useEffect(() => setMethodLabel(subMethodLabel), [subMethodLabel]);
  // Going back with the keyboard still up doesn't always blur the field: save what was typed
  // when the screen closes, too.
  const pendingLabel = useRef<{ typed: string; saved: string; type: PaymentMethodType } | null>(null);
  pendingLabel.current = sub
    ? { typed: methodLabel.trim(), saved: subMethodLabel, type: sub.paymentMethod?.type ?? 'card' }
    : null;
  useEffect(
    () => () => {
      const p = pendingLabel.current;
      if (!p || !id || p.typed === p.saved) return;
      updateSubscription(id, { paymentMethod: p.typed ? { label: p.typed, type: p.type } : undefined });
    },
    // Runs on leaving the screen only; the ref carries the latest values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  if (!sub) {
    return (
      <View style={[styles.screen, dark && styles.dark]}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <Text style={[styles.missing, dark && styles.textLight]}>—</Text>
      </View>
    );
  }

  const presetId = sub.id.replace(/-\d+$/, '');
  const preset = presetServices.find((p) => p.id === presetId);
  // The catalogue's plans carry current prices (and member limits); the copy saved on the
  // subscription is only a fallback for services no longer in the catalogue.
  const plans = preset?.plans?.length ? preset.plans : sub.plans ?? [];
  const billedIn = billingCurrency(sub, currency);

  /**
   * A plan's price in the currency this subscription is billed in. The published price for that
   * market when there is one (`exact`), otherwise the euro price converted and rounded.
   */
  const priceFor = (plan: ServicePlan): { amount: number; exact: boolean } => {
    const list = listPriceIn(plan, billedIn);
    if (list !== null) return { amount: list, exact: true };
    if (!sub.currency) {
      const c = catalogPrice(plan.price, plan.prices);
      if (c.currency === billedIn) return { amount: c.amount, exact: false };
    }
    if (exchangeRates?.[billedIn] && exchangeRates?.EUR) {
      return { amount: roundForCurrency(convertAmount(plan.price, 'EUR', billedIn, exchangeRates), billedIn), exact: false };
    }
    return { amount: plan.price, exact: false };
  };
  const cancelUrl = sub.cancelUrl ?? preset?.cancelUrl;

  const openCancel = () => {
    if (!cancelUrl) return;
    track.cancelPageOpened(sub.name);
    Linking.openURL(cancelUrl).catch(() => {});
  };

  const confirmDelete = () => {
    Alert.alert(t.deleteTitle, t.deleteMessage.replace('{name}', sub.name), [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.delete,
        style: 'destructive',
        onPress: () => {
          removeSubscription(sub.id);
          router.replace('/');
        },
      },
    ]);
  };

  const applyPlan = (plan: ServicePlan | null, priceOverride?: number) => {
    const priced = plan ? priceFor(plan) : null;
    const amount = priceOverride ?? priced?.amount;
    if (amount === undefined || Number.isNaN(amount)) return;
    const effective = planEffective.toISOString();
    updateSubscription(sub.id, {
      defaultPrice: amount,
      billingCycle: plan?.billingCycle ?? sub.billingCycle,
      planName: plan?.name ?? t.customPlan,
      customPrice: !plan,
      listPrice: plan && priced?.exact ? { currency: billedIn, amount: priced.amount } : undefined,
      priceFromFx: false,
      planChangedAt: effective,
      nextBillingDate: computeNextBillingFromStart(
        subscriptionStartedAt(sub),
        plan?.billingCycle ?? sub.billingCycle,
      ).toISOString(),
    });
    track.planChanged({ name: sub.name, plan: plan?.name ?? t.customPlan, price: amount });
    setEditingPlan(false);
  };

  const started = subscriptionStartedAt(sub);
  const money = (n: number) => formatMoney(n, currency);
  const paidSoFar = lifetimeSpend(sub, convert);
  const hike = priceHikes.find((h) => h.subscription.id === sub.id);
  const alternatives = ALTERNATIVES[presetId] ?? [];
  const shared = isShared(sub);
  const split = shared ? splitAmount(sub.defaultPrice, billedIn, sub.share!) : null;
  const splitParts = split?.ok ? split.parts : null;

  const saveMethodLabel = () => {
    const label = methodLabel.trim();
    if (label === (sub.paymentMethod?.label ?? '')) return;
    updateSubscription(sub.id, {
      paymentMethod: label ? { label, type: sub.paymentMethod?.type ?? 'card' } : undefined,
    });
  };
  const setMethodType = (type: PaymentMethodType) => {
    const label = methodLabel.trim() || sub.paymentMethod?.label || '';
    if (!label) {
      // A type without a name would be an unnamed bucket; ask for the label first.
      Alert.alert(t.paymentMethodTitle, t.paymentMethodNeedsLabel);
      return;
    }
    updateSubscription(sub.id, { paymentMethod: { label, type } });
  };
  const altLabel: Record<AlternativeKind, string> = {
    free: t.altFree,
    freeTier: t.altFreeTier,
    library: t.altLibrary,
    family: t.altFamily,
    cheaper: t.altCheaper,
  };

  return (
    <ScrollView style={[styles.screen, dark && styles.dark]} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" ref={kb.ref} automaticallyAdjustKeyboardInsets keyboardDismissMode="interactive">
      <Pressable
        onPress={() => router.back()}
        style={styles.back}
        accessibilityRole="button"
        accessibilityLabel={t.back}
      >
        <Text style={[styles.backText, dark && styles.textLight]}>←</Text>
      </Pressable>
      <Text style={[styles.pageTitle, dark && styles.textLight]}>{t.subscriptionDetail}</Text>

      <View style={[styles.hero, dark && styles.cardDark]}>
        <ServiceLogo service={sub} size={56} />
        <Text style={[styles.name, dark && styles.textLight]}>{sub.name}</Text>
        {sub.planName && <Text style={styles.planName}>{sub.planName}</Text>}
      </View>

      <View style={[styles.card, dark && styles.cardDark]}>
        <Row label={t.contractStart} value={started.toLocaleDateString(locale)} dark={dark} />
        {isInTrial(sub) && (
          <Row
            label={t.freeTrialEndsLabel}
            value={new Date(sub.trialEndsAt as string).toLocaleDateString(locale)}
            dark={dark}
          />
        )}
        <Row label={t.dailyCostLabel} {...subMoney(sub, (c) => dailyCost(sub, c))} suffix={t.perDay} dark={dark} />
        <Row label={t.monthlyCostLabel} {...subMoney(sub, (c) => monthly(sub, c))} dark={dark} />
        <Row label={t.yearlyCostLabel} {...subMoney(sub, (c) => yearly(sub, c))} dark={dark} />
        {shared && (
          <Row
            label={t.myShareMonthlyLabel}
            {...subMoney(sub, (c) => monthly(sub, c) * myShareRatio(sub, currency))}
            dark={dark}
          />
        )}
        {paidSoFar > 0 && <Row label={t.lifetimeLabel} {...subMoney(sub, (c) => lifetimeSpend(sub, c))} dark={dark} />}
        {sub.planChangedAt && (
          <Row
            label={t.planEffectiveDate}
            value={new Date(sub.planChangedAt).toLocaleDateString(locale)}
            dark={dark}
          />
        )}
      </View>

      {hike && (
        <Pressable style={styles.hikeBox} onPress={() => applyPriceHike(hike)} accessibilityRole="button">
          <Text style={styles.hikeText}>
            {t.hikeCardTitle} ·{' '}
            {t.hikeLine
              .replace('{name}', sub.name)
              .replace('{old}', formatMoney(hike.trackedPrice, hike.currency))
              .replace('{new}', formatMoney(hike.currentPrice, hike.currency))
              .replace('{pct}', String(hike.pct))}
          </Text>
          <Text style={styles.hikeCta}>{t.hikeUpdate} →</Text>
        </Pressable>
      )}

      <View style={[styles.card, dark && styles.cardDark]}>
        <View style={styles.altHeader}>
          <Users size={16} color={theme.accent} />
          <Text style={[styles.sectionTitle, dark && styles.textLight]}>{t.shareSectionTitle}</Text>
        </View>
        {shared && splitParts ? (
          <>
            {splitParts.map((p) => (
              <View key={p.id} style={styles.splitRow}>
                <Text style={[styles.splitName, dark && styles.textLight]} numberOfLines={1}>
                  {personName(p.id, people, t.shareYou)}
                  {p.id === effectivePayer(sub.share!) ? ` · ${t.sharePaysBill}` : ''}
                </Text>
                <Text style={[styles.splitAmount, dark && styles.textLight]}>{formatMoney(p.amount, billedIn)}</Text>
              </View>
            ))}
          </>
        ) : shared ? (
          // The fixed amounts or percentages no longer fit the bill (e.g. after a cheaper plan).
          <Text style={[styles.cancelNoticeText, styles.splitInvalid]}>{t.shareOver}</Text>
        ) : (
          <Text style={styles.cancelNoticeText}>{t.shareNotShared}</Text>
        )}
        <View style={styles.inlineActions}>
          <Pressable onPress={() => setShareOpen(true)} accessibilityRole="button">
            <Text style={styles.hikeCta}>{shared ? t.shareEdit : t.shareStart} →</Text>
          </Pressable>
          {shared && (
            <Pressable onPress={() => router.push('/settlement' as Href)} accessibilityRole="button">
              <Text style={styles.hikeCta}>{t.settlementTitle} →</Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={[styles.card, dark && styles.cardDark]}>
        <View style={styles.altHeader}>
          <CreditCard size={16} color={theme.accent} />
          <Text style={[styles.sectionTitle, dark && styles.textLight]}>{t.paymentMethodTitle}</Text>
        </View>
        <TextInput onFocus={kb.onInputFocus}
          value={methodLabel}
          onChangeText={setMethodLabel}
          onEndEditing={saveMethodLabel}
          onBlur={saveMethodLabel}
          placeholder={t.paymentMethodPlaceholder}
          placeholderTextColor={theme.textMuted}
          maxLength={40}
          returnKeyType="done"
          style={[styles.input, dark && styles.inputDark]}
        />
        <View style={styles.chipRow}>
          {(['card', 'bank', 'wallet', 'other'] as PaymentMethodType[]).map((type) => {
            const active = sub.paymentMethod?.type === type;
            return (
              <Pressable
                key={type}
                onPress={() => setMethodType(type)}
                style={[styles.chip, active && styles.chipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{methodTypeLabel(type, t)}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {sub.note && (
        <View style={[styles.card, dark && styles.cardDark]}>
          <Text style={[styles.rowLabel, dark && styles.mutedLight]}>{t.note}</Text>
          <Text style={[styles.noteText, dark && styles.textLight]}>{sub.note}</Text>
        </View>
      )}

      {cancelUrl ? (
        <Pressable style={styles.cancelBtn} onPress={openCancel}>
          <ExternalLink size={18} color={theme.accent} />
          <Text style={styles.cancelBtnText}>{t.openCancelPage}</Text>
        </Pressable>
      ) : (
        <View style={styles.cancelNotice}>
          <Globe size={18} color={theme.textMuted} />
          <Text style={styles.cancelNoticeText}>
            {t.cancelPageUnavailable.replaceAll('{name}', sub.name)}
          </Text>
        </View>
      )}

      {alternatives.length > 0 && (
        <View style={[styles.card, dark && styles.cardDark]}>
          <View style={styles.altHeader}>
            <Sparkles size={16} color={theme.accent} />
            <Text style={[styles.sectionTitle, dark && styles.textLight]}>{t.alternativesTitle}</Text>
          </View>
          {alternatives.map((alt) => (
            <Pressable
              key={alt.name}
              style={styles.altRow}
              onPress={() => track.alternativeTapped(sub.name, alt.name)}
            >
              <Text style={[styles.altName, dark && styles.textLight]}>{alt.name}</Text>
              <Text style={styles.altKind}>{altLabel[alt.kind]}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <Pressable
        style={[styles.card, dark && styles.cardDark]}
        onPress={() =>
          setEditingPlan((v) => {
            const next = !v;
            if (next) setCustomPrice(String(sub.defaultPrice));
            return next;
          })
        }
      >
        <Text style={[styles.sectionTitle, dark && styles.textLight]}>{t.editPlan}</Text>
      </Pressable>

      {editingPlan && (
        <View style={[styles.card, dark && styles.cardDark]}>
          {plans.map((plan) => {
            const isCurrent = !sub.customPrice && sub.planName === plan.name;
            return (
              <Pressable key={plan.id} style={styles.planRow} onPress={() => applyPlan(plan)}>
                <Text style={[styles.planLabel, dark && styles.textLight]}>
                  {plan.name}
                  {isCurrent ? ` · ${t.currentPlanLabel}` : ''}
                </Text>
                <Text style={styles.planPrice}>
                  {(({ amount, exact }) => `${exact ? '' : '≈'}${formatMoney(amount, billedIn)}`)(priceFor(plan))}
                </Text>
              </Pressable>
            );
          })}
          <Text style={[styles.label, dark && styles.textLight]}>{t.customPrice}</Text>
          <TextInput onFocus={kb.onInputFocus}
            value={customPrice}
            onChangeText={setCustomPrice}
            keyboardType="decimal-pad"
            placeholder="0.00"
            style={[styles.input, dark && styles.inputDark]}
          />
          <BillingDatePicker value={planEffective} onChange={setPlanEffective} t={t} locale={locale} dark={dark} />
          <Pressable
            style={styles.savePlan}
            onPress={() => {
              const amount = Number(customPrice.replace(',', '.'));
              if (!Number.isNaN(amount)) applyPlan(null, amount);
            }}
          >
            <Text style={styles.savePlanText}>{t.save}</Text>
          </Pressable>
        </View>
      )}

      <ShareSheet sub={sub} visible={shareOpen} onClose={() => setShareOpen(false)} />

      <Pressable onPress={confirmDelete} style={styles.deleteRow}>
        <Trash2 size={18} color="#DC2626" />
        <Text style={styles.deleteText}>{t.delete}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Row({
  label,
  value,
  own,
  approx,
  suffix = '',
  dark,
}: {
  label: string;
  /** Plain text value, or `own` (+ `approx`) from subMoney for an amount. */
  value?: string;
  own?: string;
  approx?: string | null;
  suffix?: string;
  dark: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, dark && styles.mutedLight]}>{label}</Text>
      <View style={styles.rowValueBox}>
        <Text style={[styles.rowValue, dark && styles.textLight]}>{(value ?? own ?? '') + (own ? suffix : '')}</Text>
        {!!approx && <Text style={styles.rowApprox}>{approx + suffix}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rowValueBox: { alignItems: 'flex-end', flexShrink: 1 },
  rowApprox: { fontSize: 12, color: theme.textMuted, marginTop: 2 },
  hikeBox: {
    borderRadius: 16,
    padding: 14,
    gap: 4,
    backgroundColor: 'rgba(214,69,69,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(214,69,69,0.3)',
  },
  hikeText: { fontSize: 14, fontWeight: '600', color: '#B83232' },
  hikeCta: { fontSize: 13, fontWeight: '700', color: theme.accent },
  altHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  altRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, gap: 12 },
  altName: { fontSize: 15, fontWeight: '600', color: theme.text, flexShrink: 1 },
  altKind: { fontSize: 12, fontWeight: '700', color: theme.success },
  screen: { flex: 1, backgroundColor: theme.cream },
  dark: { backgroundColor: theme.creamDark },
  content: { padding: 20, paddingTop: 56, paddingBottom: 48, gap: 14 },
  back: { marginBottom: 4 },
  backText: { fontSize: 28, fontWeight: '600', color: theme.text },
  pageTitle: { fontSize: 26, fontWeight: '800', color: theme.text, letterSpacing: -0.5 },
  missing: { fontSize: 18, marginTop: 40, textAlign: 'center' },
  hero: {
    backgroundColor: '#FFF',
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  cardDark: { backgroundColor: theme.cardDark },
  name: { fontSize: 24, fontWeight: '800', color: theme.text, letterSpacing: -0.3 },
  planName: { color: theme.textMuted, fontWeight: '600', fontSize: 13 },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    gap: 0,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.border,
  },
  rowLabel: { color: theme.textMuted, fontWeight: '500', fontSize: 14 },
  rowValue: { color: theme.text, fontWeight: '700', fontSize: 15 },
  noteText: { color: theme.text, fontSize: 15, lineHeight: 21, marginTop: 6 },
  mutedLight: { color: '#6B6B6B' },
  textLight: { color: '#FFFFFF' },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#FF3B300F',
    borderWidth: 1,
    borderColor: '#FF3B3040',
  },
  cancelBtnText: { color: '#FF3B30', fontWeight: '700', fontSize: 15 },
  cancelNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 16,
    borderRadius: 18,
    backgroundColor: theme.accentSoft,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cancelNoticeText: { flex: 1, color: theme.textMuted, fontWeight: '500', fontSize: 13, lineHeight: 19 },
  sectionTitle: { fontWeight: '700', fontSize: 16, color: theme.text },
  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.border,
  },
  planLabel: { fontWeight: '600', color: theme.text },
  planPrice: { fontWeight: '700', color: theme.accent },
  label: { fontWeight: '600', color: theme.text, marginTop: 8, fontSize: 14 },
  input: {
    backgroundColor: theme.cream,
    borderRadius: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: theme.border,
    fontSize: 16,
    color: theme.text,
  },
  inputDark: { backgroundColor: '#1C1C1E', borderColor: theme.borderDark, color: '#fff' },
  savePlan: {
    backgroundColor: theme.accent,
    borderRadius: 14,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  savePlanText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  deleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    padding: 14,
  },
  deleteText: { color: '#FF3B30', fontWeight: '700', fontSize: 15 },
  splitRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, gap: 10 },
  splitName: { flex: 1, fontSize: 15, color: theme.text },
  splitAmount: { fontSize: 15, fontWeight: '700', color: theme.text },
  splitInvalid: { color: '#D64545' },
  inlineActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, marginTop: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 9999, backgroundColor: theme.cream },
  chipActive: { backgroundColor: theme.accent },
  chipText: { fontSize: 13, fontWeight: '600', color: theme.textMuted },
  chipTextActive: { color: '#FFF' },
});
