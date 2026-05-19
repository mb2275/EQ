import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore.js';
import { useUIStore } from '../../store/useUIStore.js';

export function QuickSearchPalette({ onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const companies = useAppStore(s => s.companies);
  const selectCompany = useAppStore(s => s.selectCompany);
  const { setTab, setCompanyTab } = useUIStore();

  useEffect(() => { inputRef.current?.focus(); }, []);

  const results = query.trim()
    ? companies.filter(c => {
        const q = query.toLowerCase();
        return c.ticker.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
      }).slice(0, 8)
    : [];

  const goTo = (c) => { selectCompany(c.id); setTab('companies'); setCompanyTab('overview'); onClose(); };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'Enter' && results.length > 0) goTo(results[0]);
  };

  return (
    <div className="modal-scrim" style={{ alignItems: 'flex-start', paddingTop: '20vh' }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '32rem', width: '100%', borderRadius: 'var(--radius-1)' }}>
        <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid var(--border-hairline)' }}>
          <Search className="w-5 h-5" style={{ color: 'var(--fg-3)' }} />
          <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)} onKeyDown={handleKeyDown}
            className="input" style={{ flex: 1, border: 'none', boxShadow: 'none', padding: 0 }} placeholder="Search companies..." />
          <button onClick={onClose} style={{ color: 'var(--fg-3)' }}><X className="w-4 h-4" /></button>
        </div>
        {results.length > 0 && (
          <div style={{ maxHeight: '18rem', overflowY: 'auto' }}>
            {results.map(c => (
              <button key={c.id} onClick={() => goTo(c)}
                style={{ width: '100%', textAlign: 'left', padding: 'var(--space-3) var(--space-4)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-hairline)', background: 'transparent', cursor: 'pointer', transition: 'background var(--motion-fast) var(--ease-out)', fontFamily: 'var(--font-sans)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <div>
                  <span className="font-semibold" style={{ color: 'var(--qaic-navy)' }}>{c.ticker}</span>
                  <span className="ml-2" style={{ color: 'var(--fg-1)' }}>{c.name}</span>
                </div>
                <span className="text-xs" style={{ color: 'var(--fg-3)' }}>{c.sector}</span>
              </button>
            ))}
          </div>
        )}
        {query.trim() && results.length === 0 && (
          <div className="px-4 py-6 text-center text-sm" style={{ color: 'var(--fg-2)' }}>No companies found</div>
        )}
      </div>
    </div>
  );
}
