import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getReviewStatusStyle, reviewTokenToColor } from '../../lib/workflow.js';
import { REVIEW_STATUSES, REVIEW_STATUS_DETAIL_LABELS } from '../../constants/index.js';
import { usePortalPosition } from '../../hooks/usePortalPosition.js';

/**
 * ReviewStatusCell — Compact inline review-status indicator for shortlist tables.
 * Shows a colored dot + label. Click opens a portal popover to change state with confirmation.
 * Renders in a portal to escape table overflow clipping.
 */
export function ReviewStatusCell({ status, companyName, ticker, onConfirm }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(null);
  const containerRef = useRef(null);
  const { triggerRef, menuRef, menuStyle } = usePortalPosition(open, { align: 'left', menuWidth: 256 });

  const style = getReviewStatusStyle(status);
  const dotColor = reviewTokenToColor(style.token);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (containerRef.current && containerRef.current.contains(e.target)) return;
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      setOpen(false);
      setPending(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleSelect = (newStatus) => {
    if (newStatus === status) { setOpen(false); return; }
    setPending(newStatus);
  };

  const handleConfirm = () => {
    if (pending) onConfirm(pending);
    setPending(null);
    setOpen(false);
  };

  return (
    <div ref={containerRef}>
      <button
        ref={triggerRef}
        onClick={() => { setOpen(!open); setPending(null); }}
        title={REVIEW_STATUS_DETAIL_LABELS[status] || status}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-1) var(--space-2)', background: 'transparent', border: 0, cursor: 'pointer', borderRadius: 'var(--radius-1)', transition: 'background var(--motion-fast) var(--ease-out)', fontFamily: 'var(--font-sans)' }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={dotColor} />
        <span className="text-xs font-medium" style={{ color: 'var(--fg-1)' }}>{style.text}</span>
      </button>

      {open && createPortal(
        <div ref={menuRef} style={{ ...menuStyle, borderRadius: 'var(--radius-1)', border: '1px solid var(--border-hairline)', boxShadow: 'var(--shadow-2)' }} className="bg-white overflow-hidden">
          {!pending ? (
            <>
              <div className="px-3 py-2 border-b" style={{ background: 'var(--bg-tint)', borderColor: 'var(--border-hairline)' }}>
                <div className="text-xs font-semibold uppercase" style={{ letterSpacing: 'var(--tracking-stamp)', color: 'var(--fg-3)' }}>Review Status</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--fg-3)' }}>{ticker} · {companyName}</div>
              </div>
              {REVIEW_STATUSES.map(s => {
                const sStyle = getReviewStatusStyle(s);
                const sDot = reviewTokenToColor(sStyle.token);
                return (
                  <button
                    key={s}
                    onClick={() => handleSelect(s)}
                    style={{ width: '100%', textAlign: 'left', padding: 'var(--space-2) var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', borderBottom: '1px solid var(--border-hairline)', background: s === status ? 'var(--bg-tint)' : 'transparent', cursor: 'pointer', transition: 'background var(--motion-fast) var(--ease-out)', fontFamily: 'var(--font-sans)', fontWeight: s === status ? 'var(--fw-bold)' : undefined }}
                    onMouseEnter={e => { if (s !== status) e.currentTarget.style.background = 'var(--bg-tint)'; }}
                    onMouseLeave={e => { if (s !== status) e.currentTarget.style.background = 'transparent'; }}
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={sDot} />
                    <span style={{ color: 'var(--fg-1)' }}>{REVIEW_STATUS_DETAIL_LABELS[s]}</span>
                    {s === status && <span className="ml-auto text-xs" style={{ color: 'var(--fg-3)' }}>current</span>}
                  </button>
                );
              })}
            </>
          ) : (
            <div className="p-3">
              <div className="text-sm mb-3" style={{ color: 'var(--fg-1)' }}>
                <span className="font-medium">Change Review Status</span>
                <div className="mt-1 text-xs" style={{ color: 'var(--fg-2)' }}>{ticker} · {companyName}</div>
                <div className="mt-2 flex items-center gap-2 text-sm">
                  <span className="w-2.5 h-2.5 rounded-full" style={dotColor} />
                  <span>{REVIEW_STATUS_DETAIL_LABELS[status]}</span>
                  <span style={{ color: 'var(--fg-3)' }}>→</span>
                  <span className="w-2.5 h-2.5 rounded-full" style={reviewTokenToColor(getReviewStatusStyle(pending).token)} />
                  <span className="font-medium">{REVIEW_STATUS_DETAIL_LABELS[pending]}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setPending(null)} className="btn btn--ghost btn--sm">Cancel</button>
                <button onClick={handleConfirm} className="btn btn--sm">Confirm</button>
              </div>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
