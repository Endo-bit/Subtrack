import { AlertTriangle, Check, Lightbulb, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useColorScheme, View } from 'react-native';
import { theme, type as t_ } from '@/constants/theme';
import { track } from '@/utils/analytics';
import { useSubTrack } from '@/context/SubTrackContext';
import { useKeyboardScroll } from '@/hooks/useKeyboardScroll';
import { BillingCycle, ME, ParticipantId, SplitMethod, Subscription, SubscriptionShare } from '@/types/subscription';
import { currencySymbol, formatMoney } from '@/utils/currency';
import { findPresetPlan } from '@/utils/priceList';
import { billingCurrency, familyPlanSuggestion, familySavingTip, personName, splitAmount } from '@/utils/split';
import { computeNextBillingFromStart, subscriptionStartedAt } from '@/utils/subscription';

const cycleMonths = (c: BillingCycle) => (c === 'annual' ? 12 : c === 'quarterly' ? 3 : 1);

type Draft = { members: { id: string; value: string }[]; method: SplitMethod; payer: ParticipantId };

const parseNum = (s: string) => {
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

/**
 * "Split this subscription": who's on it (names only — the others need no app or account), how
 * the bill is divided, and who the vendor charges. The preview is the exact split every other
 * screen, notification and settlement message will use.
 */
export function ShareSheet({ sub, visible, onClose }: { sub: Subscription; visible: boolean; onClose: () => void }) {
  const { t, currency, people, addPerson, setShare, presetServices, catalogPrice, updateSubscription } = useSubTrack();
  const dark = useColorScheme() === 'dark';
  const kb = useKeyboardScroll();
  const [draft, setDraft] = useState<Draft>({ members: [], method: 'equal', payer: ME });
  const [newName, setNewName] = useState('');
  const billedIn = billingCurrency(sub, currency);
  const money = (n: number) => formatMoney(n, billedIn);

  useEffect(() => {
    if (!visible) return;
    setDraft({
      members: (sub.share?.members ?? []).map((m) => ({ id: m.id, value: m.value !== undefined ? String(m.value) : '' })),
      method: sub.share?.method ?? 'equal',
      payer: sub.share?.payer ?? ME,
    });
    setNewName('');
  }, [visible, sub.share]);

  const share: SubscriptionShare = useMemo(
    () => ({
      members: draft.members.map((m) => (draft.method === 'equal' ? { id: m.id } : { id: m.id, value: parseNum(m.value) })),
      method: draft.method,
      payer: draft.payer,
    }),
    [draft],
  );
  const result = useMemo(() => splitAmount(sub.defaultPrice, billedIn, share), [sub.defaultPrice, billedIn, share]);
  const found = findPresetPlan(sub, presetServices);
  const maxMembers = found?.plan.maxMembers;
  const tip = familySavingTip({ ...sub, share }, maxMembers, currency);

  // Family plans: everyone on this split fits a bigger plan of the same service, or the current
  // plan is too small for them. Plans are priced in the currency this subscription is billed in.
  const preset = found?.preset ?? presetServices.find((p) => p.id === sub.id.replace(/-\d+$/, ''));
  const headcount = 1 + draft.members.length;
  const planOptions = (preset?.plans ?? []).flatMap((plan) => {
    const priced = catalogPrice(plan.price, plan.prices, billedIn);
    if (priced.currency !== billedIn) return [];
    const cycle = plan.billingCycle ?? preset!.billingCycle;
    return [{ plan, cycle, exact: priced.exact, name: plan.name, maxMembers: plan.maxMembers, amount: priced.amount, months: cycleMonths(cycle) }];
  });
  const suggestion = familyPlanSuggestion(found?.plan ?? { name: sub.planName }, planOptions, headcount, billedIn);
  const suggested = suggestion && planOptions.find((o) => o.name === suggestion.name);
  const overLimit = !!maxMembers && headcount > maxMembers;
  const cycleLabel = (c: BillingCycle) => (c === 'annual' ? t.cycleAnnual : c === 'quarterly' ? t.cycleQuarterly : t.cycleMonthly);

  /** Moves the subscription onto the suggested plan; the split preview follows the new price. */
  const switchPlan = () => {
    if (!suggested) return;
    updateSubscription(sub.id, {
      defaultPrice: suggested.amount,
      billingCycle: suggested.cycle,
      planName: suggested.name,
      customPrice: false,
      listPrice: suggested.exact ? { currency: billedIn, amount: suggested.amount } : undefined,
      priceFromFx: false,
      planChangedAt: new Date().toISOString(),
      nextBillingDate: computeNextBillingFromStart(subscriptionStartedAt(sub), suggested.cycle).toISOString(),
    });
    track.planChanged({ name: sub.name, plan: suggested.name, price: suggested.amount });
  };

  const toggleMember = (id: string) =>
    setDraft((d) => {
      const on = d.members.some((m) => m.id === id);
      const members = on ? d.members.filter((m) => m.id !== id) : [...d.members, { id, value: '' }];
      return { ...d, members, payer: on && d.payer === id ? ME : d.payer };
    });

  const addNew = () => {
    const id = addPerson(newName);
    if (!id) return;
    setNewName('');
    setDraft((d) => (d.members.some((m) => m.id === id) ? d : { ...d, members: [...d.members, { id, value: '' }] }));
  };

  const save = () => {
    if (!result.ok) return;
    setShare(sub.id, draft.members.length > 0 ? share : undefined);
    track.splitSaved(draft.members.length, draft.method);
    onClose();
  };

  const stop = () => {
    setShare(sub.id, undefined);
    onClose();
  };

  // People added in this sheet aren't in `people` until the next render; names come from there.
  const name = (id: ParticipantId) => personName(id, people, t.shareYou);
  const text = dark ? styles.onDark : null;
  const card = { backgroundColor: dark ? theme.cardDark : theme.card };
  const chip = (active: boolean) => [styles.chip, card, active && styles.chipActive];
  const chipText = (active: boolean) => [styles.chipText, active && styles.chipTextActive];
  const methods: [SplitMethod, string][] = [
    ['equal', t.splitEqual],
    ['fixed', t.splitFixed],
    ['percent', t.splitPercent],
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.sheet, dark && styles.sheetDark]}>
          <View style={styles.header}>
            <Text style={[styles.title, text]} numberOfLines={1}>
              {t.shareSheetTitle} · {sub.name}
            </Text>
            <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel={t.cancel}>
              <X size={20} color={theme.textMuted} />
            </Pressable>
          </View>
          <ScrollView ref={kb.ref} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
            <Text style={styles.hint}>{t.shareIntro}</Text>

            <Text style={styles.label}>{t.sharePeople}</Text>
            <View style={styles.wrap}>
              {people.map((p) => {
                const on = draft.members.some((m) => m.id === p.id);
                return (
                  <Pressable key={p.id} style={chip(on)} onPress={() => toggleMember(p.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                    {on && <Check size={13} color="#FFF" />}
                    <Text style={chipText(on)}>{p.name}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.row}>
              <TextInput onFocus={kb.onInputFocus}
                value={newName}
                onChangeText={setNewName}
                placeholder={t.shareAddPersonPlaceholder}
                placeholderTextColor={theme.textMuted}
                maxLength={30}
                onSubmitEditing={addNew}
                returnKeyType="done"
                style={[styles.input, styles.flex, dark && styles.inputDark]}
              />
              <Pressable style={[styles.addBtn, !newName.trim() && styles.disabled]} onPress={addNew} disabled={!newName.trim()} accessibilityRole="button">
                <Text style={styles.addBtnText}>{t.shareAdd}</Text>
              </Pressable>
            </View>

            {draft.members.length > 0 && (
              <>
                <Text style={styles.label}>{t.shareMethod}</Text>
                <View style={styles.wrap}>
                  {methods.map(([m, label]) => (
                    <Pressable key={m} style={chip(draft.method === m)} onPress={() => setDraft((d) => ({ ...d, method: m }))} accessibilityRole="button">
                      <Text style={chipText(draft.method === m)}>{label}</Text>
                    </Pressable>
                  ))}
                </View>

                {draft.method !== 'equal' &&
                  draft.members.map((m) => (
                    <View key={m.id} style={styles.valueRow}>
                      <Text style={[styles.valueName, text]} numberOfLines={1}>
                        {name(m.id)}
                      </Text>
                      <TextInput onFocus={kb.onInputFocus}
                        value={m.value}
                        onChangeText={(v) =>
                          setDraft((d) => ({ ...d, members: d.members.map((x) => (x.id === m.id ? { ...x, value: v } : x)) }))
                        }
                        keyboardType="decimal-pad"
                        placeholder="0"
                        placeholderTextColor={theme.textMuted}
                        style={[styles.input, styles.valueInput, dark && styles.inputDark]}
                      />
                      <Text style={styles.unit}>{draft.method === 'percent' ? '%' : currencySymbol(billedIn)}</Text>
                    </View>
                  ))}
                {draft.method !== 'equal' && <Text style={styles.hint}>{t.shareRestIsYours}</Text>}

                <Text style={styles.label}>{t.sharePayer}</Text>
                <View style={styles.wrap}>
                  {[ME, ...draft.members.map((m) => m.id)].map((id) => (
                    <Pressable key={id} style={chip(draft.payer === id)} onPress={() => setDraft((d) => ({ ...d, payer: id }))} accessibilityRole="button">
                      <Text style={chipText(draft.payer === id)}>{name(id)}</Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.label}>
                  {t.sharePreview} · {money(sub.defaultPrice)}
                </Text>
                <View style={[styles.box, card]}>
                  {result.ok ? (
                    result.parts.map((p) => (
                      <View key={p.id} style={styles.previewRow}>
                        <Text style={[styles.previewName, text]} numberOfLines={1}>
                          {name(p.id)}
                          {p.id === (draft.payer === ME || draft.members.some((m) => m.id === draft.payer) ? draft.payer : ME) ? ` · ${t.sharePaysBill}` : ''}
                        </Text>
                        <Text style={[styles.previewAmount, text]}>{money(p.amount)}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.error}>{t.shareOver}</Text>
                  )}
                </View>
              </>
            )}

            {overLimit && (
              <View style={[styles.tip, card]}>
                <AlertTriangle size={16} color={theme.accent} />
                <Text style={[styles.tipText, text]}>
                  {t.shareOverPlanLimit.replace('{plan}', sub.planName ? `${sub.name} ${sub.planName}` : sub.name).replace('{max}', String(maxMembers))}
                </Text>
              </View>
            )}

            {suggestion && suggested && (
              <View style={[styles.tip, styles.tipColumn, card]}>
                <View style={styles.tipRow}>
                  <Lightbulb size={16} color={theme.accent} />
                  <Text style={[styles.tipText, text]}>
                    {t.shareFamilyPlanTip
                      .replace('{plan}', `${sub.name} ${suggestion.name}`)
                      .replace('{cycle}', cycleLabel(suggested.cycle))
                      .replace('{price}', `${suggested.exact ? '' : '≈'}${money(suggestion.amount)}`)
                      .replace('{max}', String(suggestion.maxMembers))
                      .replace('{n}', String(headcount))
                      .replace('{each}', money(suggestion.each))}
                  </Text>
                </View>
                <Pressable onPress={switchPlan} accessibilityRole="button" style={styles.tipAction}>
                  <Text style={styles.tipActionText}>{t.shareSwitchPlan.replace('{plan}', suggestion.name)} →</Text>
                </Pressable>
              </View>
            )}

            {tip && !suggestion && (
              <View style={[styles.tip, card]}>
                <Lightbulb size={16} color={theme.accent} />
                <Text style={[styles.tipText, text]}>
                  {t.shareSavingTip.replace('{n}', String(tip.extra)).replace('{amount}', money(tip.each))}
                </Text>
              </View>
            )}

            <Pressable style={[styles.primary, !result.ok && styles.disabled]} onPress={save} disabled={!result.ok} accessibilityRole="button">
              <Text style={styles.primaryText}>{t.save}</Text>
            </Pressable>
            {sub.share && (
              <Pressable style={styles.ghost} onPress={stop} accessibilityRole="button">
                <Text style={styles.ghostText}>{t.shareStop}</Text>
              </Pressable>
            )}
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
    maxHeight: '94%',
  },
  sheetDark: { backgroundColor: theme.creamDark },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 6 },
  title: { fontSize: 18, fontWeight: '700', color: theme.text, flex: 1 },
  body: { gap: 10, paddingBottom: 16 },
  onDark: { color: '#FFFFFF' },
  hint: { ...t_.caption, color: theme.textMuted },
  label: { ...t_.captionBold, color: theme.textMuted, marginTop: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  flex: { flex: 1 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 9999 },
  chipActive: { backgroundColor: theme.accent },
  chipText: { ...t_.captionBold, color: theme.textMuted },
  chipTextActive: { color: '#FFFFFF' },
  input: { backgroundColor: theme.card, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16, color: theme.text },
  inputDark: { backgroundColor: theme.cardDark, color: '#FFF' },
  addBtn: { backgroundColor: theme.accent, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 11 },
  addBtnText: { color: '#FFF', fontWeight: '700' },
  disabled: { opacity: 0.4 },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  valueName: { flex: 1, fontSize: 15, fontWeight: '600', color: theme.text },
  valueInput: { width: 110, textAlign: 'right' },
  unit: { width: 34, color: theme.textMuted, fontWeight: '600' },
  box: { borderRadius: 16, padding: 12, gap: 8 },
  previewRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  previewName: { flex: 1, fontSize: 15, color: theme.text },
  previewAmount: { fontSize: 15, fontWeight: '700', color: theme.text },
  error: { color: '#D64545', fontWeight: '600' },
  tip: { flexDirection: 'row', gap: 8, alignItems: 'center', borderRadius: 14, padding: 12 },
  tipText: { flex: 1, fontSize: 13, color: theme.text },
  tipColumn: { flexDirection: 'column', alignItems: 'stretch' },
  tipRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  tipAction: { alignSelf: 'flex-end', paddingVertical: 4 },
  tipActionText: { color: theme.accent, fontWeight: '700', fontSize: 13 },
  primary: { backgroundColor: theme.accent, borderRadius: 16, paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  primaryText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  ghost: { alignItems: 'center', paddingVertical: 10 },
  ghostText: { color: '#D64545', fontWeight: '600' },
});
