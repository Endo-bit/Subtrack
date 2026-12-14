/**
 * Price list tooling (run with bun; nothing here publishes or uploads anything).
 *
 *   bun scripts/price-list.ts export [out.json]   Write the bundled catalogue prices as a price list.
 *   bun scripts/price-list.ts diff <new.json>     Show what a candidate list changes vs the bundle.
 *
 * See docs/PRICE_LIST.md for the monthly check.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { PRESET_SERVICES } from '../data/services';
import { BUNDLED_PRICE_LIST_DATE, parsePriceList, priceListFromPresets } from '../utils/priceList';

const [cmd, arg] = process.argv.slice(2);
const bundled = priceListFromPresets(PRESET_SERVICES, BUNDLED_PRICE_LIST_DATE);

if (cmd === 'export') {
  const json = JSON.stringify(bundled, null, 2) + '\n';
  if (arg) writeFileSync(arg, json);
  else process.stdout.write(json);
} else if (cmd === 'diff' && arg) {
  const next = parsePriceList(JSON.parse(readFileSync(arg, 'utf8')));
  if (!next) {
    console.error('Not a valid price list (schema 1, updatedAt YYYY-MM-DD, plans{}).');
    process.exit(1);
  }
  if (next.updatedAt <= bundled.updatedAt) {
    console.warn(`updatedAt ${next.updatedAt} is not newer than the bundle (${bundled.updatedAt}); the app would ignore it.`);
  }
  let changes = 0;
  for (const [planId, prices] of Object.entries(next.plans)) {
    const before = bundled.plans[planId];
    if (!before) {
      console.log(`? ${planId}: unknown plan id (ignored by the app)`);
      continue;
    }
    for (const [cur, price] of Object.entries(prices)) {
      const old = (before as Record<string, number | undefined>)[cur];
      if (old === price) continue;
      changes++;
      const pct = old ? ` (${(((price as number) / old - 1) * 100).toFixed(1)}%)` : ' (new market)';
      console.log(`${(price as number) > (old ?? 0) ? '▲' : '▼'} ${planId} ${cur}: ${old ?? '—'} → ${price}${pct}`);
    }
  }
  console.log(`${changes} price change(s).`);
} else {
  console.error('usage: bun scripts/price-list.ts export [out.json] | diff <new.json>');
  process.exit(2);
}
