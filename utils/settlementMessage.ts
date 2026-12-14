import type { Strings } from '@/i18n/strings';
import { Person } from '@/types/subscription';
import { formatMoney } from '@/utils/currency';
import { personName, Transfer } from '@/utils/split';

export const APP_STORE_URL = 'https://apps.apple.com/app/id6791565138';

/** "−¥600" rather than "¥-600". */
export const signedMoney = (n: number, currency: Transfer['currency']) =>
  n < 0 ? `−${formatMoney(-n, currency)}` : formatMoney(n, currency);

/**
 * The plain-text settlement for the share sheet — works in any messenger (LINE, iMessage,
 * WhatsApp, Telegram, SMS…). Only transfers not yet marked settled, each with what it's for.
 */
export function settlementMessage(
  transfers: Transfer[],
  settled: readonly string[],
  monthLabel: string,
  people: Person[],
  t: Strings,
): string {
  const name = (id: string) => personName(id, people, t.shareYou);
  const open = transfers.filter((x) => !settled.includes(x.key));
  const lines = [t.settlementMessageHeader.replace('{month}', monthLabel), ''];
  if (open.length === 0) lines.push(t.settlementNothing);
  for (const x of open) {
    lines.push(`${name(x.from)} → ${name(x.to)}: ${formatMoney(x.amount, x.currency)}`);
    for (const i of x.items) lines.push(`  · ${i.name} ${signedMoney(i.amount, x.currency)}`);
  }
  lines.push('', `— ${t.settlementFooter}`, APP_STORE_URL);
  return lines.join('\n');
}
