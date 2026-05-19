import React, { useState } from 'react';
import { Download, Plus, LogOut, RefreshCw, ChevronDown, TrendingUp, Edit2, History, Table, HelpCircle, Menu, X, Bell } from 'lucide-react';
import { COMPANY_LOGO } from '../../constants/index.js';
import { useAppStore } from '../../store/useAppStore.js';
import { useUIStore } from '../../store/useUIStore.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { NotificationCenter } from '../shared/NotificationCenter.jsx';
import { exportCoverageList, exportRatingHistory, exportThesisSummaries, exportCommentary, exportCompanyReport } from '../../lib/exports.js';

export function Header() {
  const { user, companies, priceLoading, logout } = useAppStore();
  const { showExportMenu, setShowExportMenu, openModal } = useUIStore();
  const selectedCompany = useAppStore(s => s.getSelectedCompany());
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (showExportMenu && !e.target.closest('.export-dropdown')) setShowExportMenu(false);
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

  const dropdownItemStyle = {
    display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
    width: '100%', textAlign: 'left',
    padding: 'var(--space-3) var(--space-4)',
    borderBottom: '1px solid var(--border-hairline)',
    background: 'transparent',
    color: 'var(--fg-1)',
    fontSize: 'var(--fs-small)',
    cursor: 'pointer',
    transition: 'background var(--motion-fast) var(--ease-out)',
    fontFamily: 'var(--font-sans)',
  };

  const ExportDropdown = () => (
    <div className="relative export-dropdown">
      <button
        onClick={(e) => { e.stopPropagation(); setShowExportMenu(!showExportMenu); }}
        className="btn btn--ghost btn--sm"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}
      >
        <Download style={{ width: 14, height: 14 }} />
        Export
        <ChevronDown style={{ width: 12, height: 12 }} />
      </button>
      {showExportMenu && (
        <div style={{
          position: 'absolute', right: 0, top: 'calc(100% + 4px)',
          width: 256, zIndex: 50,
          background: 'var(--white)', border: '1px solid var(--border-hairline)',
          borderTop: '3px solid var(--qaic-navy)',
          boxShadow: 'var(--shadow-2)',
        }}>
          <div style={{ padding: 'var(--space-2) var(--space-4)', borderBottom: '1px solid var(--border-hairline)', background: 'var(--bg-tint)' }}>
            <span style={{ fontSize: 'var(--fs-meta)', fontWeight: 'var(--fw-bold)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-stamp)', color: 'var(--fg-3)' }}>
              Export Data
            </span>
          </div>
          <button onClick={() => { exportCoverageList(companies); setShowExportMenu(false); }} style={dropdownItemStyle}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <Table style={{ width: 14, height: 14, color: 'var(--qaic-navy)' }} /><span>Coverage List</span>
          </button>
          <button onClick={() => { exportRatingHistory(companies); setShowExportMenu(false); }} style={dropdownItemStyle}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <TrendingUp style={{ width: 14, height: 14, color: 'var(--qaic-navy)' }} /><span>Rating History</span>
          </button>
          <button onClick={() => { exportThesisSummaries(companies); setShowExportMenu(false); }} style={dropdownItemStyle}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <Edit2 style={{ width: 14, height: 14, color: 'var(--qaic-navy)' }} /><span>Thesis Summaries</span>
          </button>
          <button onClick={() => { exportCommentary(companies); setShowExportMenu(false); }} style={dropdownItemStyle}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <History style={{ width: 14, height: 14, color: 'var(--qaic-navy)' }} /><span>All Commentary</span>
          </button>
          <div style={{ padding: 'var(--space-2) var(--space-4)', borderBottom: '1px solid var(--border-hairline)', background: 'var(--bg-tint)' }}>
            <span style={{ fontSize: 'var(--fs-meta)', fontWeight: 'var(--fw-bold)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-stamp)', color: 'var(--fg-3)' }}>
              Selected Company
            </span>
          </div>
          <button onClick={handleExportReport}
            style={{ ...dropdownItemStyle, borderBottom: 0, color: selectedCompany ? 'var(--fg-1)' : 'var(--fg-3)', cursor: selectedCompany ? 'pointer' : 'not-allowed' }}
            onMouseEnter={e => { if (selectedCompany) e.currentTarget.style.background = 'var(--bg-tint)'; }}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <Download style={{ width: 14, height: 14, color: 'var(--qaic-maroon)' }} />
            <span>{selectedCompany ? `${selectedCompany.ticker} Full Report` : 'Select a company first'}</span>
          </button>
        </div>
      )}
    </div>
  );

  const userInitials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';

  return (
    <header className="app-header print:hidden">
      <div className="app-header__bar">
        {/* Brand */}
        <div className="app-header__brand">
          <img src={COMPANY_LOGO} alt="QAIC" style={{ height: 40, width: 'auto' }} />
          <div className="app-header__product">
            <div className="eyebrow">QAIC Equity Research</div>
            <div className="title">
              Coverage Platform
              {priceLoading && <RefreshCw style={{ width: 11, height: 11, display: 'inline', marginLeft: 6, animation: 'spin 1s linear infinite', verticalAlign: 'middle' }} />}
            </div>
          </div>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Desktop controls */}
        {isDesktop ? (
          <div className="app-header__user">
            <div className="who">
              <div className="name">{user?.name}</div>
              <div className="position">{user?.position}</div>
            </div>
            <div className="avatar">{userInitials}</div>
            <NotificationCenter />
            <ExportDropdown />
            <button onClick={() => openModal('add')} className="btn btn--sm">
              <Plus style={{ width: 14, height: 14 }} />Add Company
            </button>
            <button
              onClick={() => { const evt = new KeyboardEvent('keydown', { key: '?', bubbles: true }); document.dispatchEvent(evt); }}
              className="icon-btn" title="Keyboard shortcuts (?)">
              <HelpCircle style={{ width: 16, height: 16 }} />
            </button>
            <button onClick={logout} className="logout" title="Sign out">
              <LogOut style={{ width: 14, height: 14 }} />Sign Out
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-3) 0' }}>
            <NotificationCenter />
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ background: 'transparent', border: 0, padding: 'var(--space-2)', color: 'var(--fg-2)', cursor: 'pointer' }}>
              {mobileMenuOpen ? <X style={{ width: 22, height: 22 }} /> : <Menu style={{ width: 22, height: 22 }} />}
            </button>
          </div>
        )}
      </div>

      {/* Mobile slide-out menu */}
      {!isDesktop && mobileMenuOpen && (
        <div style={{ padding: 'var(--space-4) var(--space-5)', background: 'var(--bg-tint)', borderTop: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3) var(--space-4)', background: 'var(--white)', border: '1px solid var(--border-hairline)' }}>
            <div className="avatar" style={{ width: 32, height: 32, background: 'var(--qaic-navy)', color: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 'var(--fs-caption)', fontWeight: 700 }}>{userInitials}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 'var(--fs-small)', color: 'var(--qaic-navy)' }}>{user?.name}</div>
              <div style={{ fontSize: 'var(--fs-caption)', color: 'var(--fg-2)' }}>{user?.position}</div>
            </div>
          </div>
          <button onClick={() => { openModal('add'); setMobileMenuOpen(false); }} className="btn" style={{ justifyContent: 'center' }}>
            <Plus style={{ width: 16, height: 16 }} />Add Company
          </button>
          <ExportDropdown />
          <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', background: 'transparent', border: 0, color: 'var(--fg-2)', fontSize: 'var(--fs-small)', cursor: 'pointer', fontFamily: 'var(--font-sans)', padding: 'var(--space-2) 0' }}>
            <LogOut style={{ width: 16, height: 16 }} />Sign Out
          </button>
        </div>
      )}
    </header>
  );
}
