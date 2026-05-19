# QAIC Design System — Drop-in Bundle

A self-contained set of CSS files, logo assets and component conventions for the
**Qatari Algerian Investment Company** corporate identity. Built originally for
the QAIC Equity Research Platform; portable to any web framework.

The aesthetic: institutional buy-side / corporate-finance — navy + maroon + gold
palette derived from the QAIC arch logo, Arial throughout, hairline borders,
square corners, tabular numerals, restrained motion.

---

## What's in the bundle

```
qaic-design-bundle/
├── README.md                     ← you are here
├── css/
│   ├── qaic-tokens.css           ← colour / type / spacing tokens (the foundation)
│   ├── qaic-platform.css         ← base component styles (panels, tables, modals, KPIs)
│   └── qaic-platform-v2.css      ← refined buy-side overrides (sparklines, hero strips, denser tables)
├── assets/
│   ├── qaic-logo-mark.jpeg       ← square logo mark (favicon, avatars)
│   └── qaic-logo-tagline.jpg     ← horizontal lockup with tagline
└── examples/
    └── minimal.html              ← one-file example showing every component
```

---

## Install — 3 steps

### 1 · Copy the files

Drop `qaic-design-bundle/css/` into your project's static-assets directory
(`public/`, `static/`, `assets/`, whatever your framework uses).

Drop `qaic-design-bundle/assets/` into the same place — your logos should be
served from a public URL.

### 2 · Link the stylesheets

In your **root layout / index.html / `_app` file**, add three `<link>` tags
**in this exact order**:

```html
<link rel="stylesheet" href="/qaic-design-bundle/css/qaic-tokens.css" />
<link rel="stylesheet" href="/qaic-design-bundle/css/qaic-platform.css" />
<link rel="stylesheet" href="/qaic-design-bundle/css/qaic-platform-v2.css" />
```

Order matters:
- **tokens** declares the CSS variables
- **platform** uses them for component base styles
- **v2** refines the look for a denser, buy-side feel

### 3 · Use the conventions

In your components, reference the design-token variables directly:

```css
.my-button {
  background: var(--qaic-navy);
  color: var(--white);
  font-family: var(--font-sans);
  font-size: var(--fs-caption);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  padding: 8px 16px;
  border: 0;
  border-radius: var(--radius-1);
}
```

Or use the prebuilt component classes (full list in `examples/minimal.html`):

```html
<button class="btn">Primary action</button>
<button class="btn btn--ghost">Secondary</button>
<button class="btn btn--maroon">Danger</button>

<span class="chip chip--positive">▲ Positive</span>
<span class="chip chip--neutral">— Neutral</span>
<span class="chip chip--negative">▼ Negative</span>
```

---

## The design tokens — quick reference

### Brand colours
| Token | Value | Use |
|---|---|---|
| `--qaic-navy`        | `#002960` | Primary brand, headers, table heads |
| `--qaic-navy-deep`   | `#001a3d` | Pressed / hover for navy surfaces |
| `--qaic-maroon`      | `#7D0042` | Confidentiality stamp, negative ratings, danger |
| `--qaic-green`       | `#1F5D3A` | Positive ratings, gains |
| `--qaic-gold`        | `#EDB40F` | Hyperlinks, accent, price-line in charts |

### Neutrals
| Token | Value | Use |
|---|---|---|
| `--white`     | `#FFFFFF` | Page background |
| `--bg-tint`   | `#F7F9FC` | Subtle panel tint |
| `--bg-panel`  | `#EFF2F8` | Card / inset panel |
| `--border-hairline` | `#DCE2EC` | Default 1px borders |
| `--fg-1`      | `#474747` | Primary body text |
| `--fg-2`      | `#808080` | Secondary / metadata |
| `--fg-3`      | `#909090` | Tertiary / captions |

### Type
- Family: `var(--font-sans)` = Arial fallback chain (no webfont needed)
- Scale: `--fs-display` 40px · `--fs-h1` 29px · `--fs-h2` 24px · `--fs-h3` 18px · `--fs-body` 16px · `--fs-small` 13px · `--fs-caption` 11px · `--fs-meta` 10px
- Tracking: `--tracking-stamp` `0.18em` (for the "STRICTLY PRIVATE & CONFIDENTIAL" stamp pattern)

### Spacing (4-pt grid)
`--space-1` 4px · `--space-2` 8px · `--space-3` 12px · `--space-4` 16px · `--space-5` 24px · `--space-6` 32px · `--space-7` 48px · `--space-8` 64px

### Radii
`--radius-0` 0 · `--radius-1` 2px · `--radius-2` 4px · `--radius-pill` 999px

