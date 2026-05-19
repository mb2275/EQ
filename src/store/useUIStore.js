import { create } from 'zustand';

export const useUIStore = create((set) => ({
  // Navigation
  tab: 'dashboard',
  companyTab: 'overview',
  setTab: (tab) => set({ tab }),
  setCompanyTab: (companyTab) => set({ companyTab }),

  // Modal state
  modal: null,
  modalData: null,
  openModal: (type, data = null) => set({ modal: type, modalData: data }),
  closeModal: () => set({ modal: null, modalData: null }),

  // Confirm modal
  confirmModal: null,
  showConfirm: (type, data, message) => set({ confirmModal: { type, data, message } }),
  closeConfirm: () => set({ confirmModal: null }),

  // Filters (clear bulk selection on change)
  search: '',
  filterSector: 'all',
  filterRating: 'all',
  filterAnalyst: 'all',
  filterCommentType: 'all',
  shortlistFilter: 'all',
  dashboardTab: 'coverage',
  setSearch: (search) => set({ search, selectedCompanyIds: new Set() }),
  setFilterSector: (filterSector) => set({ filterSector, selectedCompanyIds: new Set() }),
  setFilterRating: (filterRating) => set({ filterRating, selectedCompanyIds: new Set() }),
  setFilterAnalyst: (filterAnalyst) => set({ filterAnalyst, selectedCompanyIds: new Set() }),
  setFilterCommentType: (filterCommentType) => set({ filterCommentType }),
  setShortlistFilter: (shortlistFilter) => set({ shortlistFilter }),
  setDashboardTab: (dashboardTab) => set({ dashboardTab }),

  // Notification center
  notificationPanelOpen: false,
  setNotificationPanelOpen: (open) => set({ notificationPanelOpen: open }),

  // Sort (clear bulk selection on change)
  sortField: null,
  sortDir: 'asc',
  toggleSort: (field) => set(state => ({
    sortField: field,
    sortDir: state.sortField === field && state.sortDir === 'asc' ? 'desc' : 'asc',
    selectedCompanyIds: new Set()
  })),

  // Bulk selection
  selectedCompanyIds: new Set(),
  toggleCompanySelection: (id) => set(state => {
    const next = new Set(state.selectedCompanyIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    return { selectedCompanyIds: next };
  }),
  setSelectedCompanyIds: (ids) => set({ selectedCompanyIds: new Set(ids) }),
  clearSelectedCompanies: () => set({ selectedCompanyIds: new Set() }),

  // Export menu
  showExportMenu: false,
  setShowExportMenu: (show) => set({ showExportMenu: show }),

  // Toast notifications
  toasts: [],
  addToast: (message, type = 'error') => {
    const id = Date.now().toString();
    set(state => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }));
    }, 5000);
  },
  removeToast: (id) => set(state => ({ toasts: state.toasts.filter(t => t.id !== id) })),

  // Login form errors (inline, not alerts)
  loginError: '',
  setLoginError: (error) => set({ loginError: error })
}));
