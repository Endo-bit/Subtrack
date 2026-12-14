import { CalendarClock, ChevronRight, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { PaydaySheet } from '@/components/PaydaySheet';
import { ServiceLogo } from '@/components/ServiceLogo';
import { theme, type as t_ } from '@/constants/theme';
import { useSubTrack } from '@/context/SubTrackContext';
import { useFocusedNow } from '@/hooks/useFocusedNow';
import { PaymentMethodType } from '@/types/subscription';
import { formatMoney } from '@/utils/currency';
import { breakdownByMethod, remainingThisMonth, untilNextPayday } from '@/utils/upcoming';

/**
 * "Still to be charged this month" at the top of Home: one number that says how much more will
 * leave the account before the month is out, the next charge date, and — when a payday is set —
 * what goes out before the next one. Tapping opens the full list.
 */
export function UpcomingCard() {
  const { t, locale, currency, subscriptions, convert, amountView, payday } = useSubTrack();
  const dark = useColorScheme() === 'dark';
  const now = useFocusedNow();
  const [open, setOpen] = useState(false);
  const [paydayOpen, setPaydayOpen] = useState(false);
  const money = (n: number) => formatMoney(n, currency);
  const shortDate = (d: Date) => d.toLocaleDateString(locale, { month: 'short', day: 'numeric' });

  const month = useMemo(
    () => remainingThisMonth(subscriptions, now, convert, amountView, currency),
    [subscriptions, now, convert, amountView, currency],
  );
  const toPayday = useMemo(
    () => untilNextPayday(subscriptions, now, payday, convert, amountView, currency),
    [subscriptions, now, payday, convert, amountView, currency],
  );

  if (!subscriptions.some((s) => !s.isCancelled)) return null;
  const trialTotal = month.trials.reduce((s, x) => s + x.amount, 0);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={[styles.card, { backgroundColor: dark ? theme.cardDark : theme.card }]}
        accessibilityRole="button"
        accessibilityLabel={`${t.remainingTitle}: ${money(month.total)}`}
      >
        <View style={styles.icon}>
          <CalendarClock size={18} color={theme.accent} />
        </View>
        <View style={styles.main}>
          <Text style={styles.label}>{t.remainingTitle}</Text>
          <Text style={[styles.amount, dark && styles.onDark]}>{money(month.total)}</Text>
          <Text style={styles.detail}>
            {month.next
              ? t.remainingDetail.replace('{n}', String(month.count)).replace('{date}', shortDate(month.next))
              : t.remainingNone}
          </Text>
          {toPayday && (
            <Text style={styles.detail}>
              {t.untilPaydayLine.replace('{date}', shortDate(toPayday.payday)).replace('{amount}', money(toPayday.total))}
            </Text>
          )}
          {month.trials.length > 0 && (
            <Text style={styles.trial}>{t.trialsExpectedLine.replace('{amount}', money(trialTotal))}</Text>
          )}
        </View>
        <ChevronRight size={18} color={theme.textMuted} />
      </Pressable>
      <UpcomingSheet
        visible={open}
        onClose={() => setOpen(false)}
        onOpenPayday={() => {
          // One modal at a time: React Native can't reliably stack them (see BillingDatePicker).
          setOpen(false);
          setTimeout(() => setPaydayOpen(true), 400);
        }}
      />
      <PaydaySheet visible={paydayOpen} onClose={() => setPaydayOpen(false)} />
    </>
  );
}

export function methodTypeLabel(type: PaymentMethodType, t: ReturnType<typeof useSubTrack>['t']): string {
  return type === 'card' ? t.methodCard : type === 'bank' ? t.methodBank : type === 'wallet' ? t.methodWallet : t.methodOther;
}

