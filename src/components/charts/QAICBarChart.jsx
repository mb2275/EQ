import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts';
import { resolveChartTokens } from './chartTheme.js';

/**
 * QAICBarChart — Recharts BarChart pre-themed with QAIC design tokens.
 *
 * Token source: CSS variables resolved via getComputedStyle at mount,
 * with JS constants as fallback.
 */
export function QAICBarChart({
  data = [],
  dataKey = 'value',
  xDataKey = 'name',
  xTickFormatter,
  yTickFormatter,
  tooltipFormatter,
  tooltipLabelFormatter,
  height = 280,
  barColor,
  barRadius = [2, 2, 0, 0],
  children,
  margin = { top: 5, right: 10, left: 10, bottom: 5 },
  yDomain,
  yWidth = 60,
}) {
  const tokens = useMemo(() => resolveChartTokens(), []);
  const fill = barColor || tokens.colors.navy;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={margin}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={tokens.axis.gridColor}
          strokeWidth={0.5}
          vertical={false}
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
        <Bar
          dataKey={dataKey}
          fill={fill}
          radius={barRadius}
        />
        {children}
      </BarChart>
    </ResponsiveContainer>
  );
}
