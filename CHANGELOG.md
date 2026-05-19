# Changelog

## v2.1.0 — Quality-of-Life Features

### Section 1 — Schema & Formatting Foundation
- Extended `CompanySchema` with `currency` and `priceHistory` fields.
- Added idempotent migration for `currency` (default USD) and `priceHistory` (seeded from existing price data).
- Created `src/lib/format.js` with `formatCurrency()`, `formatNumber()`, and `formatPercent()`.
- Created `<CurrencyDisplay>` wrapper component.

### Section 2 — Multi-Currency Support
- Added currency selector dropdown (12 currencies: USD, EUR, GBP, JPY, CHF, CAD, AUD, HKD, SGD, QAR, SAR, AED) to Add/Edit Company modals.
- Currency auto-populated from ISIN lookup when available.
- Replaced all hardcoded `$` symbols with `formatCurrency()` / `<CurrencyDisplay>` across Dashboard, Company Overview, Thesis, Rating History, and modals.
- CSV exports include a `Currency` column on Coverage List, Rating History, and Thesis Summaries.
- PDF export uses `formatCurrency()` for all monetary values and includes currency code in header.

### Section 3 — Price Chart
- Price history appended on every successful price refresh (deduped by date, capped at 730 entries).
- Built `<PriceChart>` using Recharts with date X-axis, price Y-axis, and dashed target price reference line.
- Range toggle: 30D / 90D / 1Y / All (default 90D).
- Tooltip shows formatted currency. Responsive height (280px desktop, 200px mobile).
- Empty state when < 2 history entries.
- Chart rendered in CompanyOverview above Revenue Breakdown.

### Section 4 — Backup / Restore / Import
- Created `src/lib/backup.js` with `exportBackup()`, `importBackup()`, `applyBackup()`, `resetToDefaults()`.
- Export downloads `erp-backup-{date}.json` with full state.
- Import validates with Zod, shows confirmation with counts before applying.
- Reset requires typing `RESET` to confirm, clears localStorage and Dexie.
- Data Management section added to Admin page (admin-only).

### Section 5 — Bulk Actions
- Checkbox column on dashboard table (header checkbox selects/deselects all visible rows).
- Selection state in `useUIStore` as `selectedCompanyIds`, cleared on filter/sort change.
- `<BulkActionBar>` sticky at viewport bottom with: Reassign Analyst, Change Sector, Mark as Reviewed, Discontinue, Export Selected CSV, Clear Selection.
- Destructive actions (Discontinue) confirm before applying.

### Section 6 — Keyboard Shortcuts
- `useKeyboardShortcuts` hook with input-field guard (except Esc).
- `/` — focuses dashboard search input.
- `Esc` — closes modal, deselects bulk rows.
- `Cmd/Ctrl+S` — saves current modal.
- `Cmd/Ctrl+K` — opens Quick Search palette (fuzzy ticker/name match, up to 8 results).
- `g d` / `g a` / `g x` — sequential navigation (within 1s).
- `?` — opens Shortcuts Help Modal.
- Help icon added to header.

### Section 7 — Mobile Responsiveness
- Dashboard stat cards: responsive grid (2 → 3 → 6 columns).
- Dashboard table converts to card list on `<md` screens.
- Modals go full-height on mobile with sticky header.
- Header collapses to hamburger menu on mobile.
- Navigation tabs scroll horizontally on small screens.
- Add/Edit modal grids: `grid-cols-1 sm:grid-cols-2`.
- Analyst cards: `grid-cols-1 lg:grid-cols-2`.
- Revenue breakdown: `grid-cols-1 md:grid-cols-2`.
- Admin panel: `grid-cols-1 lg:grid-cols-2`.

### Section 8 — Dark Mode
- Configured Tailwind `darkMode: 'class'`.
- `useTheme()` hook: reads `erp_theme` from localStorage, listens to `prefers-color-scheme`, manages `dark` class.
- `<ThemeToggle>` — three-state cycle (Sun → Moon → Monitor) in header.
- Full dark mode audit: backgrounds, text, borders, hover states, rating pills, modals, Tiptap editor, Recharts chart, login page, dropdowns.

### Section 9 — Print Stylesheet
- Global `@media print` block hides header, nav, buttons, modals, bulk bar, theme toggle.
- Forces white background and black text.
- Company detail page renders all sections (Overview + Thesis + Commentary) in print.
- Print-only header with ticker, name, analyst, rating, target, last close, date.
- Page-break rules between sections.
- Print button added next to Export on company detail page.

---

## v2.0.0 — Foundation (Prompt 1)

- Modular file structure under `src/`.
- Zod schemas for all data models.
- Zustand stores (`useAppStore`, `useUIStore`) with localStorage persistence.
- Tiptap-based rich text editor with DOMPurify sanitization.
- Role-based admin access control.
- Dexie-backed file attachments.
- PDF export with HTML rendering via html2canvas.
- Yahoo Finance removed; "simulated prices" hack removed.
- Bloomberg, FactSet, Alpha Vantage API integration.
- ISIN lookup (Bloomberg → FactSet → OpenFIGI).
