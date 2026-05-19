/**
 * QAIC Chart Theme — Constants
 *
 * Token source: CSS variables resolved at mount via getComputedStyle.
 * This JS constants file mirrors the tokens for environments where
 * getComputedStyle is unavailable (e.g. SSR) or for static config.
 *
 * Primary chart palette drawn from the QAIC data-viz accent ramp
 * (qaic-tokens.css --accent-1 through --accent-6).
 */

// ── Brand / semantic colors (fallback if CSS vars are unavailable) ──
export const QAIC_CHART_COLORS = {
  navy:     '#002960',
  navyDeep: '#001a3d',
  maroon:   '#7D0042',
  green:    '#1F5D3A',
  gold:     '#EDB40F',
};

// ── Data-viz series palette (from theme1.xml accent ramp) ──
export const QAIC_SERIES_PALETTE = [
  '#002960',  // --accent-4 / navy
  '#0055C7',  // --accent-3 / bright blue
  '#5D8BFF',  // --accent-2 / mid blue
  '#1F5D3A',  // --qaic-green
  '#EDB40F',  // --qaic-gold
  '#7D0042',  // --qaic-maroon
];

// ── Neutrals for axis / grid ──
export const QAIC_AXIS = {
  tickColor:   '#474747',  // --fg-1
  gridColor:   '#DCE2EC',  // --border-hairline
};

// ── Tooltip ──
export const QAIC_TOOLTIP = {
  background:   '#FFFFFF',
  border:       '#DCE2EC',
  borderRadius: 2,
  fontFamily:   'Arial, Liberation Sans, Helvetica Neue, sans-serif',
  fontSize:     12,
};

/**
 * Resolve QAIC CSS custom property values from the live DOM.
 * Call at component mount to guarantee token freshness.
 * Returns an object matching the static shapes above.
 */
export function resolveChartTokens() {
  if (typeof window === 'undefined') {
    return { colors: QAIC_CHART_COLORS, series: QAIC_SERIES_PALETTE, axis: QAIC_AXIS, tooltip: QAIC_TOOLTIP };
  }
  const root = getComputedStyle(document.documentElement);
  const v = (name) => (root.getPropertyValue(name) || '').trim();

  return {
    colors: {
      navy:     v('--qaic-navy')   || QAIC_CHART_COLORS.navy,
      navyDeep: v('--qaic-navy-deep') || QAIC_CHART_COLORS.navyDeep,
      maroon:   v('--qaic-maroon') || QAIC_CHART_COLORS.maroon,
      green:    v('--qaic-green')  || QAIC_CHART_COLORS.green,
      gold:     v('--qaic-gold')   || QAIC_CHART_COLORS.gold,
    },
    series: [
      v('--accent-4') || QAIC_SERIES_PALETTE[0],
      v('--accent-3') || QAIC_SERIES_PALETTE[1],
      v('--accent-2') || QAIC_SERIES_PALETTE[2],
      v('--qaic-green') || QAIC_SERIES_PALETTE[3],
      v('--qaic-gold')  || QAIC_SERIES_PALETTE[4],
      v('--qaic-maroon') || QAIC_SERIES_PALETTE[5],
    ],
    axis: {
      tickColor: v('--fg-1')            || QAIC_AXIS.tickColor,
      gridColor: v('--border-hairline') || QAIC_AXIS.gridColor,
    },
    tooltip: {
      background:   v('--white')            || QAIC_TOOLTIP.background,
      border:       v('--border-hairline')  || QAIC_TOOLTIP.border,
      borderRadius: 2,
      fontFamily:   v('--font-sans')        || QAIC_TOOLTIP.fontFamily,
      fontSize:     12,
    },
  };
}
