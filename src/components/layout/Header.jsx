import React, { useState } from 'react';
import { Users, Download, Plus, LogOut, RefreshCw, ChevronDown, TrendingUp, Edit2, History, Table, HelpCircle, Menu, X, Bell } from 'lucide-react';
import { COMPANY_LOGO } from '../../constants/index.js';
import { useAppStore } from '../../store/useAppStore.js';
import { useUIStore } from '../../store/useUIStore.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { NotificationCenter } from '../shared/NotificationCenter.jsx';
import { exportCoverageList, exportRatingHistory, exportThesisSummaries, exportCommentary, exportCompanyReport } from '../../lib/exports.js';

const CompanyLogo = ({ className = "w-8 h-8" }) => (
  <img src={COMPANY_LOGO} alt="Company Logo" className={className} />
);

export function Header({ theme, setTheme }) {
  const { user, companies, priceLoading, logout } = useAppStore();
  const { showExportMenu, setShowExportMenu, openModal } = useUIStore();
  const selectedCompany = useAppStore(s => s.getSelectedCompany());
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (showExportMenu && !e.target.closest('.export-dropdown')) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showExportMenu, setShowExportMenu]);

  const handleExportReport = async () => {
    if (!selectedCompany) {
      useUIStore.getState().addToast('Please select a company first to export its report.', 'error');
      setShowExportMenu(false);
      return;
    }
    await exportCompanyReport(selectedCompany);
    setShowExportMenu(false);
  };

  const ExportDropdown = () => (
    <div className="relative export-dropdown">
      <button
        onClick={(e) => { e.stopPropagation(); setShowExportMenu(!showExportMenu); }}
        className="btn btn--ghost btn--sm flex items-center gap-2"
      >
        <Download className="w-4 h-4" />
        Export
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
      {showExportMenu && (
        <div className="absolute right-0 mt-2 w-64 z-50"
          style={{ background: 'var(--white)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-1)', boxShadow: 'var(--shadow-2)' }}>
          <div className="px-4 py-2" style={{ borderBottom: '1px solid var(--border-hairline)', background: 'var(--bg-tint)' }}>
            <span className="text-xs font-semibold uppercase" style={{ color: 'var(--fg-3)', letterSpacing: 'var(--tracking-stamp)' }}>Export Data</span>
          </div>
          <button onClick={() => { exportCoverageList(companies); setShowExportMenu(false); }}
            className="w-full text-left px-4 py-3 hover:bg-gray-50 text-sm flex items-center gap-3"
            style={{ borderBottom: '1px solid var(--border-hairline)', color: 'var(--fg-1)' }}>
            <Table className="w-4 h-4" style={{ color: 'var(--qaic-navy)' }} /><span>Coverage List</span>
          </button>
          <button onClick={() => { exportRatingHistory(companies); setShowExportMenu(false); }}
            className="w-full text-left px-4 py-3 hover:bg-gray-50 text-sm flex items-center gap-3"
            style={{ borderBottom: '1px solid var(--border-hairline)', color: 'var(--fg-1)' }}>
            <TrendingUp className="w-4 h-4" style={{ color: 'var(--qaic-navy)' }} /><span>Rating History</span>
          </button>
          <button onClick={() => { exportThesisSummaries(companies); setShowExportMenu(false); }}
            className="w-full text-left px-4 py-3 hover:bg-gray-50 text-sm flex items-center gap-3"
            style={{ borderBottom: '1px solid var(--border-hairline)', color: 'var(--fg-1)' }}>
            <Edit2 className="w-4 h-4" style={{ color: 'var(--qaic-navy)' }} /><span>Thesis Summaries</span>
          </button>
          <button onClick={() => { exportCommentary(companies); setShowExportMenu(false); }}
            className="w-full text-left px-4 py-3 hover:bg-gray-50 text-sm flex items-center gap-3"
            style={{ borderBottom: '1px solid var(--border-hairline)', color: 'var(--fg-1)' }}>
            <History className="w-4 h-4" style={{ color: 'var(--qaic-navy)' }} /><span>All Commentary</span>
          </button>
          <div className="px-4 py-2" style={{ borderBottom: '1px solid var(--border-hairline)', background: 'var(--bg-tint)' }}>
            <span className="text-xs font-semibold uppercase" style={{ color: 'var(--fg-3)', letterSpacing: 'var(--tracking-stamp)' }}>Selected Company</span>
          </div>
          <button onClick={handleExportReport}
            className={`w-full text-left px-4 py-3 hover:bg-gray-50 text-sm flex items-center gap-3 ${selectedCompany ? '' : 'cursor-not-allowed'}`}
            style={{ color: selectedCompany ? 'var(--fg-1)' : 'var(--fg-3)' }}>
            <Download className="w-4 h-4" style={{ color: 'var(--qaic-maroon)' }} />
            <span>{selectedCompany ? `${selectedCompany.ticker} Full Report` : 'Select a company first'}</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <header className="app-header print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <CompanyLogo className="w-10 h-10" />
          <div>
            <div className="text-xs uppercase font-bold" style={{ color: 'var(--fg-3)', letterSpacing: 'var(--tracking-stamp)', fontSize: '10px' }}>QAIC Equity Research</div>
            <div className="text-sm font-bold uppercase" style={{ color: 'var(--qaic-navy)', letterSpacing: '0.10em', fontSize: '12px' }}>Coverage Platform</div>
          </div>
          {priceLoading && <RefreshCw className="w-4 h-4 animate-spin" style={{ color: 'var(--fg-3)' }} />}
        </div>

        {/* Desktop controls */}
        {isDesktop ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5" style={{ borderRight: '1px solid var(--border-hairline)', paddingRight: 'var(--space-4)', marginRight: 'var(--space-2)' }}>
              <div className="text-right">
                <div className="text-sm font-bold" style={{ color: 'var(--qaic-navy)' }}>{user?.name}</div>
                <div className="text-xs" style={{ color: 'var(--fg-2)' }}>{user?.position}</div>
              </div>
            </div>
            <NotificationCenter />
            <ExportDropdown />
            <button onClick={() => openModal('add')} className="btn btn--sm">
              <Plus className="w-4 h-4" />Add Company
            </button>
            <button onClick={() => {
              const evt = new KeyboardEvent('keydown', { key: '?', bubbles: true });
              document.dispatchEvent(evt);
            }} className="icon-btn" title="Keyboard shortcuts (?)">
              <HelpCircle className="w-4 h-4" />
            </button>
            <button onClick={logout} className="icon-btn icon-btn--danger" title="Sign out">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <NotificationCenter />
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ color: 'var(--fg-1)' }} className="p-2">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        )}
      </div>

      {/* Mobile slide-out menu */}
      {!isDesktop && mobileMenuOpen && (
        <div className="px-6 py-4 space-y-3" style={{ background: 'var(--bg-tint)', borderTop: '1px solid var(--border-hairline)' }}>
          <div className="flex items-center gap-3 px-4 py-2" style={{ background: 'var(--white)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-1)' }}>
            <Users className="w-5 h-5" style={{ color: 'var(--fg-2)' }} />
            <div>
              <div className="font-semibold text-sm" style={{ color: 'var(--qaic-navy)' }}>{user?.name}</div>
              <div className="text-xs" style={{ color: 'var(--fg-2)' }}>{user?.position}</div>
            </div>
          </div>
          <button onClick={() => { openModal('add'); setMobileMenuOpen(false); }} className="btn w-full justify-center">
            <Plus className="w-5 h-5" />Add Company
          </button>
          <ExportDropdown />
          <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-2" style={{ color: 'var(--fg-2)' }}>
            <LogOut className="w-5 h-5" />Sign Out
          </button>
        </div>
      )}
    </header>
  );
}
