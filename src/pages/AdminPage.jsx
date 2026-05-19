import React, { useState, useRef } from 'react';
import { Users, UserPlus, Edit2, RefreshCw, Trash2, Mail, Phone, Download, Upload, RotateCcw, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore.js';
import { useUIStore } from '../store/useUIStore.js';
import { exportBackup, importBackup, applyBackup, resetToDefaults } from '../lib/backup.js';

export default function AdminPage() {
  const { user, analysts, companies, apiCredentials, setApiCredentials, adminMessage } = useAppStore();
  const { openModal, showConfirm, addToast } = useUIStore();

  // Backup/Import/Reset state
  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetInput, setResetInput] = useState('');
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const fileInputRef = useRef(null);

  // Guard: only admin can see this page
  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-20 text-gray-500">
        <div className="text-6xl mb-4">🔒</div>
        <h3 className="text-xl font-bold mb-2 text-gray-700">Access Denied</h3>
        <p>You need admin privileges to access this page.</p>
      </div>
    );
  }

  const handleResetPassword = (analyst) => {
    showConfirm('resetPassword', analyst, `Reset password for ${analyst.name}?`);
  };

  const handleDeleteAnalyst = (analyst) => {
    const assignedCompanies = companies.filter(c => c.analyst === analyst.name);
    if (analyst.id === user.id) {
      addToast('Cannot delete your own account.', 'error');
      return;
    }
    if (assignedCompanies.length > 0) {
      openModal('deleteAnalystReassign', analyst);
    } else {
      showConfirm('deleteAnalyst', analyst.id, `Delete analyst ${analyst.name}? This action cannot be undone.`);
    }
  };

  const handleExportBackup = () => {
    const result = exportBackup();
    if (result.ok) {
      addToast('Backup downloaded', 'success');
    } else {
      addToast('Backup failed: ' + result.error, 'error');
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportResult(null);
    const result = await importBackup(file);
    if (result.ok) {
      setImportResult(result);
      setShowImportConfirm(true);
    } else {
      setImportError(result.error);
    }
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleConfirmImport = () => {
    if (importResult?.data) {
      applyBackup(importResult.data);
    }
  };

  const handleResetToDefaults = async () => {
    await resetToDefaults();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {adminMessage.text && (
        <div className={`p-4 rounded-lg ${adminMessage.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {adminMessage.text}
        </div>
      )}

      {/* API Credentials */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold flex items-center gap-2 mb-4 text-gray-900">
          <svg className="w-5 h-5 text-rose-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
          API Credentials
        </h3>

        {/* Bloomberg */}
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-800">Bloomberg Data License</h4>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={apiCredentials.bloomberg.enabled}
                onChange={e => setApiCredentials({ ...apiCredentials, bloomberg: { ...apiCredentials.bloomberg, enabled: e.target.checked } })}
                className="rounded" /> Enabled
            </label>
          </div>
          <input type="password" value={apiCredentials.bloomberg.apiKey}
            onChange={e => setApiCredentials({ ...apiCredentials, bloomberg: { ...apiCredentials.bloomberg, apiKey: e.target.value } })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm bg-white text-gray-900" placeholder="Bloomberg API key" />
        </div>

        {/* FactSet */}
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-800">FactSet</h4>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={apiCredentials.factset.enabled}
                onChange={e => setApiCredentials({ ...apiCredentials, factset: { ...apiCredentials.factset, enabled: e.target.checked } })}
                className="rounded" /> Enabled
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" value={apiCredentials.factset.username}
              onChange={e => setApiCredentials({ ...apiCredentials, factset: { ...apiCredentials.factset, username: e.target.value } })}
              className="px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm bg-white text-gray-900" placeholder="FactSet Username" />
            <input type="password" value={apiCredentials.factset.apiKey}
              onChange={e => setApiCredentials({ ...apiCredentials, factset: { ...apiCredentials.factset, apiKey: e.target.value } })}
              className="px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm bg-white text-gray-900" placeholder="FactSet API Key" />
          </div>
        </div>

        {/* Alpha Vantage */}
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-800">Alpha Vantage</h4>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={apiCredentials.alphaVantage?.enabled || false}
                onChange={e => setApiCredentials({ ...apiCredentials, alphaVantage: { ...apiCredentials.alphaVantage, enabled: e.target.checked } })}
                className="rounded" /> Enabled
            </label>
          </div>
          <input type="password" value={apiCredentials.alphaVantage?.apiKey || ''}
            onChange={e => setApiCredentials({ ...apiCredentials, alphaVantage: { ...apiCredentials.alphaVantage, apiKey: e.target.value } })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm bg-white text-gray-900" placeholder="Alpha Vantage API Key" />
        </div>

        <div className="mt-4 p-3 bg-gray-50 rounded-lg text-center text-sm text-gray-600">
          Settings are automatically saved to browser storage
        </div>
      </div>

      {/* Analyst Management */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2 text-gray-900">
            <Users className="w-5 h-5 text-emerald-600" />Analyst Management
          </h3>
          <button onClick={() => openModal('addAnalyst')} className="flex items-center gap-2 bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 text-sm">
            <UserPlus className="w-4 h-4" />Add Analyst
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
          {analysts.map(analyst => {
            const coverage = companies.filter(c => c.analyst === analyst.name && !c.discontinued);
            return (
              <div key={analyst.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-emerald-200 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-gray-800">
                      {analyst.name}
                      {analyst.role === 'admin' && <span className="ml-2 px-1.5 py-0.5 bg-rose-100 text-rose-700 text-xs rounded">Admin</span>}
                    </div>
                    <div className="text-sm text-gray-500">{analyst.position}</div>
                    <div className="text-xs text-gray-400 mt-1 flex items-center gap-2"><Mail className="w-3 h-3" />{analyst.email}</div>
                    <div className="text-xs text-gray-400 flex items-center gap-2"><Phone className="w-3 h-3" />{analyst.phone}</div>
                    <div className="text-xs text-emerald-600 mt-1">{coverage.length} {coverage.length === 1 ? 'company' : 'companies'} covered</div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => openModal('editAnalyst', analyst)} className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs"><Edit2 className="w-3 h-3" />Edit</button>
                    <button onClick={() => handleResetPassword(analyst)} className="flex items-center gap-1 text-orange-600 hover:text-orange-800 text-xs"><RefreshCw className="w-3 h-3" />Reset Password</button>
                    <button onClick={() => handleDeleteAnalyst(analyst)} className="flex items-center gap-1 text-red-600 hover:text-red-800 text-xs"><Trash2 className="w-3 h-3" />Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {analysts.length === 0 && (
          <div className="text-center py-8 text-gray-500">No analysts configured. Click "Add Analyst" to create one.</div>
        )}
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold flex items-center gap-2 mb-4 text-gray-900">
          <Download className="w-5 h-5 text-blue-600" />Data Management
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button onClick={handleExportBackup}
            className="flex flex-col items-center gap-2 p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
            <Download className="w-6 h-6 text-blue-600" />
            <span className="font-medium text-blue-800">Export Backup</span>
            <span className="text-xs text-blue-600">Download all data as JSON</span>
          </button>
          <div className="relative">
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportFile} className="hidden" id="import-backup-input" />
            <label htmlFor="import-backup-input"
              className="flex flex-col items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors cursor-pointer w-full h-full">
              <Upload className="w-6 h-6 text-green-600" />
              <span className="font-medium text-green-800">Import Backup</span>
              <span className="text-xs text-green-600">Restore from JSON file</span>
            </label>
          </div>
          <button onClick={() => { setShowResetConfirm(true); setResetInput(''); }}
            className="flex flex-col items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors">
            <RotateCcw className="w-6 h-6 text-red-600" />
            <span className="font-medium text-red-800">Reset to Defaults</span>
            <span className="text-xs text-red-600">Clear all data</span>
          </button>
        </div>
        {importError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            <AlertTriangle className="w-4 h-4 inline mr-1" />{importError}
          </div>
        )}
      </div>

      {/* Import Confirmation Modal */}
      {showImportConfirm && importResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4 text-gray-900">Confirm Import</h3>
            <p className="text-gray-600 mb-4">
              This will replace <strong>{importResult.counts.companies}</strong> companies and <strong>{importResult.counts.analysts}</strong> analysts. Continue?
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowImportConfirm(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700">Cancel</button>
              <button onClick={handleConfirmImport} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Import & Reload</button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-2 text-red-600">⚠️ Reset All Data</h3>
            <p className="text-gray-600 mb-4">
              This will permanently delete all companies, analysts, and settings. Type <strong>RESET</strong> to confirm.
            </p>
            <input value={resetInput} onChange={e => setResetInput(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4 bg-white text-gray-900 font-mono"
              placeholder="Type RESET here..." />
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowResetConfirm(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700">Cancel</button>
              <button onClick={handleResetToDefaults} disabled={resetInput !== 'RESET'}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed">
                Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <h4 className="font-semibold text-amber-800 flex items-center gap-2 mb-2">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          Email Integration Note
        </h4>
        <p className="text-sm text-amber-700">
          Password reset emails are currently simulated. New passwords are logged to the browser console for testing.
        </p>
      </div>
    </div>
  );
}
