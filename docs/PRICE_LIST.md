# Price list (price-hike alerts) — updated without an App Store release

The app warns when a catalogue service raises its list price. It compares the price a
subscription was added at (`listPrice`, kept in that market's currency) with the current
catalogue price **in the same currency**. Exchange-rate moves and display-currency switches
never count as a hike (`priceFromFx` subscriptions are skipped).

## Where prices come from

1. **Hosted list (live)** – `price-list.json` on the `price-list` branch of this repository:
   https://raw.githubusercontent.com/Endo-bit/Subtrack/price-list/price-list.json
   (`PRICE_LIST_URL` in `utils/priceList.ts`). The app fetches it on launch and from the background
   task, at most every 12 hours, keeps the last good copy on the device, and lays it over the
   bundled catalogue. It is a plain GET of a public file: nothing about the user is sent.
2. **Bundled** – `data/servicePlans.ts` (+ `data/services.ts`). Used offline and before the first
   download. A hosted list older than `BUNDLED_PRICE_LIST_DATE` is ignored; a malformed file is
   rejected and the last good copy (or the bundle) is used, so a typo can't break the app.

## Changing a price (no app update)

1. Open `price-list.json` on the `price-list` branch on GitHub and press the pencil (works from a
   phone too), or ask Claude Code to do it.
2. Change the price(s) and set `updatedAt` to today (`YYYY-MM-DD`). Commit.
3. Apps pick it up within about 12 hours (GitHub caches the file for 5 minutes).

People who added that plan at the old price get one "price went up" notification and a card on
Home (`subslip-hikes-announced-v1` makes sure it is only once per hike; the very first run after
install records existing hikes silently).

## Format (schema 1)

```json
{
  "schema": 1,
  "updatedAt": "2026-12-15",
  "plans": {
    "netflix-standard": { "EUR": 13.99, "USD": 19.99, "JPY": 1590 }
  }
}
```

Plan ids are the ids built in `data/servicePlans.ts` (`<serviceId>-<planId>`). Currencies must
be ones the app supports; anything else is dropped. The list can change prices and add a market's
price for an existing plan; adding a new service or plan still needs an app release.

## Monthly check (with Claude Code)

1. `bun scripts/price-list.ts export prices.json` — current bundled list (or download the hosted one).
2. Verify each plan's price per market — the App Store listing's in-app purchase prices for that
   storefront where the service sells through the App Store, otherwise the official pricing page —
   and write the corrected file with a new `updatedAt`.
3. `bun scripts/price-list.ts diff prices.json` — review every change (▲ = rise).
4. Commit it as `price-list.json` on the `price-list` branch. Optionally copy the same prices into
   `data/servicePlans.ts` with the next release so new installs start current offline too.
