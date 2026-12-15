# Subslip price list

`price-list.json` is the catalogue price list the Subslip app downloads (plain GET, no user data).
Edit it here — on GitHub's web editor is fine — and every installed app picks up the change within
about 12 hours. No App Store update needed.

Rules (the app rejects anything else):
- `schema` stays `1`.
- `updatedAt` is the date you checked the prices, `YYYY-MM-DD`. Bump it on every edit.
- `plans` keys are plan ids from the app (`data/servicePlans.ts`); values are prices per currency
  code (`EUR`, `USD`, `JPY`, …). Unknown plans or currencies are ignored.

A rise against a price someone added a subscription at sends them one "price went up" notification.
See `docs/PRICE_LIST.md` on the main branch for the monthly check.
