import { create } from 'zustand';
import { loadAnalysts, loadCompanies, loadApiCredentials, loadWorkflowSettings, saveAnalysts, saveCompanies, saveApiCredentials, saveWorkflowSettings, clearAllData } from './persistence.js';
import { INITIAL_ANALYSTS, INITIAL_COMPANIES, DEFAULT_WORKFLOW_SETTINGS } from '../constants/index.js';

export const useAppStore = create((set, get) => ({
  // Auth state
  loggedIn: false,
  user: null,

  // Core data
  analysts: loadAnalysts(),
  companies: loadCompanies(),
  apiCredentials: loadApiCredentials(),
  workflowSettings: loadWorkflowSettings(),

  // Selected company (derived by id — no duplicated state)
  selectedCompanyId: null,

  // Computed selector: derive selected company from companies list
  getSelectedCompany: () => {
    const { companies, selectedCompanyId } = get();
    if (!selectedCompanyId) return null;
    return companies.find(c => c.id === selectedCompanyId) || null;
  },

  // Price state
  lastPriceRefresh: null,
  priceLoading: false,
  priceRefreshError: null,

  // Admin messages
  adminMessage: { type: '', text: '' },

  // --- Auth Actions ---
  login: (email, password) => {
    const { analysts } = get();
    const analyst = analysts.find(a => a.email === email && a.password === password);
    if (analyst) {
      set({ loggedIn: true, user: analyst });
      return true;
    }
    return false;
  },

  logout: () => {
    set({ loggedIn: false, user: null, selectedCompanyId: null });
  },

  // --- Company Actions ---
  setCompanies: (companies) => {
    set({ companies });
    saveCompanies(companies);
  },

  addCompany: (company) => {
    const companies = [...get().companies, company];
    set({ companies });
    saveCompanies(companies);
  },

  updateCompany: (id, updates) => {
    const companies = get().companies.map(c => c.id === id ? { ...c, ...updates } : c);
    set({ companies });
    saveCompanies(companies);
  },

  deleteCompany: (id) => {
    const companies = get().companies.filter(c => c.id !== id);
    const selectedCompanyId = get().selectedCompanyId === id ? null : get().selectedCompanyId;
    set({ companies, selectedCompanyId });
    saveCompanies(companies);
  },

  selectCompany: (id) => {
    set({ selectedCompanyId: id });
  },

  clearSelection: () => {
    set({ selectedCompanyId: null });
  },

  // --- Analyst Actions ---
  setAnalysts: (analysts) => {
    set({ analysts });
    saveAnalysts(analysts);
  },

  addAnalyst: (analyst) => {
    const analysts = [...get().analysts, analyst];
    set({ analysts });
    saveAnalysts(analysts);
  },

  updateAnalyst: (id, updates) => {
    const { analysts, user, companies } = get();
    const oldAnalyst = analysts.find(a => a.id === id);
    const updatedAnalysts = analysts.map(a => a.id === id ? { ...a, ...updates } : a);

    let updatedCompanies = companies;
    if (oldAnalyst && updates.name && oldAnalyst.name !== updates.name) {
      updatedCompanies = companies.map(c =>
        c.analyst === oldAnalyst.name ? { ...c, analyst: updates.name } : c
      );
    }

    const newState = { analysts: updatedAnalysts, companies: updatedCompanies };
    if (user?.id === id) {
      newState.user = { ...user, ...updates };
    }
    set(newState);
    saveAnalysts(updatedAnalysts);
    saveCompanies(updatedCompanies);
  },

  deleteAnalystWithReassignment: (analystId, reassignToId) => {
    const { analysts, companies, user } = get();

    // Guard: cannot delete yourself
    if (user?.id === analystId) return false;

    const toDelete = analysts.find(a => a.id === analystId);
    const reassignTo = analysts.find(a => a.id === reassignToId);
    if (!toDelete || !reassignTo) return false;

    // Guard: cannot delete last admin
    const admins = analysts.filter(a => a.role === 'admin');
    if (toDelete.role === 'admin' && admins.length <= 1) return false;

    const updatedCompanies = companies.map(c =>
      c.analyst === toDelete.name ? { ...c, analyst: reassignTo.name } : c
    );
    const updatedAnalysts = analysts.filter(a => a.id !== analystId);

    set({ analysts: updatedAnalysts, companies: updatedCompanies });
    saveAnalysts(updatedAnalysts);
    saveCompanies(updatedCompanies);
    return true;
  },

  // --- API Credentials ---
  setApiCredentials: (credentials) => {
    set({ apiCredentials: credentials });
    saveApiCredentials(credentials);
  },

  // --- Workflow Settings ---
  setWorkflowSettings: (settings) => {
    set({ workflowSettings: settings });
    saveWorkflowSettings(settings);
  },

  // Guarded admin actions
  resetAnalystPassword: (analystId, newPassword, role) => {
    const { user } = get();
    if (user?.role !== 'admin') return false;
    const analysts = get().analysts.map(a =>
      a.id === analystId ? { ...a, password: newPassword } : a
    );
    set({ analysts });
    saveAnalysts(analysts);
    return true;
  },

  modifyApiCredentials: (credentials) => {
    const { user } = get();
    if (user?.role !== 'admin') return false;
    set({ apiCredentials: credentials });
    saveApiCredentials(credentials);
    return true;
  },

  // --- Price state ---
  setPriceLoading: (loading) => set({ priceLoading: loading }),
  setLastPriceRefresh: (timestamp) => set({ lastPriceRefresh: timestamp }),
  setPriceRefreshError: (error) => set({ priceRefreshError: error }),

  // --- Admin messages ---
  setAdminMessage: (message) => {
    set({ adminMessage: message });
    if (message.text) {
      setTimeout(() => set({ adminMessage: { type: '', text: '' } }), 5000);
    }
  },

  // --- Reset data ---
  resetAllData: () => {
    clearAllData();
    set({
      analysts: INITIAL_ANALYSTS,
      companies: INITIAL_COMPANIES,
      workflowSettings: DEFAULT_WORKFLOW_SETTINGS,
      selectedCompanyId: null
    });
  }
}));
