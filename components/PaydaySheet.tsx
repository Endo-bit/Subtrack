import { X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useColorScheme, View } from 'react-native';
import { theme, type as t_ } from '@/constants/theme';
import { track } from '@/utils/analytics';
import { useSubTrack } from '@/context/SubTrackContext';
import { useKeyboardScroll } from '@/hooks/useKeyboardScroll';
import { Strings } from '@/i18n/strings';
import { PaydaySchedule, WeekendShift } from '@/types/subscription';
import { localNoon, nextPayday, parseLocalDate, toLocalDateString, weekdayOrder } from '@/utils/payday';

type Kind = PaydaySchedule['kind'] | 'none';

const clampDay = (text: string, fallback: number) => {
  const n = parseInt(text, 10);
  return Number.isFinite(n) ? Math.min(31, Math.max(1, n)) : fallback;
};

/** A weekday's short name in the user's language (2024-01-07 was a Sunday). */
const weekdayName = (weekday: number, locale: string) =>
  new Date(2024, 0, 7 + weekday, 12).toLocaleDateString(locale, { weekday: 'short' });

/** One line describing a schedule, for Settings. */
export function describePayday(s: PaydaySchedule | null, t: Strings, locale: string): string {
  if (!s) return t.paydayNone;
  switch (s.kind) {
    case 'monthlyDay':
      return t.paydaySummaryMonthly.replace('{day}', String(s.day));
    case 'lastDay':
      return t.paydayLastDay;
    case 'lastBusinessDay':
      return t.paydayLastBusinessDay;
    case 'twiceMonthly':
      return t.paydaySummaryTwice.replace('{a}', String(s.days[0])).replace('{b}', String(s.days[1]));
    case 'biweekly': {
      const d = parseLocalDate(s.anchor);
      return t.paydaySummaryBiweekly.replace('{date}', d ? d.toLocaleDateString(locale, { month: 'short', day: 'numeric' }) : '—');
    }
    case 'weekly':
      return t.paydaySummaryWeekly.replace('{weekday}', weekdayName(s.weekday, locale));
    default:
      return t.paydayNone;
  }
}

/**
 * Payday editor. Covers how people are actually paid around the world — a day of the month, the
 * last (business) day, twice a month, every two weeks, weekly — with no country presets.
 */
