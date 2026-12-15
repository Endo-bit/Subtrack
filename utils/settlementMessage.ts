import type { Strings } from '@/i18n/strings';
import { Person } from '@/types/subscription';
import { formatMoney } from '@/utils/currency';
import { personName, SettlementItem, Transfer } from '@/utils/split';

export const APP_STORE_URL = 'https://apps.apple.com/app/id6791565138';

/** "−¥600" rather than "¥-600". */
export const signedMoney = (n: number, currency: Transfer['currency']) =>
  n < 0 ? `−${formatMoney(-n, currency)}` : formatMoney(n, currency);

/**
 * What one line of a transfer means, in words. A positive item is the debtor's share of a bill
 * the creditor paid; a negative one is the creditor's share of a bill the debtor paid, which is
 * subtracted. "Aki's share · you paid" reads the same to someone who never opened the app.
 */
export function settlementItemNote(item: SettlementItem, x: Transfer, name: (id: string) => string, t: Strings): string {
  const [owner, payer] = item.amount >= 0 ? [x.from, x.to] : [x.to, x.from];
  return t.settlementItemShare.replace('{name}', name(owner)).replace('{payer}', name(payer));
}

/** "+¥763" / "−¥540" when a transfer nets several bills; a plain amount when it is just one. */
export const itemMoney = (n: number, x: Transfer) =>
  x.items.length > 1 && n > 0 ? `+${formatMoney(n, x.currency)}` : signedMoney(n, x.currency);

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
    lines.push(
      t.settlementPaysLine
        .replace('{from}', name(x.from))
        .replace('{to}', name(x.to))
        .replace('{amount}', formatMoney(x.amount, x.currency)),
    );
    for (const i of x.items) lines.push(`  ${i.name} ${itemMoney(i.amount, x)} (${settlementItemNote(i, x, name, t)})`);
    lines.push('');
  }
  if (open.length > 0) lines.push(t.settlementExplain, '');
  lines.push(`— ${t.settlementFooter}`, APP_STORE_URL);
  return lines.join('\n');
}
