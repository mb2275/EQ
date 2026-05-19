/**
 * Rating Helpers — Single Source of Truth
 * Returns semantic tokens that components map to QAIC classes at the component level.
 *
 * Token meanings:
 *   'positive'  → green / upward sentiment
 *   'neutral'   → gold / flat sentiment
 *   'negative'  → maroon / downward sentiment
 *   'review'    → navy / under consideration
 */

/**
 * Map a rating string to a semantic color token.
 * @param {string} rating — 'Positive' | 'Neutral' | 'Negative' | 'Under Review' | any
 * @returns {'positive' | 'neutral' | 'negative' | 'review'}
 */
export function ratingToken(rating) {
  switch (rating) {
    case 'Positive':    return 'positive';
    case 'Neutral':     return 'neutral';
    case 'Negative':    return 'negative';
    default:            return 'review';
  }
}

/**
 * Map a rating string to an icon descriptor.
 * Returns a plain object so the consumer can render however it likes
 * (e.g. Lucide React component, SVG string, etc.).
 *
 * @param {string} rating
 * @returns {'trending-up' | 'minus' | 'trending-down' | 'clock'}
 */
export function ratingIconName(rating) {
  switch (rating) {
    case 'Positive':    return 'trending-up';
    case 'Neutral':     return 'minus';
    case 'Negative':    return 'trending-down';
    default:            return 'clock';
  }
}