export function PaydaySheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t, locale, payday, updateSettings } = useSubTrack();
  const dark = useColorScheme() === 'dark';
  const kb = useKeyboardScroll();
  const [kind, setKind] = useState<Kind>('none');
  const [day, setDay] = useState('25');
  const [day2, setDay2] = useState('15');
  const [weekend, setWeekend] = useState<WeekendShift>('none');
  const [anchor, setAnchor] = useState(() => toLocalDateString(new Date()));
  const [weekday, setWeekday] = useState(5);

  // Start from what's saved every time the sheet opens.
  useEffect(() => {
    if (!visible) return;
    const s = payday;
    setKind(s?.kind ?? 'none');
    if (s?.kind === 'monthlyDay') {
      setDay(String(s.day));
      setWeekend(s.weekend);
    }
    if (s?.kind === 'twiceMonthly') {
      setDay(String(s.days[0]));
      setDay2(String(s.days[1]));
      setWeekend(s.weekend);
    }
    if (s?.kind === 'biweekly') setAnchor(s.anchor);
    if (s?.kind === 'weekly') setWeekday(s.weekday);
  }, [visible, payday]);

  const draft: PaydaySchedule | null = useMemo(() => {
    switch (kind) {
      case 'monthlyDay':
        return { kind, day: clampDay(day, 25), weekend };
      case 'lastDay':
      case 'lastBusinessDay':
        return { kind };
      case 'twiceMonthly': {
        const a = clampDay(day, 1);
        const b = clampDay(day2, 15);
        return { kind, days: (a <= b ? [a, b] : [b, a]) as [number, number], weekend };
      }
      case 'biweekly':
        return { kind, anchor };
      case 'weekly':
        return { kind, weekday };
      default:
        return null;
    }
  }, [kind, day, day2, weekend, anchor, weekday]);

  const preview = draft ? nextPayday(draft, new Date()) : null;
  const recentDays = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 14 }, (_, i) => localNoon(today.getFullYear(), today.getMonth(), today.getDate() - i));
  }, []);

  const save = () => {
    updateSettings({ payday: draft });
    track.paydaySet(draft?.kind ?? 'none');
    onClose();
  };

  const text = dark ? styles.onDark : null;
  const chip = (active: boolean) => [styles.chip, { backgroundColor: dark ? theme.cardDark : theme.card }, active && styles.chipActive];
  const chipText = (active: boolean) => [styles.chipText, active && styles.chipTextActive];
  const kinds: [Kind, string][] = [
    ['none', t.paydayNone],
    ['monthlyDay', t.paydayMonthly],
    ['lastDay', t.paydayLastDay],
    ['lastBusinessDay', t.paydayLastBusinessDay],
    ['twiceMonthly', t.paydayTwice],
    ['biweekly', t.paydayBiweekly],
    ['weekly', t.paydayWeekly],
  ];
  const weekendOptions: [WeekendShift, string][] = [
    ['none', t.weekendNone],
    ['before', t.weekendBefore],
    ['after', t.weekendAfter],
  ];
  const input = [styles.input, dark && styles.inputDark];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.sheet, dark && styles.sheetDark]}>
          <View style={styles.header}>
            <Text style={[styles.title, text]}>{t.paydayTitle}</Text>
            <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel={t.cancel}>
              <X size={20} color={theme.textMuted} />
            </Pressable>
          </View>
          <ScrollView ref={kb.ref} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
            <Text style={styles.hint}>{t.paydayIntro}</Text>
            <View style={styles.wrap}>
              {kinds.map(([k, label]) => (
                <Pressable key={k} style={chip(kind === k)} onPress={() => setKind(k)} accessibilityRole="button">
                  <Text style={chipText(kind === k)}>{label}</Text>
                </Pressable>
              ))}
            </View>

            {(kind === 'monthlyDay' || kind === 'twiceMonthly') && (
              <>
                <Text style={styles.label}>{kind === 'monthlyDay' ? t.paydayDayLabel : t.paydayDaysLabel}</Text>
                <View style={styles.row}>
                  <TextInput onFocus={kb.onInputFocus} value={day} onChangeText={setDay} keyboardType="number-pad" maxLength={2} style={input} />
                  {kind === 'twiceMonthly' && (
                    <TextInput onFocus={kb.onInputFocus} value={day2} onChangeText={setDay2} keyboardType="number-pad" maxLength={2} style={input} />
                  )}
                </View>
                <Text style={styles.hint}>{t.paydayShortMonthHint}</Text>
                <Text style={styles.label}>{t.paydayWeekendLabel}</Text>
                <View style={styles.wrap}>
                  {weekendOptions.map(([w, label]) => (
                    <Pressable key={w} style={chip(weekend === w)} onPress={() => setWeekend(w)} accessibilityRole="button">
                      <Text style={chipText(weekend === w)}>{label}</Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            {kind === 'biweekly' && (
              <>
                <Text style={styles.label}>{t.paydayRecentLabel}</Text>
                <View style={styles.wrap}>
                  {recentDays.map((d) => {
                    const key = toLocalDateString(d);
                    return (
                      <Pressable key={key} style={chip(anchor === key)} onPress={() => setAnchor(key)} accessibilityRole="button">
                        <Text style={chipText(anchor === key)}>
                          {d.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' })}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}

            {kind === 'weekly' && (
              <>
                <Text style={styles.label}>{t.paydayWeekdayLabel}</Text>
                <View style={styles.wrap}>
                  {weekdayOrder(locale).map((w) => (
                    <Pressable key={w} style={chip(weekday === w)} onPress={() => setWeekday(w)} accessibilityRole="button">
                      <Text style={chipText(weekday === w)}>{weekdayName(w, locale)}</Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            {preview && (
              <Text style={[styles.preview, text]}>
                {t.paydayNextLine.replace('{date}', preview.toLocaleDateString(locale, { weekday: 'short', month: 'long', day: 'numeric' }))}
              </Text>
            )}

            <Pressable style={styles.primary} onPress={save} accessibilityRole="button">
              <Text style={styles.primaryText}>{t.save}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  title: { fontSize: 18, fontWeight: '700', color: theme.text },
  body: { gap: 10, paddingBottom: 12 },
  onDark: { color: '#FFFFFF' },
  hint: { ...t_.caption, color: theme.textMuted },
  label: { ...t_.captionBold, color: theme.textMuted, marginTop: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', gap: 10 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 9999 },
  chipActive: { backgroundColor: theme.accent },
  chipText: { ...t_.captionBold, color: theme.textMuted },
  chipTextActive: { color: '#FFFFFF' },
  input: {
    backgroundColor: theme.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 17,
    color: theme.text,
    minWidth: 72,
    textAlign: 'center',
  },
  inputDark: { backgroundColor: theme.cardDark, color: '#FFF' },
  preview: { fontSize: 15, fontWeight: '600', color: theme.text, marginTop: 6 },
  primary: { backgroundColor: theme.accent, borderRadius: 16, paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  primaryText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
});
