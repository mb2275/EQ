import { loadCompanies, loadAnalysts, loadApiCredentials, saveCompanies, saveAnalysts, saveApiCredentials } from '../store/persistence.js';
import { CompaniesArraySchema, AnalystsArraySchema, ApiCredentialsSchema } from '../schemas/index.js';
import { db } from './files.js';

/**
 * Export all platform data as a JSON backup.
 * Triggers a browser download of the file.
 */
export function exportBackup() {
  try {
    const companies = loadCompanies();
    const analysts = loadAnalysts();
    const apiCredentials = loadApiCredentials();
    const backup = {
      version: '2.1.0',
      exportedAt: new Date().toISOString(),
      companies,
      analysts,
      apiCredentials,
    };

    const json = JSON.stringify(backup, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStr = new Date().toISOString().split('T')[0];
    link.href = url;
    link.download = `erp-backup-${dateStr}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return { ok: true };
  } catch (error) {
    console.error('Backup export failed:', error);
    return { ok: false, error: error.message };
  }
}

/**
 * Parse and validate a backup file.
 * @param {File} file
 * @returns {Promise<{ ok: boolean, counts?: { companies: number, analysts: number }, data?: object, error?: string }>}
 */
export async function importBackup(file) {
  try {
    const text = await file.text();
    const data = JSON.parse(text);

    if (!data || typeof data !== 'object') {
      return { ok: false, error: 'Invalid backup file format.' };
    }

    // Validate companies
    const companiesResult = CompaniesArraySchema.safeParse(data.companies || []);
    if (!companiesResult.success) {
      const issues = companiesResult.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
      return { ok: false, error: `Company validation failed: ${issues}` };
    }

    // Validate analysts
    const analystsResult = AnalystsArraySchema.safeParse(data.analysts || []);
    if (!analystsResult.success) {
      const issues = analystsResult.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
      return { ok: false, error: `Analyst validation failed: ${issues}` };
    }

    // Validate API credentials (optional)
    let apiCredentials = null;
    if (data.apiCredentials) {
      const apiResult = ApiCredentialsSchema.safeParse(data.apiCredentials);
      if (apiResult.success) {
        apiCredentials = apiResult.data;
      }
    }

    return {
      ok: true,
      counts: {
        companies: companiesResult.data.length,
        analysts: analystsResult.data.length,
      },
      data: {
        companies: companiesResult.data,
        analysts: analystsResult.data,
        apiCredentials,
      },
    };
  } catch (error) {
    return { ok: false, error: `Failed to parse backup file: ${error.message}` };
  }
}

/**
 * Apply a validated backup — write to localStorage and reload.
 * @param {{ companies: array, analysts: array, apiCredentials?: object }} data
 */
export function applyBackup(data) {
  saveCompanies(data.companies);
  saveAnalysts(data.analysts);
  if (data.apiCredentials) {
    saveApiCredentials(data.apiCredentials);
  }
  window.location.reload();
}

/**
 * Reset all data — clears localStorage erp_* keys AND Dexie files DB.
 */
export async function resetToDefaults() {
  try {
    // Clear all erp_* localStorage keys
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('erp_')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));

    // Clear Dexie files DB
    try {
      await db.files.clear();
    } catch {
      // Dexie may not be available
    }

    window.location.reload();
  } catch (error) {
    console.error('Reset failed:', error);
    throw error;
  }
}
