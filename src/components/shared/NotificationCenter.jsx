import React, { useMemo, useRef, useEffect } from 'react';
import { Bell, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore.js';
import { useUIStore } from '../../store/useUIStore.js';
import { computeNotifications } from '../../lib/workflow.js';

export function NotificationCenter() {
  const { companies, workflowSettings, selectCompany } = useAppStore();
  const { notificationPanelOpen, setNotificationPanelOpen, setTab, setCompanyTab } = useUIStore();
  const panelRef = useRef(null);

  const notifications = useMemo(
    () => computeNotifications(companies, workflowSettings),
    [companies, workflowSettings]
  );

  // Close on outside click
  useEffect(() => {
    if (!notificationPanelOpen) return;
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target) && !e.target.closest('.notification-bell')) {
        setNotificationPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [notificationPanelOpen, setNotificationPanelOpen]);

  const grouped = useMemo(() => {
    const groups = {};
    notifications.forEach(n => {
      if (!groups[n.category]) groups[n.category] = [];
      groups[n.category].push(n);
    });
    return groups;
  }, [notifications]);

  const goToCompany = (n) => {
    selectCompany(n.companyId);
    setTab('companies');
    setCompanyTab('overview');
    setNotificationPanelOpen(false);
  };

  return (
    <div className="relative notification-bell">
      <button
        onClick={() => setNotificationPanelOpen(!notificationPanelOpen)}
        className="icon-btn relative"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {notifications.length > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            width: 18, height: 18, borderRadius: '50%',
            background: 'var(--qaic-gold)', boxShadow: 'var(--shadow-1)',
            color: 'var(--white)', fontSize: 10, fontWeight: 'var(--fw-bold)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-sans)',
          }}>
            {notifications.length > 99 ? '99+' : notifications.length}
          </span>
        )}
      </button>

      {notificationPanelOpen && (
        <div ref={panelRef} className="absolute right-0 mt-2 w-96 max-h-[480px] overflow-y-auto z-50"
          style={{ background: 'var(--white)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-1)', boxShadow: 'var(--shadow-3)' }}>
          <div className="px-4 py-3 flex items-center justify-between"
            style={{ borderBottom: '1px solid var(--border-hairline)', background: 'var(--bg-tint)' }}>
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4" style={{ color: 'var(--fg-2)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--fg-1)' }}>Notifications</span>
            </div>
            <span className="text-xs" style={{ color: 'var(--fg-2)' }}>{notifications.length} flagged</span>
          </div>

          {notifications.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm" style={{ color: 'var(--fg-3)' }}>
              No stale items. All coverage is up to date.
            </div>
          ) : (
            Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <div className="px-4 py-2" style={{ background: 'var(--bg-tint)', borderBottom: '1px solid var(--border-hairline)' }}>
                  <span className="text-xs font-semibold uppercase" style={{ letterSpacing: 'var(--tracking-stamp)', color: 'var(--fg-3)' }}>
                    {category} ({items.length})
                  </span>
                </div>
                {items.map(n => (
                  <button
                    key={n.id}
                    onClick={() => goToCompany(n)}
                    className="w-full text-left"
                    style={{ padding: 'var(--space-3) var(--space-4)', borderBottom: '1px solid var(--border-hairline)', background: 'transparent', transition: 'background var(--motion-fast) var(--ease-out)', width: '100%', textAlign: 'left', display: 'block' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--qaic-gold)' }} />
                        <span className="font-semibold text-sm" style={{ color: 'var(--fg-1)' }}>{n.ticker}</span>
                        <span className="text-sm truncate max-w-[140px]" style={{ color: 'var(--fg-2)' }}>{n.name}</span>
                      </div>
                      <span className="text-xs font-medium shrink-0" style={{ color: 'var(--fg-3)' }}>{n.analyst}</span>
                    </div>
                    <div className="mt-1 text-xs" style={{ color: 'var(--qaic-gold)' }}>{n.reason}</div>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
