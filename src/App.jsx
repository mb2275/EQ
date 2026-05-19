import React, { useEffect, useCallback, useState } from 'react';
import { format } from 'date-fns';
import { useAppStore } from './store/useAppStore.js';
import { useUIStore } from './store/useUIStore.js';
import { fetchBulkPrices } from './lib/prices.js';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js';
import { Header } from './components/layout/Header.jsx';
import { NavBar } from './components/layout/NavBar.jsx';
import { ConfirmModal } from './components/shared/ConfirmModal.jsx';
import { BulkActionBar } from './components/shared/BulkActionBar.jsx';
import { ShortcutsHelpModal } from './components/shared/ShortcutsHelpModal.jsx';
import { QuickSearchPalette } from './components/shared/QuickSearchPalette.jsx';
import AppModals from './components/modals/AppModals.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CompanyDetailPage from './pages/CompanyDetailPage.jsx';
import AnalystsPage from './pages/AnalystsPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

const TOAST_STYLES = {
  error:   { background: 'var(--qaic-maroon)', color: 'var(--white)' },
  success: { background: 'var(--qaic-green)',  color: 'var(--white)' },
  info:    { background: 'var(--qaic-navy)',   color: 'var(--white)' },
  warning: { background: 'var(--qaic-gold)',   color: 'var(--grey-900)' },
};

function ToastContainer() {
  const { toasts, removeToast } = useUIStore();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed top-4 right-4 z-[100]" role="status" aria-live="polite"
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      {toasts.map(t => {
        const s = TOAST_STYLES[t.type] || TOAST_STYLES.success;
        return (
          <div key={t.id} className="toast-enter flex items-center gap-2"
            style={{ ...s, padding: '10px 16px', fontSize: 'var(--fs-small)', fontWeight: 700, border: '1px solid rgba(0,0,0,0.08)', borderRadius: 0, boxShadow: '0 1px 2px rgba(0,41,96,0.03)' }}>
            <span>{t.message}</span>
            <button onClick={() => removeToast(t.id)} style={{ opacity: 0.7, marginLeft: 'var(--space-2)' }}
              onMouseEnter={e => e.currentTarget.style.opacity = 1}
              onMouseLeave={e => e.currentTarget.style.opacity = 0.7}>×</button>
          </div>
        );
      })}
    </div>
  );
}

function StampBar() {
  return (
    <div className="stamp-bar print:hidden">
      <div>STRICTLY PRIVATE &amp; CONFIDENTIAL</div>
      <div className="right">{format(new Date(), 'dd MMM yyyy').toUpperCase()}</div>
    </div>
  );
}

