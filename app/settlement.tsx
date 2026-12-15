import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import { Check, ChevronLeft, ChevronRight, Image as ImageIcon, MessageSquareText, Trash2 } from 'lucide-react-native';
import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { ServiceLogo } from '@/components/ServiceLogo';
import { SettlementCard } from '@/components/SettlementCard';
import { ShareSheet } from '@/components/ShareSheet';
import { theme, type as t_ } from '@/constants/theme';
import { useSubTrack } from '@/context/SubTrackContext';
import { useKeyboardScroll } from '@/hooks/useKeyboardScroll';
import { useFocusedNow } from '@/hooks/useFocusedNow';
import { track } from '@/utils/analytics';
import { formatMoney } from '@/utils/currency';
import { itemMoney, settlementItemNote, settlementMessage } from '@/utils/settlementMessage';
import { Subscription } from '@/types/subscription';
import { cleanMembers, isShared, personName, settlementForMonth } from '@/utils/split';

/**
 * Monthly settle-up for split subscriptions: per pair of people, who owes whom after offsetting
 * both directions, a tick to mark each as settled, and a message to send through any messenger.
 */
export default function SettlementScreen() {
  const { t, locale, currency, subscriptions, people, settledTransfers, toggleSettled, renamePerson, removePerson } =
    useSubTrack();
  const dark = useColorScheme() === 'dark';
  const kb = useKeyboardScroll();
  const now = useFocusedNow();
  const [offset, setOffset] = useState(0);
  const [sharing, setSharing] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [shareSubId, setShareSubId] = useState<string | null>(null);
  const shareSub: Subscription | undefined = subscriptions.find((s) => s.id === shareSubId);
  const active = subscriptions.filter((s) => !s.isCancelled);
  const cardRef = useRef<View>(null);

  const monthDate = new Date(now.getFullYear(), now.getMonth() + offset, 1, 12);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const monthLabel = monthDate.toLocaleDateString(locale, { year: 'numeric', month: 'long' });
  const transfers = useMemo(() => settlementForMonth(subscriptions, year, month, currency), [subscriptions, year, month, currency]);
  const open = transfers.filter((x) => !settledTransfers.includes(x.key));
  const name = (id: string) => personName(id, people, t.shareYou);

  const shareText = async () => {
    track.settlementShared('text');
    await Share.share({ message: settlementMessage(transfers, settledTransfers, monthLabel, people, t) }).catch(() => {});
  };

  const shareImage = async () => {
    setSharing(true);
    try {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert(t.shareUnavailable);
        return;
      }
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' });
      track.settlementShared('image');
    } catch {
      Alert.alert(t.shareUnavailable);
    } finally {
      setSharing(false);
    }
  };

  const confirmRemove = (id: string) => {
    Alert.alert(t.settlementRemovePersonTitle.replace('{name}', name(id)), t.settlementRemovePersonBody, [
      { text: t.cancel, style: 'cancel' },
      { text: t.delete, style: 'destructive', onPress: () => removePerson(id) },
    ]);
  };

  const text = dark ? styles.onDark : null;
  const card = { backgroundColor: dark ? theme.cardDark : theme.card };

  return (
    <ScrollView style={[styles.screen, dark && styles.screenDark]} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" ref={kb.ref} automaticallyAdjustKeyboardInsets keyboardDismissMode="interactive">
      <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel={t.back}>
        <Text style={[styles.backText, text]}>←</Text>
      </Pressable>
      <Text style={[styles.title, text]}>{t.settlementTitle}</Text>

      <View style={styles.monthRow}>
        <Pressable onPress={() => setOffset((o) => o - 1)} hitSlop={12} accessibilityRole="button" accessibilityLabel={t.prevMonth}>
          <ChevronLeft size={22} color={theme.accent} />
        </Pressable>
        <Text style={[styles.month, text]}>{monthLabel}</Text>
        <Pressable onPress={() => setOffset((o) => o + 1)} hitSlop={12} accessibilityRole="button" accessibilityLabel={t.nextMonth}>
          <ChevronRight size={22} color={theme.accent} />
        </Pressable>
      </View>

      {transfers.length === 0 ? (
        <View style={[styles.box, card]}>
          <Text style={styles.muted}>{subscriptions.some((s) => s.share) ? t.settlementNothing : t.settlementNoShares}</Text>
        </View>
      ) : (
        transfers.map((x) => {
          const done = settledTransfers.includes(x.key);
          return (
            <View key={x.key} style={[styles.box, card, done && styles.done]}>
              <View style={styles.rowBetween}>
                <Text style={[styles.who, text]} numberOfLines={1}>
                  {name(x.from)} → {name(x.to)}
                </Text>
                <Text style={[styles.amount, done && styles.struck]}>{formatMoney(x.amount, x.currency)}</Text>
              </View>
              {x.items.map((i, n) => (
                <View key={`${i.subscriptionId}-${n}`} style={styles.rowBetween}>
                  <View style={styles.flex}>
                    <Text style={styles.muted} numberOfLines={1}>
                      {i.name}
                    </Text>
                    <Text style={styles.note} numberOfLines={1}>
                      {settlementItemNote(i, x, name, t)}
                    </Text>
                  </View>
                  <Text style={styles.muted}>{itemMoney(i.amount, x)}</Text>
                </View>
              ))}
              <Pressable
                onPress={() => toggleSettled(x.key)}
                style={[styles.settleBtn, done && styles.settleBtnDone]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
              >
                {done && <Check size={14} color="#FFF" />}
                <Text style={[styles.settleText, done && styles.settleTextDone]}>
                  {done ? t.settlementSettled : t.settlementMarkSettled}
                </Text>
              </Pressable>
            </View>
          );
        })
      )}
      {transfers.length > 0 && <Text style={styles.muted}>{t.settlementExplain}</Text>}

      {/* Only what's still open is sent, so a settled amount is never asked for twice. */}
      {open.length > 0 && (
        <View style={styles.shareRow}>
          <Pressable style={[styles.shareBtn, card]} onPress={shareText} accessibilityRole="button">
            <MessageSquareText size={16} color={theme.accent} />
            <Text style={styles.shareText}>{t.settlementShareText}</Text>
          </Pressable>
          <Pressable style={[styles.shareBtn, card]} onPress={shareImage} disabled={sharing} accessibilityRole="button">
            {sharing ? <ActivityIndicator color={theme.accent} /> : <ImageIcon size={16} color={theme.accent} />}
            <Text style={styles.shareText}>{t.settlementShareImage}</Text>
          </Pressable>
        </View>
      )}

      {/* Rendered for the image only: off-screen, but laid out so captureRef can draw it. */}
      {open.length > 0 && (
        <View style={styles.offscreen} pointerEvents="none">
          <View ref={cardRef} collapsable={false} style={styles.capture}>
            <SettlementCard transfers={open} monthLabel={monthLabel} people={people} t={t} />
          </View>
        </View>
      )}

      {/* Where a split starts: every subscription, shared or not, one tap from its split sheet. */}
      {active.length > 0 && (
        <>
          <Text style={styles.section}>{t.splitPickTitle}</Text>
          <View style={[styles.box, card]}>
            {active.map((s) => (
              <Pressable
                key={s.id}
                style={styles.subRow}
                onPress={() => setShareSubId(s.id)}
                accessibilityRole="button"
                accessibilityLabel={`${s.name}: ${isShared(s) ? t.shareEdit : t.shareStart}`}
              >
                <ServiceLogo service={s} size={30} />
                <View style={styles.flex}>
                  <Text style={[styles.personName, text]} numberOfLines={1}>
                    {s.name}
                  </Text>
                  <Text style={styles.note} numberOfLines={1}>
                    {isShared(s)
                      ? t.shareWithLine.replace(
                          '{names}',
                          cleanMembers(s.share!.members)
                            .map((m) => name(m.id))
                            .join(', '),
                        )
                      : t.splitOffShort}
                  </Text>
                </View>
                <Text style={styles.subAction}>{isShared(s) ? t.shareEdit : t.shareSheetTitle} →</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
      {shareSub && <ShareSheet sub={shareSub} visible={!!shareSub} onClose={() => setShareSubId(null)} />}

      {people.length > 0 && (
        <>
          <Text style={styles.section}>{t.settlementPeople}</Text>
          <View style={[styles.box, card]}>
            {people.map((p) => (
              <View key={p.id} style={styles.personRow}>
                {editing === p.id ? (
                  <TextInput onFocus={kb.onInputFocus}
                    value={editName}
                    onChangeText={setEditName}
                    autoFocus
                    maxLength={30}
                    onBlur={() => {
                      renamePerson(p.id, editName);
                      setEditing(null);
                    }}
                    onSubmitEditing={() => {
                      renamePerson(p.id, editName);
                      setEditing(null);
                    }}
                    style={[styles.input, dark && styles.inputDark]}
                  />
                ) : (
                  <Pressable
                    style={styles.flex}
                    onPress={() => {
                      setEditing(p.id);
                      setEditName(p.name);
                    }}
                    accessibilityRole="button"
                    accessibilityHint={t.settlementRename}
                  >
                    <Text style={[styles.personName, text]}>{p.name}</Text>
                  </Pressable>
                )}
                <Pressable onPress={() => confirmRemove(p.id)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`${t.delete}: ${p.name}`}>
                  <Trash2 size={16} color={theme.textMuted} />
                </Pressable>
              </View>
            ))}
          </View>
          <Text style={styles.muted}>{t.settlementPeopleHint}</Text>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.cream },
  screenDark: { backgroundColor: theme.creamDark },
  content: { padding: 20, paddingTop: 56, paddingBottom: 48, gap: 12 },
  back: { marginBottom: 4 },
  backText: { fontSize: 28, fontWeight: '600', color: theme.text },
  title: { fontSize: 26, fontWeight: '800', color: theme.text, letterSpacing: -0.5 },
  onDark: { color: '#FFFFFF' },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  month: { fontSize: 17, fontWeight: '700', color: theme.text },
  box: { borderRadius: 18, padding: 14, gap: 6 },
  done: { opacity: 0.6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  who: { fontSize: 16, fontWeight: '700', color: theme.text, flex: 1 },
  amount: { fontSize: 18, fontWeight: '800', color: theme.accent },
  struck: { textDecorationLine: 'line-through' },
  muted: { ...t_.caption, color: theme.textMuted, flexShrink: 1 },
  settleBtn: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: theme.accent,
  },
  settleBtnDone: { backgroundColor: theme.success, borderColor: theme.success },
  settleText: { ...t_.captionBold, color: theme.accent },
  settleTextDone: { color: '#FFF' },
  shareRow: { flexDirection: 'row', gap: 10 },
  shareBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 14, paddingVertical: 13 },
  shareText: { ...t_.captionBold, color: theme.accent },
  offscreen: { position: 'absolute', left: -2000, top: 0 },
  capture: { backgroundColor: '#1D140E', padding: 18 },
  note: { fontSize: 11, color: theme.textMuted, opacity: 0.8 },
  section: { ...t_.captionBold, color: theme.textMuted, marginTop: 10 },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  subAction: { color: theme.accent, fontWeight: '700', fontSize: 13 },
  personRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  personName: { fontSize: 15, fontWeight: '600', color: theme.text },
  flex: { flex: 1 },
  input: { flex: 1, backgroundColor: theme.cream, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, fontSize: 15, color: theme.text },
  inputDark: { backgroundColor: '#2C2C2E', color: '#FFF' },
});
