import React, { useState, useRef } from 'react';
import { Users, UserPlus, Edit2, RefreshCw, Trash2, Mail, Phone, Download, Upload, RotateCcw, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore.js';
import { useUIStore } from '../store/useUIStore.js';
import { exportBackup, importBackup, applyBackup, resetToDefaults } from '../lib/backup.js';

const panelHeadStyle = {
  fontSize: 'var(--fs-caption)',
  color: 'var(--fg-2)',
  textTransform: 'uppercase',
  letterSpacing: 'var(--tracking-stamp)',
  fontWeight: 'var(--fw-bold)',
  margin: 0,
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
};

export default function AdminPage() {
  const { user, analysts, companies, apiCredentials, setApiCredentials, adminMessage } = useAppStore();
  const { openModal, showConfirm, addToast } = useUIStore();

  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetInput, setResetInput] = useState('');
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const fileInputRef = useRef(null);

  if (user?.role !== 'admin') {
    return (
      <div className="empty-state">
        <div style={{ fontSize: 48, marginBottom: 'var(--space-3)' }}>🔒</div>
        <div style={{ fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-body)', color: 'var(--fg-1)', marginBottom: 'var(--space-2)' }}>
          Access Denied
        </div>
        <div style={{ fontSize: 'var(--fs-small)', color: 'var(--fg-3)' }}>
          You need admin privileges to access this page.
        </div>
      </div>
    );
  }

  const handleResetPassword = (analyst) => {
    showConfirm('resetPassword', analyst, `Reset password for ${analyst.name}?`);
  };

  const handleDeleteAnalyst = (analyst) => {
    const assignedCompanies = companies.filter(c => c.analyst === analyst.name);
    if (analyst.id === user.id) { addToast('Cannot delete your own account.', 'error'); return; }
    if (assignedCompanies.length > 0) {
      openModal('deleteAnalystReassign', analyst);
    } else {
      showConfirm('deleteAnalyst', analyst.id, `Delete analyst ${analyst.name}? This action cannot be undone.`);
    }
  };

  const handleExportBackup = () => {
    const result = exportBackup();
    if (result.ok) { addToast('Backup downloaded', 'success'); }
    else { addToast('Backup failed: ' + result.error, 'error'); }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(''); setImportResult(null);
    const result = await importBackup(file);
    if (result.ok) { setImportResult(result); setShowImportConfirm(true); }
    else { setImportError(result.error); }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleConfirmImport = () => {
    if (importResult?.data) applyBackup(importResult.data);
  };

  const handleResetToDefaults = async () => { await resetToDefaults(); };

  const credBlock = (title, enabledValue, onEnabledChange, children) => (
    <div style={{
      padding: 'var(--space-4)',
      background: 'var(--bg-tint)',
      border: '1px solid var(--border-hairline)',
      marginBottom: 'var(--space-3)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
        <span style={{ fontSize: 'var(--fs-small)', fontWeight: 'var(--fw-bold)', color: 'var(--fg-1)', fontFamily: 'var(--font-sans)' }}>
          {title}
        </span>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--fs-small)', color: 'var(--fg-2)', fontFamily: 'var(--font-sans)', cursor: 'pointer' }}>
          <input type="checkbox" checked={enabledValue} onChange={onEnabledChange} />
          Enabled
        </label>
      </div>
      {children}
    </div>
  );

  return (
    <div style={{ maxWidth: 896, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>

      {/* Admin message banner */}
      {adminMessage.text && (
        <div style={{
          padding: 'var(--space-3) var(--space-4)',
          borderLeft: `3px solid ${adminMessage.type === 'success' ? 'var(--qaic-green)' : 'var(--qaic-maroon)'}`,
          background: 'var(--bg-tint)',
          fontSize: 'var(--fs-small)',
          color: adminMessage.type === 'success' ? 'var(--qaic-green)' : 'var(--qaic-maroon)',
          fontFamily: 'var(--font-sans)',
        }}>
          {adminMessage.text}
        </div>
      )}

      {/* API Credentials */}
      <div className="panel">
        <div className="panel__head">
          <h3 style={panelHeadStyle}>
            <svg style={{ width: 14, height: 14, color: 'var(--qaic-maroon)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            API Credentials
          </h3>
        </div>
        <div className="panel__body">
          {credBlock(
            'Bloomberg Data License',
            apiCredentials.bloomberg.enabled,
            e => setApiCredentials({ ...apiCredentials, bloomberg: { ...apiCredentials.bloomberg, enabled: e.target.checked } }),
            <input type="password" value={apiCredentials.bloomberg.apiKey}
              onChange={e => setApiCredentials({ ...apiCredentials, bloomberg: { ...apiCredentials.bloomberg, apiKey: e.target.value } })}
              className="input" style={{ width: '100%', fontFamily: 'var(--font-mono)' }} placeholder="Bloomberg API key" />
          )}

          {credBlock(
            'FactSet',
            apiCredentials.factset.enabled,
            e => setApiCredentials({ ...apiCredentials, factset: { ...apiCredentials.factset, enabled: e.target.checked } }),
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <input type="text" value={apiCredentials.factset.username}
                onChange={e => setApiCredentials({ ...apiCredentials, factset: { ...apiCredentials.factset, username: e.target.value } })}
                className="input" style={{ fontFamily: 'var(--font-mono)' }} placeholder="FactSet Username" />
              <input type="password" value={apiCredentials.factset.apiKey}
                onChange={e => setApiCredentials({ ...apiCredentials, factset: { ...apiCredentials.factset, apiKey: e.target.value } })}
                className="input" style={{ fontFamily: 'var(--font-mono)' }} placeholder="FactSet API Key" />
            </div>
          )}

          {credBlock(
            'Alpha Vantage',
            apiCredentials.alphaVantage?.enabled || false,
            e => setApiCredentials({ ...apiCredentials, alphaVantage: { ...apiCredentials.alphaVantage, enabled: e.target.checked } }),
            <input type="password" value={apiCredentials.alphaVantage?.apiKey || ''}
              onChange={e => setApiCredentials({ ...apiCredentials, alphaVantage: { ...apiCredentials.alphaVantage, apiKey: e.target.value } })}
              className="input" style={{ width: '100%', fontFamily: 'var(--font-mono)' }} placeholder="Alpha Vantage API Key" />
          )}

          <div style={{
            padding: 'var(--space-3) var(--space-4)',
            background: 'var(--bg-tint)',
            border: '1px solid var(--border-hairline)',
            textAlign: 'center',
            fontSize: 'var(--fs-small)',
            color: 'var(--fg-3)',
            fontFamily: 'var(--font-sans)',
          }}>
            Settings are automatically saved to browser storage
          </div>
        </div>
      </div>

      {/* Analyst Management */}
      <div className="panel">
        <div className="panel__head">
          <h3 style={panelHeadStyle}>
            <Users style={{ width: 14, height: 14 }} />Analyst Management
          </h3>
          <button onClick={() => openModal('addAnalyst')} className="btn btn--sm">
            <UserPlus style={{ width: 13, height: 13 }} />Add Analyst
          </button>
        </div>
        <div className="panel__body" style={{ padding: 0 }}>
          <div style={{ maxHeight: 480, overflowY: 'auto' }}>
            {analysts.map((analyst, i) => {
              const coverage = companies.filter(c => c.analyst === analyst.name && !c.discontinued);
              return (
                <div key={analyst.id} style={{
                  padding: 'var(--space-3) var(--space-4)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                  borderBottom: i < analysts.length - 1 ? '1px solid var(--border-hairline)' : 'none',
                  background: 'var(--white)',
                  transition: 'background var(--motion-fast) var(--ease-out)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--white)'}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span style={{ fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)', color: 'var(--fg-1)', fontFamily: 'var(--font-sans)' }}>
                        {analyst.name}
                      </span>
                      {analyst.role === 'admin' && (
                        <span className="chip chip--type" style={{ fontSize: 'var(--fs-meta)' }}>Admin</span>
                      )}
                    </div>
                    <div style={{ fontSize: 'var(--fs-small)', color: 'var(--fg-2)', fontFamily: 'var(--font-sans)' }}>{analyst.position}</div>
                    <div style={{ fontSize: 'var(--fs-meta)', color: 'var(--fg-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-1)', fontFamily: 'var(--font-sans)' }}>
                      <Mail style={{ width: 11, height: 11 }} />{analyst.email}
                    </div>
                    <div style={{ fontSize: 'var(--fs-meta)', color: 'var(--fg-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-1)', fontFamily: 'var(--font-sans)' }}>
                      <Phone style={{ width: 11, height: 11 }} />{analyst.phone}
                    </div>
                    <div style={{ fontSize: 'var(--fs-meta)', color: 'var(--qaic-navy)', fontFamily: 'var(--font-sans)' }}>
                      {coverage.length} {coverage.length === 1 ? 'company' : 'companies'} covered
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', alignItems: 'flex-end' }}>
                    <button onClick={() => openModal('editAnalyst', analyst)} className="icon-btn" title="Edit analyst">
                      <Edit2 style={{ width: 13, height: 13 }} />
                    </button>
                    <button onClick={() => handleResetPassword(analyst)} className="icon-btn icon-btn--warn" title="Reset password">
                      <RefreshCw style={{ width: 13, height: 13 }} />
                    </button>
                    <button onClick={() => handleDeleteAnalyst(analyst)} className="icon-btn icon-btn--danger" title="Delete analyst">
                      <Trash2 style={{ width: 13, height: 13 }} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {analysts.length === 0 && (
            <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
              <div style={{ fontSize: 'var(--fs-small)', color: 'var(--fg-3)' }}>No analysts configured. Click "Add Analyst" to create one.</div>
            </div>
          )}
        </div>
      </div>

      {/* Data Management */}
      <div className="panel">
        <div className="panel__head">
          <h3 style={panelHeadStyle}>
            <Download style={{ width: 14, height: 14 }} />Data Management
          </h3>
        </div>
        <div className="panel__body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>

            {/* Export */}
            <button onClick={handleExportBackup} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)',
              padding: 'var(--space-5)',
              background: 'var(--bg-tint)',
              border: '1px solid var(--border-hairline)',
              borderTop: '3px solid var(--qaic-navy)',
              cursor: 'pointer',
              transition: 'background var(--motion-fast) var(--ease-out)',
              fontFamily: 'var(--font-sans)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#e8edf5'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-tint)'}>
              <Download style={{ width: 22, height: 22, color: 'var(--qaic-navy)' }} />
              <span style={{ fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)', color: 'var(--qaic-navy)' }}>Export Backup</span>
              <span style={{ fontSize: 'var(--fs-meta)', color: 'var(--fg-3)' }}>Download all data as JSON</span>
            </button>

            {/* Import */}
            <div style={{ position: 'relative' }}>
              <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportFile} style={{ display: 'none' }} id="import-backup-input" />
              <label htmlFor="import-backup-input" style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)',
                padding: 'var(--space-5)',
                background: 'var(--bg-tint)',
                border: '1px solid var(--border-hairline)',
                borderTop: '3px solid var(--qaic-green)',
                cursor: 'pointer',
                width: '100%', height: '100%',
                boxSizing: 'border-box',
                transition: 'background var(--motion-fast) var(--ease-out)',
                fontFamily: 'var(--font-sans)',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#e5f0ea'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-tint)'}>
                <Upload style={{ width: 22, height: 22, color: 'var(--qaic-green)' }} />
                <span style={{ fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)', color: 'var(--qaic-green)' }}>Import Backup</span>
                <span style={{ fontSize: 'var(--fs-meta)', color: 'var(--fg-3)' }}>Restore from JSON file</span>
              </label>
            </div>

            {/* Reset */}
            <button onClick={() => { setShowResetConfirm(true); setResetInput(''); }} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)',
              padding: 'var(--space-5)',
              background: 'var(--bg-tint)',
              border: '1px solid var(--border-hairline)',
              borderTop: '3px solid var(--qaic-maroon)',
              cursor: 'pointer',
              transition: 'background var(--motion-fast) var(--ease-out)',
              fontFamily: 'var(--font-sans)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#f5e8ef'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-tint)'}>
              <RotateCcw style={{ width: 22, height: 22, color: 'var(--qaic-maroon)' }} />
              <span style={{ fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)', color: 'var(--qaic-maroon)' }}>Reset to Defaults</span>
              <span style={{ fontSize: 'var(--fs-meta)', color: 'var(--fg-3)' }}>Clear all data</span>
            </button>
          </div>

          {importError && (
            <div style={{
              marginTop: 'var(--space-4)',
              padding: 'var(--space-3) var(--space-4)',
              borderLeft: '3px solid var(--qaic-maroon)',
              background: 'rgba(125,0,66,0.04)',
              display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
              fontSize: 'var(--fs-small)', color: 'var(--qaic-maroon)',
              fontFamily: 'var(--font-sans)',
            }}>
              <AlertTriangle style={{ width: 14, height: 14 }} />{importError}
            </div>
          )}
        </div>
      </div>

      {/* Email Notice */}
      <div style={{
        padding: 'var(--space-4)',
        borderLeft: '3px solid var(--qaic-gold)',
        background: 'rgba(237,180,15,0.06)',
        border: '1px solid rgba(237,180,15,0.3)',
        borderLeftWidth: 3,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)', fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)', color: 'var(--fg-1)', fontFamily: 'var(--font-sans)' }}>
          <svg style={{ width: 14, height: 14, color: 'var(--qaic-gold)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          Email Integration Note
        </div>
        <p style={{ margin: 0, fontSize: 'var(--fs-small)', color: 'var(--fg-2)', fontFamily: 'var(--font-sans)' }}>
          Password reset emails are currently simulated. New passwords are logged to the browser console for testing.
        </p>
      </div>

      {/* Import Confirmation Modal */}
      {showImportConfirm && importResult && (
        <div className="modal-scrim">
          <div className="modal" style={{ maxWidth: 460 }}>
            <div className="modal__head">
              <span>Confirm Import</span>
              <button onClick={() => setShowImportConfirm(false)} className="icon-btn" style={{ marginLeft: 'auto' }}>✕</button>
            </div>
            <div className="modal__body">
              <p style={{ margin: 0, fontSize: 'var(--fs-small)', color: 'var(--fg-1)', fontFamily: 'var(--font-sans)' }}>
                This will replace <strong>{importResult.counts.companies}</strong> companies and <strong>{importResult.counts.analysts}</strong> analysts. Continue?
              </p>
            </div>
            <div className="modal__foot">
              <button onClick={() => setShowImportConfirm(false)} className="btn btn--ghost btn--sm">Cancel</button>
              <button onClick={handleConfirmImport} className="btn btn--sm">Import &amp; Reload</button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="modal-scrim">
          <div className="modal" style={{ maxWidth: 460 }}>
            <div className="modal__head" style={{ borderTop: '3px solid var(--qaic-maroon)' }}>
              <span style={{ color: 'var(--qaic-maroon)' }}>Reset All Data</span>
              <button onClick={() => setShowResetConfirm(false)} className="icon-btn" style={{ marginLeft: 'auto' }}>✕</button>
            </div>
            <div className="modal__body">
              <p style={{ margin: '0 0 var(--space-4)', fontSize: 'var(--fs-small)', color: 'var(--fg-1)', fontFamily: 'var(--font-sans)' }}>
                This will permanently delete all companies, analysts, and settings. Type <strong>RESET</strong> to confirm.
              </p>
              <div className="field">
                <input value={resetInput} onChange={e => setResetInput(e.target.value)}
                  className="input" style={{ fontFamily: 'var(--font-mono)' }}
                  placeholder="Type RESET here..." />
              </div>
            </div>
            <div className="modal__foot">
              <button onClick={() => setShowResetConfirm(false)} className="btn btn--ghost btn--sm">Cancel</button>
              <button onClick={handleResetToDefaults} disabled={resetInput !== 'RESET'}
                className="btn btn--maroon btn--sm" style={{ opacity: resetInput !== 'RESET' ? 0.45 : 1, cursor: resetInput !== 'RESET' ? 'not-allowed' : 'pointer' }}>
                Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
