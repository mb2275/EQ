import React from 'react';
import { useAppStore } from '../../store/useAppStore.js';
import { useUIStore } from '../../store/useUIStore.js';

export function NavBar() {
  const { tab, setTab } = useUIStore();
  const user = useAppStore(s => s.user);

  const tabs = ['dashboard', 'companies', 'analysts'];
  if (user?.role === 'admin') tabs.push('admin');

  return (
    <nav className="print:hidden" style={{ background: 'var(--white)', borderBottom: '1px solid var(--border-hairline)' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 var(--space-6)', display: 'flex', alignItems: 'stretch' }}>
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            aria-current={tab === t ? 'page' : undefined}
            style={{
              background: 'transparent',
              border: 0,
              padding: '0 var(--space-4)',
              height: 44,
              color: tab === t ? 'var(--qaic-navy)' : 'var(--fg-2)',
              fontSize: 'var(--fs-caption)',
              letterSpacing: 'var(--tracking-wide)',
              textTransform: 'uppercase',
              fontWeight: 'var(--fw-bold)',
              fontFamily: 'var(--font-sans)',
              cursor: 'pointer',
              position: 'relative',
              transition: 'color var(--motion-fast) var(--ease-out)',
              borderBottom: tab === t ? '2px solid var(--qaic-navy)' : '2px solid transparent',
              marginBottom: -1,
            }}
            onMouseEnter={e => { if (tab !== t) e.currentTarget.style.color = 'var(--qaic-navy)'; }}
            onMouseLeave={e => { if (tab !== t) e.currentTarget.style.color = 'var(--fg-2)'; }}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
    </nav>
  );
}
