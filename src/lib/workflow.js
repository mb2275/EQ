import { DEFAULT_WORKFLOW_SETTINGS } from '../constants/index.js';

/**
 * Coverage Workflow Utilities
 * Institutional-grade coverage tracking: staleness computation, notification generation,
 * review state rendering, and shortlist filtering.
 */

// ── Days-since helper ──
function daysSince(dateStr) {
  if (!dateStr) return Infinity;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return Infinity;
  return Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
}

// ── Get most recent research activity date for a company ──
function getLastResearchActivityDate(company) {
  const dates = [];
  if (company.thesis?.date) dates.push(new Date(company.thesis.date).getTime());
  (company.comments || []).forEach(c => {
    if (c.date) dates.push(new Date(c.date).getTime());
    if (c.editedDate) dates.push(new Date(c.editedDate).getTime());
  });
  if (dates.length === 0) return null;
  return new Date(Math.max(...dates)).toISOString();
}

// ── Compute staleness for a single company ──
export function computeStaleness(company, settings = DEFAULT_WORKFLOW_SETTINGS) {
  const result = { isStale: false, initialStale: false, fullStale: false, portfolioStale: false, staleReasons: [] };

  if (company.discontinued) return result;

  if (company.coverageCategory === 'shortlist') {
    if (company.reviewStatus === 'initial_in_progress') {
      const days = daysSince(company.lastReviewedDate);
      if (days >= settings.initialReviewStaleDays) {
        result.isStale = true;
        result.initialStale = true;
        result.staleReasons.push(`Initial review stale — ${days} days since last update`);
      }
    }
    if (company.reviewStatus === 'full_in_progress') {
      const days = daysSince(company.lastReviewedDate);
      if (days >= settings.fullReviewStaleDays) {
        result.isStale = true;
        result.fullStale = true;
        result.staleReasons.push(`Full review stale — ${days} days since last update`);
      }
    }
  } else if ((company.coverageCategory || 'portfolio') === 'portfolio') {
    const lastActivity = getLastResearchActivityDate(company);
    const days = daysSince(lastActivity);
    if (days >= settings.portfolioStaleDays) {
      result.isStale = true;
      result.portfolioStale = true;
      result.staleReasons.push(`No thesis or commentary update in ${days} days`);
    }
  }

  return result;
}

// ── Compute all notifications ──
export function computeNotifications(companies, settings = DEFAULT_WORKFLOW_SETTINGS) {
  const notifications = [];

  companies.filter(c => !c.discontinued).forEach(c => {
    const stale = computeStaleness(c, settings);
    if (stale.portfolioStale) {
      const lastActivity = getLastResearchActivityDate(c);
      const days = daysSince(lastActivity);
      notifications.push({
        id: `${c.id}_portfolio_stale`,
        companyId: c.id, ticker: c.ticker, name: c.name, analyst: c.analyst,
        category: 'Portfolio — Stale Research',
        days, reason: `No thesis or commentary update in ${days} days`
      });
    }
    if (stale.initialStale) {
      const days = daysSince(c.lastReviewedDate);
      notifications.push({
        id: `${c.id}_initial_stale`,
        companyId: c.id, ticker: c.ticker, name: c.name, analyst: c.analyst,
        category: 'Shortlist — Initial Review Stale',
        days, reason: `Initial review in progress for ${days} days`
      });
    }
    if (stale.fullStale) {
      const days = daysSince(c.lastReviewedDate);
      notifications.push({
        id: `${c.id}_full_stale`,
        companyId: c.id, ticker: c.ticker, name: c.name, analyst: c.analyst,
        category: 'Shortlist — Full Review Stale',
        days, reason: `Full review in progress for ${days} days`
      });
    }
  });

  return notifications;
}

// ── Review status semantic token + label ──
// Returns a semantic token instead of Tailwind class names.
// Consumers map the token to QAIC classes at the component level.
// Tokens: 'neutral' | 'review' | 'positive'
export function getReviewStatusStyle(status) {
  switch (status) {
    case 'not_started':        return { token: 'neutral',  text: 'Not Started',    isComplete: false };
    case 'initial_in_progress': return { token: 'review',   text: 'Initial Review', isComplete: false };
    case 'initial_completed':   return { token: 'positive', text: 'Initial Review', isComplete: true };
    case 'full_in_progress':    return { token: 'review',   text: 'Full Review',    isComplete: false };
    case 'full_completed':      return { token: 'positive', text: 'Full Review',    isComplete: true };
    default:                    return { token: 'neutral',  text: 'N/A',            isComplete: false };
  }
}

/**
 * Map a review status semantic token to inline style colors.
 * Used by components that render status dot indicators.
 * @param {'neutral' | 'review' | 'positive'} token
 * @returns {{ backgroundColor: string }}
 */
export function reviewTokenToColor(token) {
  switch (token) {
    case 'positive': return { backgroundColor: 'var(--qaic-green)' };
    case 'review':   return { backgroundColor: 'var(--qaic-gold)' };
    case 'neutral':  return { backgroundColor: 'var(--fg-3)' };
    default:         return { backgroundColor: 'var(--fg-3)' };
  }
}

// ── Shortlist filter logic ──
export function filterShortlist(companies, filterKey, settings = DEFAULT_WORKFLOW_SETTINGS) {
  // companies is expected to be pre-filtered to shortlist + non-discontinued
  switch (filterKey) {
    case 'notStarted':
      return companies.filter(c => c.reviewStatus === 'not_started');
    case 'initialReview':
      return companies.filter(c => c.reviewStatus === 'initial_in_progress' || c.reviewStatus === 'initial_completed');
    case 'fullReview':
      return companies.filter(c => c.reviewStatus === 'full_in_progress' || c.reviewStatus === 'full_completed');
    case 'stale':
      return companies.filter(c => computeStaleness(c, settings).isStale);
    default:
      return companies;
  }
}

// ── Coverage Workflow Monitor matrix ──
export function buildWorkflowMatrix(companies, analysts, settings = DEFAULT_WORKFLOW_SETTINGS) {
  const active = companies.filter(c => !c.discontinued);
  return analysts.map(analyst => {
    const mine = active.filter(c => c.analyst === analyst.name);
    const portfolio = mine.filter(c => (c.coverageCategory || 'portfolio') === 'portfolio');
    const shortlist = mine.filter(c => c.coverageCategory === 'shortlist');
    const notStarted = shortlist.filter(c => c.reviewStatus === 'not_started');
    const initialReview = shortlist.filter(c => c.reviewStatus === 'initial_in_progress' || c.reviewStatus === 'initial_completed');
    const fullReview = shortlist.filter(c => c.reviewStatus === 'full_in_progress' || c.reviewStatus === 'full_completed');
    const staleCount = shortlist.filter(c => computeStaleness(c, settings).isStale).length;
    const isOverloaded = shortlist.filter(c => c.reviewStatus !== 'full_completed').length >= settings.overloadedThreshold;

    return {
      analyst: analyst.name, analystId: analyst.id,
      portfolio, shortlist, notStarted, initialReview, fullReview,
      total: mine.length, staleCount, isOverloaded
    };
  });
}

// ── Migrate existing companies (add workflow defaults if missing) ──
export function migrateCompanyWorkflowFields(company) {
  return {
    coverageCategory: company.coverageCategory || 'portfolio',
    reviewStatus: company.reviewStatus !== undefined ? company.reviewStatus : null,
    ...company
  };
}
