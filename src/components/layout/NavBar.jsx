import React from 'react';
import { useAppStore } from '../../store/useAppStore.js';
import { useUIStore } from '../../store/useUIStore.js';

export function NavBar() {
  const { tab, setTab } = useUIStore();
  const user = useAppStore(s => s.user);

  const tabs = ['dashboard', 'companies', 'analysts'];
  // Only show admin tab if user has admin role
  if (user?.role === 'admin') {
    tabs.push('admin');
  }

  return (
    <nav className="print:hidden" style={{ background: 'var(--white)', borderBottom: '1px solid var(--border-hairline)', boxShadow: 'var(--shadow-1)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-8 overflow-x-auto whitespace-nowrap scrollbar-thin">
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="py-3 px-2 border-b-2 transition-colors shrink-0"
            style={{
              borderColor: tab === t ? 'var(--qaic-navy)' : 'transparent',
              color: tab === t ? 'var(--qaic-navy)' : 'var(--fg-2)',
              fontWeight: tab === t ? 600 : 400,
              fontSize: 'var(--fs-small)',
            }}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
    </nav>
  );
}
