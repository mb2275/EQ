/**
 * QAIC Chart Wrappers — Barrel Export
 *
 * Pre-themed Recharts wrappers that read QAIC design tokens.
 * Token resolution: CSS custom properties via getComputedStyle at mount,
 * with JS constants (in chartTheme.js) as fallback.
 *
 * Page-level chart instances will swap to these wrappers in a later pass.
 */
export { QAICLineChart } from './QAICLineChart.jsx';
export { QAICAreaChart } from './QAICAreaChart.jsx';
export { QAICBarChart } from './QAICBarChart.jsx';
export { resolveChartTokens, QAIC_CHART_COLORS, QAIC_SERIES_PALETTE, QAIC_AXIS, QAIC_TOOLTIP } from './chartTheme.js';