This is a **corporate-finance** aesthetic — keep radii at 0–2px. Avoid 8px+
rounded corners; they read as consumer-tech and break the visual voice.

---

## Component library — what's pre-built

The `qaic-platform.css` + `v2.css` sheets ship with these classes:

**Layout** · `.app-shell` · `.app-header` · `.app-main` · `.stamp-bar` · `.section-title` · `.hero-strip`

**Panels** · `.panel` · `.panel__head` · `.panel__body` · `.empty-state`

**Tables** · `.coverage-table` · `.data-table` · with `.num`, `.num.strong`, `.ccy` modifiers

**KPI tiles** · `.kpi-row` · `.kpi` · with `.kpi--positive`, `.kpi--negative`, `.kpi--neutral`, `.kpi--review`, `.kpi--total` variants

**Buttons** · `.btn` · `.btn--ghost` · `.btn--maroon` · `.btn--sm`

**Chips** · `.chip` · `.chip--positive` · `.chip--neutral` · `.chip--negative` · `.chip--review` · `.chip--type`

**Forms** · `.input` · `.select` · `.field` · `.filter-bar` · `.filter-segment`

**Modals** · `.modal-scrim` · `.modal` · `.modal__head` · `.modal__body` · `.modal__foot`

**Data viz** · `.upside-bar` · `.sector-row` · `.kpi__dist-bar`

See `examples/minimal.html` for a live render of all of these.

---

## Prompts for AI codegen tools (Antigravity, v0, Cursor, etc.)

Paste this into a system prompt or initial prompt to anchor the AI to the
QAIC design language:

> "Apply the QAIC design system. CSS variables for colours: `--qaic-navy` (primary), `--qaic-maroon` (negative/confidential), `--qaic-green` (positive), `--qaic-gold` (accent). Type: Arial throughout via `var(--font-sans)`. Square corners (`border-radius: 0` or `2px` max), hairline 1px borders in `#DCE2EC`. Tabular numerals on all financial figures: `font-variant-numeric: tabular-nums`. Section titles use 0.18em letter-spaced uppercase eyebrows over navy titles. Table headers are navy backgrounds with white uppercase 9.5pt labels. Avoid: gradients (except subtle navy on chrome), emoji, rounded modern affordances, drop shadows beyond `0 1px 2px rgba(0,41,96,0.03)`. The voice is institutional buy-side, not consumer-tech."

---

## Framework recipes

### Plain HTML
Just link the CSS files in `<head>` and use the classes directly.

### Next.js (App Router)
1. Put the CSS files in `public/qaic/css/`
2. In `app/layout.tsx`, add to `<head>`:
   ```tsx
   <link rel="stylesheet" href="/qaic/css/qaic-tokens.css" />
   <link rel="stylesheet" href="/qaic/css/qaic-platform.css" />
   <link rel="stylesheet" href="/qaic/css/qaic-platform-v2.css" />
   ```

### Vite / CRA
1. Put the CSS files in `src/styles/qaic/`
2. In `src/main.tsx` or `src/index.tsx`:
   ```ts
   import './styles/qaic/qaic-tokens.css';
   import './styles/qaic/qaic-platform.css';
   import './styles/qaic/qaic-platform-v2.css';
   ```

### Tailwind project
Extend your `tailwind.config.js` with the QAIC tokens:
```js
module.exports = {
  theme: {
    extend: {
      colors: {
        qaic: {
          navy:      '#002960',
          'navy-deep':'#001a3d',
          maroon:    '#7D0042',
          'maroon-dark': '#700000',
          green:     '#1F5D3A',
          gold:      '#EDB40F',
        },
      },
      fontFamily: {
        sans: ['Arial', 'Liberation Sans', 'Helvetica Neue', 'sans-serif'],
      },
      letterSpacing: {
        stamp: '0.18em',
      },
    },
  },
};
```
Then **also** include `qaic-tokens.css` so the `--qaic-*` variables are
available for any non-Tailwind CSS you write.

---

## Maintenance notes

- The tokens file is the single source of truth. Override anything by setting
  variables at a more specific scope (e.g. `.dark-mode { --bg-page: #0E1320; }`).
- The `v2.css` sheet is purely additive — to roll back to the simpler v1 look,
  just don't include `qaic-platform-v2.css`.
- Logos: don't recolour or stretch. Use `qaic-logo-mark.jpeg` for square
  contexts (favicon, header avatar) and `qaic-logo-tagline.jpg` for horizontal
  contexts (page footer, hero, login cover).

---

*QAIC Design System · Compiled May 2026*
