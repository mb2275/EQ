// Centralized formatting utilities
// All monetary/number display should go through these functions

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', JPY: '¥', CHF: 'CHF', CAD: 'C$',
  AUD: 'A$', HKD: 'HK$', SGD: 'S$', QAR: 'QR', SAR: 'SR', AED: 'AED'
};

/**
 * Format a monetary value with the correct currency symbol/code.
 * @param {number} amount
 * @param {string} currency - ISO 4217 code (default 'USD')
 * @param {{ compact?: boolean }} options
 */
export function formatCurrency(amount, currency = 'USD', { compact = false } = {}) {
  if (amount == null || isNaN(amount)) return '—';
  try {
    const opts = {
      style: 'currency',
      currency,
      minimumFractionDigits: compact ? 0 : 2,
      maximumFractionDigits: compact ? 1 : 2,
    };
    if (compact) {
      opts.notation = 'compact';
      opts.compactDisplay = 'short';
    }
    return new Intl.NumberFormat('en-US', opts).format(amount);
  } catch {
    // Fallback if the currency code is not supported by Intl
    const sym = CURRENCY_SYMBOLS[currency] || currency + ' ';
    return `${sym}${amount.toFixed(compact ? 0 : 2)}`;
  }
}

/**
 * Format a generic number.
 * @param {number} value
 * @param {number} decimals
 */
export function formatNumber(value, decimals = 2) {
  if (value == null || isNaN(value)) return '—';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format a percentage with a sign prefix.
 * Input `12.34` → `"+12.3%"`;  Input `-5.0` → `"-5.0%"`
 * @param {number} value
 * @param {number} decimals
 */
export function formatPercent(value, decimals = 1) {
  if (value == null || isNaN(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export const SUPPORTED_CURRENCIES = [
  'USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'HKD', 'SGD', 'QAR', 'SAR', 'AED'
];