function UpcomingSheet({
  visible,
  onClose,
  onOpenPayday,
}: {
  visible: boolean;
  onClose: () => void;
  onOpenPayday: () => void;
}) {
  const { t, locale, currency, subscriptions, convert, amountView, payday } = useSubTrack();
  const dark = useColorScheme() === 'dark';
  const now = useFocusedNow();
  const money = (n: number) => formatMoney(n, currency);
  const day = (d: Date) => d.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' });

  const month = useMemo(
    () => remainingThisMonth(subscriptions, now, convert, amountView, currency),
    [subscriptions, now, convert, amountView, currency],
  );
  const toPayday = useMemo(
    () => untilNextPayday(subscriptions, now, payday, convert, amountView, currency),
    [subscriptions, now, payday, convert, amountView, currency],
  );
  const methods = useMemo(
    () => breakdownByMethod(subscriptions, now.getFullYear(), now.getMonth(), convert, amountView, currency),
    [subscriptions, now, convert, amountView, currency],
  );
  const text = dark ? styles.onDark : null;
  const card = { backgroundColor: dark ? theme.cardDark : theme.card };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, dark && styles.sheetDark]}>
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, text]}>{t.remainingTitle}</Text>
            <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel={t.billingDone}>
              <X size={20} color={theme.textMuted} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.sheetBody}>
            <Text style={[styles.bigAmount, text]}>{money(month.total)}</Text>

            <View style={[styles.box, card]}>
              {month.charges.length === 0 ? (
                <Text style={styles.detail}>{t.remainingNone}</Text>
              ) : (
                month.charges.map((c, i) => (
                  <View key={`${c.subscription.id}-${i}`} style={styles.line}>
                    <ServiceLogo service={c.subscription} size={28} />
                    <View style={styles.lineMain}>
                      <Text style={[styles.lineName, text]} numberOfLines={1}>
                        {c.subscription.name}
                      </Text>
                      <Text style={styles.detail} numberOfLines={1}>
                        {day(c.date)}
                        {c.subscription.paymentMethod ? ` · ${c.subscription.paymentMethod.label}` : ''}
                      </Text>
                    </View>
                    <Text style={[styles.lineAmount, text]}>{money(c.amount)}</Text>
                  </View>
                ))
              )}
            </View>

            {month.trials.length > 0 && (
              <>
                <Text style={styles.section}>{t.trialsExpectedTitle}</Text>
                <View style={[styles.box, card]}>
                  {month.trials.map((x) => (
                    <View key={x.subscription.id} style={styles.line}>
                      <ServiceLogo service={x.subscription} size={28} />
                      <View style={styles.lineMain}>
                        <Text style={[styles.lineName, text]} numberOfLines={1}>
                          {x.subscription.name}
                        </Text>
                        <Text style={styles.detail}>{day(x.endsAt)}</Text>
                      </View>
                      <Text style={styles.lineMuted}>{money(x.amount)}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            <Text style={styles.section}>{t.paydayTitle}</Text>
            <Pressable style={[styles.box, card, styles.rowBetween]} onPress={onOpenPayday} accessibilityRole="button">
              <Text style={[styles.lineName, text, styles.flex]}>
                {toPayday
                  ? t.untilPaydayLine.replace('{date}', day(toPayday.payday)).replace('{amount}', money(toPayday.total))
                  : t.setPaydayCta}
              </Text>
              <ChevronRight size={18} color={theme.textMuted} />
            </Pressable>

            {methods.length > 0 && (
              <>
                <Text style={styles.section}>{t.byMethodTitle}</Text>
                <View style={[styles.box, card]}>
                  {methods.map((m) => (
                    <View key={`${m.type}|${m.label}`} style={styles.line}>
                      <View style={styles.lineMain}>
                        <Text style={[styles.lineName, text]} numberOfLines={1}>
                          {m.label ?? t.methodNone}
                        </Text>
                        {m.type && <Text style={styles.detail}>{methodTypeLabel(m.type, t)}</Text>}
                      </View>
                      <Text style={[styles.lineAmount, text]}>{money(m.total)}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 20,
    borderRadius: 18,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.07)',
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: theme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: { flex: 1, gap: 2 },
  label: { ...t_.captionBold, color: theme.textMuted },
  amount: { fontSize: 24, fontWeight: '700', letterSpacing: -0.5, color: theme.text },
  detail: { ...t_.caption, color: theme.textMuted },
  trial: { ...t_.caption, color: theme.accent },
  onDark: { color: '#FFFFFF' },
  overlay: { flex: 1, backgroundColor: 'rgba(45,36,32,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: theme.cream,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    maxHeight: '92%',
  },
  sheetDark: { backgroundColor: theme.creamDark },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: theme.text, flex: 1 },
  sheetBody: { gap: 8, paddingBottom: 12 },
  bigAmount: { fontSize: 34, fontWeight: '700', letterSpacing: -1, color: theme.text },
  section: { ...t_.captionBold, color: theme.textMuted, marginTop: 10 },
  box: { borderRadius: 16, padding: 12, gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  lineMain: { flex: 1, gap: 1 },
  lineName: { fontSize: 15, fontWeight: '600', color: theme.text },
  lineAmount: { fontSize: 15, fontWeight: '700', color: theme.text },
  lineMuted: { fontSize: 15, fontWeight: '600', color: theme.textMuted },
});
