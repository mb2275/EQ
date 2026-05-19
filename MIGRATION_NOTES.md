# Migration Notes

## v2.0.0 — Foundation (Prompt 1)

### Schema Migrations
1. **`currentPrice` → `lastClosingPrice`**: Renamed for clarity.
2. **`fiscalYear`**: Added with default `currentYear - 1`.
3. **`lastReviewedDate`**: Added, defaults to `lastPriceUpdate`.
4. **`role` on Analyst**: Added (`'admin' | 'analyst'`), MB defaults to admin.
5. **Arrays**: `thesisLinks`, `comments`, `ratingHistory`, `thesisHistory` default to `[]`.

### Data Preservation
- All migrations are idempotent (safe to re-run).
- Existing localStorage data is migrated on load via `persistence.js`.

---

## v2.1.0 — Quality-of-Life Features (Prompt 2)

### Schema Additions
1. **`currency`** (string, default `'USD'`): Added to `CompanySchema`. Supports: USD, EUR, GBP, JPY, CHF, CAD, AUD, HKD, SGD, QAR, SAR, AED.
2. **`priceHistory`** (array of `{ date: string, price: number }`, default `[]`): Added to `CompanySchema` for the price chart feature.

### Migration Behavior (v2.1)
- **Migration 4 — Currency**: If a company is missing `currency`, it is set to `'USD'`.
- **Migration 5 — Price History**: If a company is missing `priceHistory` or has an empty array, it is seeded with a single entry: `[{ date: lastPriceUpdate (date portion), price: lastClosingPrice }]`. This gives the price chart a starting point.

### Runtime Behavior
- On every successful price refresh, a new `{ date, price }` entry is appended to `priceHistory`.
- Entries are deduplicated by date (same-day overwrites).
- History is capped at 730 entries (≈2 years) by trimming the oldest.

### Backward Compatibility
- All migrations are idempotent.
- Existing data from v2.0.0 loads correctly after the new migrations.
- The `currency` field is optional with a default, so pre-existing companies work without changes.
- The `priceHistory` field is optional with a default, so pre-existing companies get a single seed entry.
