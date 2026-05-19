import React, { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts';
import { resolveChartTokens } from './chartTheme.js';

/**
 * QAICAreaChart — Recharts AreaChart pre-themed with QAIC design tokens.
 *
 * Token source: CSS variables resolved via getComputedStyle at mount,
 * with JS constants as fallback.
 */
export function QAICAreaChart({
  data = [],
  dataKey = 'value',
  xDataKey = 'date',
  xTickFormatter,
  yTickFormatter,
  tooltipFormatter,
  tooltipLabelFormatter,
  height = 280,
  fillColor,
  strokeColor,
  strokeWidth = 2,
  fillOpacity = 0.15,
  children,
  margin = { top: 5, right: 10, left: 10, bottom: 5 },
  yDomain = ['auto', 'auto'],
  yWidth = 80,
}) {
  const tokens = useMemo(() => resolveChartTokens(), []);
  const areaStroke = strokeColor || tokens.colors.navy;
  const areaFill = fillColor || tokens.colors.navy;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={margin}>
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
        <Area
          type="monotone"
          dataKey={dataKey}
          stroke={areaStroke}
          fill={areaFill}
          fillOpacity={fillOpacity}
          strokeWidth={strokeWidth}
        />
        {children}
      </AreaChart>
    </ResponsiveContainer>
  );
}
