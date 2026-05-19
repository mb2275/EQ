import React from 'react';
import { formatCurrency } from '../../lib/format.js';

/**
 * Render a formatted currency value.
 * @param {{ amount: number, currency?: string, compact?: boolean, className?: string }} props
 */
export function CurrencyDisplay({ amount, currency = 'USD', compact = false, className = '' }) {
  return (
    <span className={className}>
      {formatCurrency(amount, currency, { compact })}
    </span>
  );
}
