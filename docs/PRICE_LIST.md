# Price list (price-hike alerts)

The app warns when a catalogue service raises its list price. It compares the price a
subscription was added at (`listPrice`, kept in that market's currency) with the current
catalogue price **in the same currency**. Exchange-rate moves and display-currency switches
never count as a hike (`priceFromFx` subscriptions are skipped).

## Where prices come from

1. **Bundled** – `data/servicePlans.ts` (+ `data/services.ts`). Always present; used offline.
   `BUNDLED_PRICE_LIST_DATE` in `utils/priceList.ts` is the date they were last checked.
2. **Remote (optional, currently OFF)** – `PRICE_LIST_URL` in `utils/priceList.ts` is `''`.
   While it is empty the app makes no request and behaves exactly as with bundled prices only.
   A remote list older than the bundle is ignored; a malformed file is rejected and the last
   good copy (or the bundle) is used.

**Open decision:** where to host the JSON (e.g. a public static file). Nothing is published and
no scheduled job exists until that is agreed. Until then, price updates ship with app releases.

## Format (schema 1)

```json
{
  "schema": 1,
  "updatedAt": "2027-01-14",
  "plans": {
    "netflix-standard": { "EUR": 13.99, "USD": 19.99, "JPY": 1590 }
  }
}
```

Plan ids are the ids built in `data/servicePlans.ts` (`<serviceId>-<planId>`). Currencies must
be ones the app supports; anything else is dropped.

## Monthly check (manual, with Claude Code)

1. `bun scripts/price-list.ts export prices.json` — current bundled list.
2. Ask Claude Code to verify each plan's price on the official pricing pages for each market
   in the file, and write the corrected file with a new `updatedAt`.
3. `bun scripts/price-list.ts diff prices.json` — review every change. A rise shows as ▲.
4. Apply the agreed changes to `data/servicePlans.ts` / `data/services.ts`, bump
   `BUNDLED_PRICE_LIST_DATE`, run `npx jest`, and ship with the next release.
   (If remote hosting is approved later: publish the reviewed file there instead.)

Users are notified once per hike (`subslip-hikes-announced-v1`); the very first run after
install only records the current hikes silently, so updating never floods old hikes.
