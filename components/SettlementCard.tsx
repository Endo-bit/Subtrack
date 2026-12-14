import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Strings } from '@/i18n/strings';
import { Person } from '@/types/subscription';
import { formatMoney } from '@/utils/currency';
import { signedMoney } from '@/utils/settlementMessage';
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
          <View style={styles.line}>
            <Text style={styles.who} numberOfLines={1}>
              {name(x.from)} → {name(x.to)}
            </Text>
            <Text style={styles.amount}>{formatMoney(x.amount, x.currency)}</Text>
          </View>
          {x.items.map((i, n) => (
            <View key={`${i.subscriptionId}-${n}`} style={styles.line}>
              <Text style={styles.item} numberOfLines={1}>
                {i.name}
              </Text>
              <Text style={styles.item}>{signedMoney(i.amount, x.currency)}</Text>
            </View>
          ))}
        </View>
      ))}
      <Divider />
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
  block: { marginBottom: 8 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  who: { fontFamily: MONO, fontSize: 12, fontWeight: '700', color: INK, flex: 1 },
  amount: { fontFamily: MONO, fontSize: 12, fontWeight: '800', color: '#FF5C35' },
  item: { fontFamily: MONO, fontSize: 10, color: 'rgba(42,26,20,0.7)', flexShrink: 1 },
  footer: { fontFamily: MONO, fontSize: 10, color: INK, textAlign: 'center' },
});
