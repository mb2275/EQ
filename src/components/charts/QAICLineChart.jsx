import React, { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine
} from 'recharts';
import { resolveChartTokens, QAIC_CHART_COLORS, QAIC_AXIS, QAIC_TOOLTIP, QAIC_SERIES_PALETTE } from './chartTheme.js';

/**
 * QAICLineChart — Recharts LineChart pre-themed with QAIC design tokens.
 *
 * Token source: CSS variables resolved via getComputedStyle at mount,
 * with JS constants as fallback.
 *
 * Props:
 *   data          — Recharts data array
 *   dataKey       — key for the Y-axis value
 *   xDataKey      — key for the X-axis category
 *   xTickFormatter — optional formatter for x-axis labels
 *   yTickFormatter — optional formatter for y-axis labels
 *   tooltipFormatter — optional formatter for tooltip values
 *   tooltipLabelFormatter — optional formatter for tooltip labels
 *   referenceLine — optional { y, label, stroke } for target / threshold line
 *   height        — chart height (default 280)
 *   strokeColor   — override the line color (CSS value or QAIC token)
 *   strokeWidth   — line width (default 2)
 *   children      — additional Recharts elements
 */
export function QAICLineChart({
  data = [],
  dataKey = 'value',
  xDataKey = 'date',
  xTickFormatter,
  yTickFormatter,
  tooltipFormatter,
  tooltipLabelFormatter,
  referenceLine,
  height = 280,
  strokeColor,
  strokeWidth = 2,
  children,
  margin = { top: 5, right: 10, left: 10, bottom: 5 },
  yDomain = ['auto', 'auto'],
  yWidth = 80,
}) {
  const tokens = useMemo(() => resolveChartTokens(), []);
  const lineColor = strokeColor || tokens.colors.gold;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={margin}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={tokens.axis.gridColor}
          strokeWidth={0.5}
        />
        <XAxis
          dataKey={xDataKey}
          tickFormatter={xTickFormatter}
          tick={{ fill: tokens.axis.tickColor, fontSize: 11, fontFamily: tokens.tooltip.fontFamily }}
          stroke={tokens.axis.gridColor}
        />
        <YAxis
          domain={yDomain}
          tickFormatter={yTickFormatter}
          tick={{ fill: tokens.axis.tickColor, fontSize: 11, fontFamily: tokens.tooltip.fontFamily }}
          stroke={tokens.axis.gridColor}
          width={yWidth}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: tokens.tooltip.background,
            border: `1px solid ${tokens.tooltip.border}`,
            borderRadius: tokens.tooltip.borderRadius,
            fontFamily: tokens.tooltip.fontFamily,
            fontSize: tokens.tooltip.fontSize,
          }}
          labelStyle={{ color: tokens.axis.tickColor }}
          formatter={tooltipFormatter}
          labelFormatter={tooltipLabelFormatter}
        />
        {referenceLine && (
          <ReferenceLine
            y={referenceLine.y}
            stroke={referenceLine.stroke || tokens.colors.green}
            strokeDasharray="6 4"
            label={referenceLine.label ? {
              value: referenceLine.label,
              position: 'insideTopRight',
              fill: referenceLine.stroke || tokens.colors.green,
              fontSize: 11,
              fontFamily: tokens.tooltip.fontFamily,
            } : undefined}
          />
        )}
        <Line
          type="monotone"
          dataKey={dataKey}
          stroke={lineColor}
          strokeWidth={strokeWidth}
          dot={false}
          activeDot={{ r: 4, fill: tokens.colors.navy }}
        />
        {children}
      </LineChart>
    </ResponsiveContainer>
  );
}
