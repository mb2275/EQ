import { CompaniesArraySchema, AnalystsArraySchema, ApiCredentialsSchema } from '../schemas/index.js';
import { INITIAL_ANALYSTS, INITIAL_COMPANIES, DEFAULT_WORKFLOW_SETTINGS } from '../constants/index.js';

const STORAGE_KEYS = {
  analysts: 'erp_analysts',
  companies: 'erp_companies',
  apiCredentials: 'erp_api_credentials',
  workflowSettings: 'erp_workflow_settings',
  migrationVersion: 'erp_migration_version'
};

const CURRENT_MIGRATION_VERSION = 2;

// --- Migration Functions (run sequentially) ---

function migrateAnalysts(analysts) {
  return analysts.map(a => ({
    ...a,
    // Migration 1: Add role field
    role: a.role || (a.name === 'MB' ? 'admin' : 'analyst')
  }));
}

function migrateCompanies(companies) {
  const currentYear = new Date().getFullYear();
  return companies.map(c => {
    const migrated = { ...c };

    // Migration 1: Rename currentPrice → lastClosingPrice
    if (migrated.currentPrice !== undefined && migrated.lastClosingPrice === undefined) {
      migrated.lastClosingPrice = migrated.currentPrice;
      delete migrated.currentPrice;
    }
    if (migrated.lastClosingPrice === undefined) {
      migrated.lastClosingPrice = migrated.targetPrice || 0;
    }

    // Migration 2: Add fiscalYear
    if (migrated.fiscalYear === undefined) {
      migrated.fiscalYear = currentYear - 1;
    }

    // Migration 3: Add lastReviewedDate
    if (!migrated.lastReviewedDate) {
      migrated.lastReviewedDate = migrated.lastPriceUpdate || new Date().toISOString();
    }

    // Ensure defaults for optional arrays
    if (!migrated.thesisLinks) migrated.thesisLinks = [];
    if (!migrated.comments) migrated.comments = [];
    if (!migrated.ratingHistory) migrated.ratingHistory = [];
    if (!migrated.thesisHistory) migrated.thesisHistory = [];

    // Migration 4: Add currency (v2.1)
    if (!migrated.currency) {
      migrated.currency = 'USD';
    }

    // Migration 5: Add priceHistory (v2.1) — seed from existing price data
    if (!migrated.priceHistory || !Array.isArray(migrated.priceHistory) || migrated.priceHistory.length === 0) {
      const seedDate = migrated.lastPriceUpdate
        ? new Date(migrated.lastPriceUpdate).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0];
      const seedPrice = migrated.lastClosingPrice || 0;
      migrated.priceHistory = seedPrice > 0
        ? [{ date: seedDate, price: seedPrice }]
        : [];
    }

    // Migration 6: Consolidate coverage workflow to single reviewStatus
    if (!migrated.coverageCategory) {
      migrated.coverageCategory = 'portfolio';
    }
    // Migrate from old dual fields if present
    if (migrated.initialReview !== undefined || migrated.fullReview !== undefined) {
      if (migrated.coverageCategory === 'portfolio') {
        migrated.reviewStatus = null;
      } else {
        const ir = migrated.initialReview;
        const fr = migrated.fullReview;
        if (fr === 'completed') migrated.reviewStatus = 'full_completed';
        else if (fr === 'in_progress') migrated.reviewStatus = 'full_in_progress';
        else if (ir === 'completed' && (!fr || fr === 'not_started')) migrated.reviewStatus = 'initial_completed';
        else if (ir === 'in_progress') migrated.reviewStatus = 'initial_in_progress';
        else migrated.reviewStatus = 'not_started';
      }
      delete migrated.initialReview;
      delete migrated.fullReview;
    }
    if (migrated.reviewStatus === undefined) {
      migrated.reviewStatus = migrated.coverageCategory === 'portfolio' ? null : 'not_started';
    }

    return migrated;
  });
}

function migrateApiCredentials(creds) {
  return {
    bloomberg: {
      apiKey: creds?.bloomberg?.apiKey || '',
      enabled: creds?.bloomberg?.enabled || false
    },
    factset: {
      username: creds?.factset?.username || '',
      apiKey: creds?.factset?.apiKey || '',
      enabled: creds?.factset?.enabled || false
    },
    alphaVantage: {
      apiKey: creds?.alphaVantage?.apiKey || '',
      enabled: creds?.alphaVantage?.enabled || false
    }
  };
}

// --- Load Functions ---

export function loadAnalysts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.analysts);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].name && parsed[0].password) {
        const migrated = migrateAnalysts(parsed);
        const result = AnalystsArraySchema.safeParse(migrated);
        if (result.success) {
          return result.data;
        }
        console.warn('Analyst validation failed, using migrated data with defaults:', result.error);
        return migrated;
      }
    }
    return INITIAL_ANALYSTS;
  } catch (err) {
    console.warn('Error loading analysts, using defaults:', err);
    return INITIAL_ANALYSTS;
  }
}

export function loadCompanies() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.companies);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const migrated = migrateCompanies(parsed);
        const result = CompaniesArraySchema.safeParse(migrated);
        if (result.success) {
          return result.data;
        }
        console.warn('Company validation failed, using migrated data:', result.error);
        return migrated;
      }
    }
    return INITIAL_COMPANIES;
  } catch (err) {
    console.warn('Error loading companies, using defaults:', err);
    try { localStorage.removeItem(STORAGE_KEYS.companies); } catch { /* noop */ }
    return INITIAL_COMPANIES;
  }
}

export function loadApiCredentials() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.apiCredentials);
    const parsed = saved ? JSON.parse(saved) : {};
    const migrated = migrateApiCredentials(parsed);
    const result = ApiCredentialsSchema.safeParse(migrated);
    return result.success ? result.data : migrated;
  } catch {
    return migrateApiCredentials({});
  }
}

export function loadWorkflowSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.workflowSettings);
    if (saved) {
      return { ...DEFAULT_WORKFLOW_SETTINGS, ...JSON.parse(saved) };
    }
    return DEFAULT_WORKFLOW_SETTINGS;
  } catch {
    return DEFAULT_WORKFLOW_SETTINGS;
  }
}

// --- Save Functions ---

export function saveAnalysts(analysts) {
  try {
    localStorage.setItem(STORAGE_KEYS.analysts, JSON.stringify(analysts));
  } catch (e) {
    console.warn('Could not save analysts to localStorage:', e);
  }
}

export function saveCompanies(companies) {
  try {
    localStorage.setItem(STORAGE_KEYS.companies, JSON.stringify(companies));
  } catch (e) {
    console.warn('Could not save companies to localStorage:', e);
  }
}

export function saveApiCredentials(credentials) {
  try {
    localStorage.setItem(STORAGE_KEYS.apiCredentials, JSON.stringify(credentials));
  } catch (e) {
    console.warn('Could not save API credentials to localStorage:', e);
  }
}

export function saveWorkflowSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.workflowSettings, JSON.stringify(settings));
  } catch (e) {
    console.warn('Could not save workflow settings to localStorage:', e);
  }
}

export function clearAllData() {
  try {
    localStorage.removeItem(STORAGE_KEYS.analysts);
    localStorage.removeItem(STORAGE_KEYS.companies);
    localStorage.removeItem(STORAGE_KEYS.workflowSettings);
  } catch (e) {
    console.warn('Could not clear localStorage:', e);
  }
}