export default function App() {
  const { loggedIn, companies, apiCredentials, user, setCompanies, setPriceLoading, setLastPriceRefresh, setPriceRefreshError, updateCompany, deleteCompany, deleteAnalystWithReassignment, resetAnalystPassword, setAdminMessage } = useAppStore();
  const { tab, confirmModal, closeConfirm, addToast } = useUIStore();

  // Keyboard shortcuts
  const [showHelp, setShowHelp] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  useKeyboardShortcuts({
    onToggleHelp: () => setShowHelp(p => !p),
    onToggleSearch: () => setShowSearch(p => !p),
  });

  // Price fetch on login — appends to priceHistory
  const refreshPrices = useCallback(async () => {
    if (!companies || companies.length === 0) return;
    setPriceLoading(true);
    setPriceRefreshError(null);
    try {
      const config = { bloombergConfig: apiCredentials.bloomberg, factsetConfig: apiCredentials.factset, alphaVantageConfig: apiCredentials.alphaVantage };
      const priceResults = await fetchBulkPrices(companies.filter(c => !c.discontinued).map(c => c.ticker), config);
      const now = new Date().toISOString();
      const today = format(new Date(), 'yyyy-MM-dd');
      const hasAnyPrice = Object.keys(priceResults).length > 0;
      const updated = companies.map(c => {
        const p = priceResults[c.ticker];
        if (p?.price) {
          const newPrice = parseFloat(p.price.toFixed(2));
          // Append to priceHistory, dedup by date, cap at 730
          let history = [...(c.priceHistory || [])];
          const existingIdx = history.findIndex(h => h.date === today);
          if (existingIdx >= 0) {
            history[existingIdx] = { date: today, price: newPrice };
          } else {
            history.push({ date: today, price: newPrice });
          }
          // Trim oldest if over 730
          if (history.length > 730) {
            history = history.slice(history.length - 730);
          }
          return { ...c, lastClosingPrice: newPrice, priceSource: p.source, lastPriceUpdate: now, priceHistory: history };
        }
        return c;
      });
      setCompanies(updated);
      setLastPriceRefresh(now);
      if (!hasAnyPrice) setPriceRefreshError('No API keys configured. Prices were not updated.');
    } catch (err) {
      console.warn('Price fetch error:', err);
      setPriceRefreshError('Price refresh failed. Showing last known prices.');
    } finally {
      setPriceLoading(false);
    }
  }, [companies, apiCredentials]);

  useEffect(() => {
    if (loggedIn) refreshPrices();
  }, [loggedIn]);

  // Confirm modal handler
  const handleConfirmAction = () => {
    if (!confirmModal) return;
    const { type, data } = confirmModal;

    if (type === 'deleteCompany') {
      deleteCompany(data);
    } else if (type === 'discontinueCompany' && data) {
      updateCompany(data.id, { discontinued: true, discontinuedDate: new Date().toISOString().split('T')[0], discontinuedBy: user?.name });
    } else if (type === 'reestablishCompany' && data) {
      updateCompany(data.id, { discontinued: false, discontinuedDate: null, discontinuedBy: null, reestablishedDate: new Date().toISOString().split('T')[0], reestablishedBy: user?.name });
    } else if (type === 'deleteComment' && data) {
      const company = companies.find(c => c.id === data.companyId);
      if (company) {
        updateCompany(data.companyId, { comments: company.comments.filter(c => c.id !== data.commentId) });
      }
    } else if (type === 'deleteAnalyst') {
      const { analysts } = useAppStore.getState();
      const analyst = analysts.find(a => a.id === data);
      const assigned = companies.filter(c => c.analyst === analyst?.name);
      if (assigned.length > 0) {
        addToast(`Cannot delete ${analyst?.name}: has ${assigned.length} assigned companies.`, 'error');
        closeConfirm(); return;
      }
      useAppStore.getState().setAnalysts(analysts.filter(a => a.id !== data));
    } else if (type === 'resetPassword' && data) {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
      let newPw = ''; for (let i = 0; i < 12; i++) newPw += chars.charAt(Math.floor(Math.random() * chars.length));
      resetAnalystPassword(data.id, newPw);
      console.log(`New password for ${data.name}: ${newPw}`);
      setAdminMessage({ type: 'success', text: `Password reset for ${data.name}. New password sent to ${data.email}` });
    } else if (type === 'coverageAction' && data) {
      const { actionKey, company } = data;
      const today = new Date().toISOString().split('T')[0];
      if (actionKey === 'moveToPortfolio') {
        updateCompany(company.id, { coverageCategory: 'portfolio', reviewStatus: null });
      } else if (actionKey === 'moveToShortlist') {
        updateCompany(company.id, { coverageCategory: 'shortlist', reviewStatus: 'not_started', targetPrice: 0, rating: 'Under Review', lastReviewedDate: new Date().toISOString() });
      } else if (actionKey === 'moveToDiscontinued') {
        updateCompany(company.id, { discontinued: true, discontinuedDate: today, discontinuedBy: user?.name });
      }
    }

    closeConfirm();
  };

  if (!loggedIn) return (
    <div className="app-shell">
      <StampBar />
      <LoginPage />
      <ToastContainer />
    </div>
  );

  const renderPage = () => {
    switch (tab) {
      case 'companies': return <CompanyDetailPage />;
      case 'analysts': return <AnalystsPage />;
      case 'admin': return <AdminPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <div className="app-shell">
      <StampBar />
      <Header />
      <NavBar />
      <main className="app-main">
        {renderPage()}
      </main>
      <AppModals />
      {confirmModal && (
        <ConfirmModal message={confirmModal.message} onConfirm={handleConfirmAction} onCancel={closeConfirm} />
      )}
      <BulkActionBar />
      <ToastContainer />
      {showHelp && <ShortcutsHelpModal onClose={() => setShowHelp(false)} />}
      {showSearch && <QuickSearchPalette onClose={() => setShowSearch(false)} />}
    </div>
  );
}
