import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Strings } from '@/i18n/strings';
import { Person } from '@/types/subscription';
import { formatMoney } from '@/utils/currency';
import { itemMoney, settlementItemNote } from '@/utils/settlementMessage';
import { personName, Transfer } from '@/utils/split';

const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });

/** The settlement as a till receipt, for sharing as an image. Same paper as ReceiptCard. */
export function SettlementCard({
  transfers,
  monthLabel,
  people,
  t,
}: {
  transfers: Transfer[];
  monthLabel: string;
  people: Person[];
  t: Strings;
}) {
  const name = (id: string) => personName(id, people, t.shareYou);
  return (
    <View style={styles.paper} collapsable={false}>
      <Text style={styles.brand}>SUBSLIP</Text>
      <Text style={styles.heading}>{t.settlementTitle.toLocaleUpperCase()}</Text>
      <Text style={styles.meta}>{monthLabel}</Text>
      <Divider />
      {transfers.length === 0 && <Text style={styles.item}>{t.settlementNothing}</Text>}
      {transfers.map((x) => (
        <View key={x.key} style={styles.block}>
          <Text style={styles.who}>
            {t.settlementPaysLine
              .replace('{from}', name(x.from))
              .replace('{to}', name(x.to))
              .replace('{amount}', formatMoney(x.amount, x.currency))}
          </Text>
          {x.items.map((i, n) => (
            <View key={`${i.subscriptionId}-${n}`} style={styles.itemBlock}>
              <View style={styles.line}>
                <Text style={styles.item} numberOfLines={1}>
                  {i.name}
                </Text>
                <Text style={styles.item}>{itemMoney(i.amount, x)}</Text>
              </View>
              <Text style={styles.note}>{settlementItemNote(i, x, name, t)}</Text>
            </View>
          ))}
          {x.items.length > 1 && (
            <View style={[styles.line, styles.netLine]}>
              <Text style={styles.item}>{t.settlementNetLabel}</Text>
              <Text style={styles.netAmount}>{formatMoney(x.amount, x.currency)}</Text>
            </View>
          )}
        </View>
      ))}
      <Divider />
      {transfers.length > 0 && <Text style={styles.explain}>{t.settlementExplain}</Text>}
      <Text style={styles.footer}>{t.settlementFooter}</Text>
    </View>
  );
}

function Divider() {
  return <Text style={styles.divider} numberOfLines={1}>{'- '.repeat(40)}</Text>;
}

const INK = '#2A1A14';
const styles = StyleSheet.create({
  paper: { width: 300, backgroundColor: '#FFF8F2', paddingHorizontal: 18, paddingVertical: 20 },
  brand: { fontFamily: MONO, fontSize: 18, fontWeight: '800', letterSpacing: 4, color: INK, textAlign: 'center' },
  heading: { fontFamily: MONO, fontSize: 11, color: INK, textAlign: 'center', marginTop: 4, letterSpacing: 1 },
  meta: { fontFamily: MONO, fontSize: 10, color: 'rgba(42,26,20,0.6)', textAlign: 'center', marginTop: 2 },
  divider: { fontFamily: MONO, fontSize: 10, color: 'rgba(42,26,20,0.45)', marginVertical: 8, overflow: 'hidden' },
  block: { marginBottom: 12, gap: 4 },
  itemBlock: { paddingLeft: 8 },
  note: { fontFamily: MONO, fontSize: 9, color: 'rgba(42,26,20,0.55)' },
  netLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(42,26,20,0.35)', paddingTop: 3, marginLeft: 8 },
  netAmount: { fontFamily: MONO, fontSize: 10, fontWeight: '800', color: INK },
  explain: { fontFamily: MONO, fontSize: 9, color: 'rgba(42,26,20,0.65)', lineHeight: 13, marginBottom: 8 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  who: { fontFamily: MONO, fontSize: 13, fontWeight: '800', color: '#FF5C35' },
  item: { fontFamily: MONO, fontSize: 10, color: 'rgba(42,26,20,0.7)', flexShrink: 1 },
  footer: { fontFamily: MONO, fontSize: 10, color: INK, textAlign: 'center' },
});
