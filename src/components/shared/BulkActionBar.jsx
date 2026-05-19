import React, { useState } from 'react';
import { X, Users, Layers, CheckCircle, Ban, Download, XCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore.js';
import { useUIStore } from '../../store/useUIStore.js';
import { exportCoverageList } from '../../lib/exports.js';
import { SECTORS } from '../../constants/index.js';

/**
 * BulkActionBar — sticky bottom bar shown when rows are selected on dashboard.
 */
export function BulkActionBar() {
  const { companies, analysts, updateCompany } = useAppStore();
  const { selectedCompanyIds, clearSelectedCompanies, addToast } = useUIStore();
  const user = useAppStore(s => s.user);

  const [modal, setModal] = useState(null); // 'reassign' | 'sector' | 'discontinue'
  const [selectedValue, setSelectedValue] = useState('');

  const count = selectedCompanyIds.size;
  if (count === 0) return null;

  const selectedCompanies = companies.filter(c => selectedCompanyIds.has(c.id));

  const handleReassign = () => {
    if (!selectedValue) return;
    selectedCompanies.forEach(c => updateCompany(c.id, { analyst: selectedValue }));
    addToast(`Reassigned ${count} companies to ${selectedValue}`, 'success');
    clearSelectedCompanies();
    setModal(null);
  };

  const handleChangeSector = () => {
    if (!selectedValue) return;
    selectedCompanies.forEach(c => updateCompany(c.id, { sector: selectedValue }));
    addToast(`Changed sector for ${count} companies`, 'success');
    clearSelectedCompanies();
    setModal(null);
  };

  const handleMarkReviewed = () => {
    const today = new Date().toISOString();
    selectedCompanies.forEach(c => updateCompany(c.id, { lastReviewedDate: today }));
    addToast(`Marked ${count} companies as reviewed today`, 'success');
    clearSelectedCompanies();
  };

  const handleDiscontinue = () => {
    const today = new Date().toISOString().split('T')[0];
    selectedCompanies.forEach(c =>
      updateCompany(c.id, { discontinued: true, discontinuedDate: today, discontinuedBy: user?.name })
    );
    addToast(`Discontinued ${count} companies`, 'success');
    clearSelectedCompanies();
    setModal(null);
  };

  const handleExportSelected = () => {
    exportCoverageList(selectedCompanies);
    addToast(`Exported ${count} companies to CSV`, 'success');
  };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-40 text-white px-6 py-3 print:hidden"
        style={{ background: 'var(--qaic-navy)', borderTop: '1px solid rgba(255,255,255,0.1)', boxShadow: 'var(--shadow-3)' }}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-sm font-medium">{count} {count === 1 ? 'company' : 'companies'} selected</span>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => { setModal('reassign'); setSelectedValue(''); }}
              className="btn btn--sm" style={{ background: 'var(--qaic-navy-deep)' }}>
              <Users className="w-3.5 h-3.5" />Reassign
            </button>
            <button onClick={() => { setModal('sector'); setSelectedValue(''); }}
              className="btn btn--sm" style={{ background: 'var(--qaic-navy-deep)' }}>
              <Layers className="w-3.5 h-3.5" />Change Sector
            </button>
            <button onClick={handleMarkReviewed}
              className="btn btn--sm" style={{ background: 'var(--qaic-green)' }}>
              <CheckCircle className="w-3.5 h-3.5" />Mark Reviewed
            </button>
            <button onClick={() => setModal('discontinue')}
              className="btn btn--sm btn--maroon">
              <Ban className="w-3.5 h-3.5" />Discontinue
            </button>
            <button onClick={handleExportSelected}
              className="btn btn--ghost btn--sm" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
              <Download className="w-3.5 h-3.5" />Export CSV
            </button>
            <button onClick={clearSelectedCompanies}
              className="btn btn--ghost btn--sm" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
              <XCircle className="w-3.5 h-3.5" />Clear
            </button>
          </div>
        </div>
      </div>

      {/* Bulk action modals */}
      {modal && (
        <div className="modal-scrim">
          <div className="modal" style={{ maxWidth: '28rem', width: '100%' }}>
            <div className="modal__head">
              <h3>
                {modal === 'reassign' && 'Reassign Analyst'}
                {modal === 'sector' && 'Change Sector'}
                {modal === 'discontinue' && 'Discontinue Coverage'}
              </h3>
              <button onClick={() => setModal(null)} style={{ color: 'rgba(255,255,255,0.7)' }}><X className="w-5 h-5" /></button>
            </div>
            <div className="modal__body">
              {modal === 'discontinue' ? (
                <>
                  <p style={{ color: 'var(--fg-2)', marginBottom: 'var(--space-4)' }}>
                    Discontinue coverage for {count} selected {count === 1 ? 'company' : 'companies'}? This can be reversed later.
                  </p>
                  <div className="flex justify-end gap-3">
                    <button onClick={() => setModal(null)} className="btn btn--ghost">Cancel</button>
                    <button onClick={handleDiscontinue} className="btn btn--maroon">Discontinue</button>
                  </div>
                </>
              ) : (
                <>
                  <select
                    value={selectedValue}
                    onChange={e => setSelectedValue(e.target.value)}
                    className="select" style={{ width: '100%', marginBottom: 'var(--space-4)' }}
                  >
                    <option value="">Select {modal === 'reassign' ? 'analyst' : 'sector'}...</option>
                    {modal === 'reassign'
                      ? analysts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)
                      : SECTORS.map(s => <option key={s} value={s}>{s}</option>)
                    }
                  </select>
                  <div className="flex justify-end gap-3">
                    <button onClick={() => setModal(null)} className="btn btn--ghost">Cancel</button>
                    <button
                      onClick={modal === 'reassign' ? handleReassign : handleChangeSector}
                      disabled={!selectedValue}
                      className="btn"
                      style={{ opacity: selectedValue ? 1 : 0.5 }}
                    >
                      Apply to {count}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
