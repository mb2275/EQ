import React, { useMemo } from 'react';
import { Line, ReferenceLine } from 'recharts';
import { QAICLineChart } from '../charts/QAICLineChart.jsx';
import { QAIC_CHART_COLORS } from '../charts/chartTheme.js';
import { formatCurrency } from '../../lib/format.js';

export function PriceChart({ company }) {
  const c = company;
  const cur = c.currency || 'USD';
  const isShortlist = c.coverageCategory === 'shortlist';

  const chartData = useMemo(() => {
    if (!c.priceHistory || c.priceHistory.length === 0) return [];
    return c.priceHistory.map(p => ({
      date: p.date,
      price: p.price
    }));
  }, [c.priceHistory]);

  if (chartData.length === 0) {
    return (
      <div className="panel p-6" style={{ borderRadius: 'var(--radius-1)' }}>
        <h3 className="font-bold mb-3" style={{ color: 'var(--qaic-navy)' }}>Price History</h3>
        <p style={{ color: 'var(--fg-2)' }}>No price data available.</p>
      </div>
    );
  }

  const targetRef = !isShortlist && c.targetPrice > 0
    ? { y: c.targetPrice, label: `Target: ${formatCurrency(c.targetPrice, cur)}`, stroke: QAIC_CHART_COLORS.green }
    : undefined;

  return (
    <div className="panel p-6" style={{ borderRadius: 'var(--radius-1)' }}>
      <h3 className="font-bold mb-3" style={{ color: 'var(--qaic-navy)' }}>Price History</h3>
      <QAICLineChart
        data={chartData}
        dataKey="price"
        xDataKey="date"
        height={280}
        strokeColor={QAIC_CHART_COLORS.navy}
        referenceLine={targetRef}
        tooltipFormatter={(value) => [formatCurrency(value, cur), 'Price']}
        yTickFormatter={(v) => v.toLocaleString()}
      />
    </div>
  );
}
