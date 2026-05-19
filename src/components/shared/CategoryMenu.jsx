import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { COVERAGE_CATEGORY_LABELS } from '../../constants/index.js';
import { usePortalPosition } from '../../hooks/usePortalPosition.js';
import { useUIStore } from '../../store/useUIStore.js';

/**
 * CategoryMenu — Compact inline dropdown for coverage category transitions.
 * Shows "Move to Portfolio", "Move to Shortlist", or "Move to Discontinued" depending on current category.
 * Selecting an action opens the global ConfirmModal (same centered modal used by Re-establish).
 * Renders the dropdown in a portal to escape table overflow clipping.
 */
export function CategoryMenu({ company, onAction }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const { triggerRef, menuRef, menuStyle } = usePortalPosition(open, { align: 'right', menuWidth: 240 });
  const showConfirm = useUIStore(s => s.showConfirm);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (containerRef.current && containerRef.current.contains(e.target)) return;
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const isPortfolio = (company.coverageCategory || 'portfolio') === 'portfolio';

  const options = isPortfolio
    ? [
        { key: 'moveToShortlist', label: 'Move to Shortlist', desc: 'Begin research review' },
        { key: 'moveToDiscontinued', label: 'Move to Discontinued', desc: 'Archive from active coverage' }
      ]
    : [
        { key: 'moveToPortfolio', label: 'Move to Portfolio', desc: 'Promote to live position' },
        { key: 'moveToDiscontinued', label: 'Move to Discontinued', desc: 'Archive from active coverage' }
      ];

  const handleSelect = (actionKey) => {
    setOpen(false);
    const destinations = { moveToPortfolio: 'Portfolio', moveToShortlist: 'Shortlist', moveToDiscontinued: 'Discontinued' };
    const dest = destinations[actionKey] || actionKey;
    showConfirm('coverageAction', { actionKey, company }, `Move ${company.name} to ${dest}?`);
  };

  const fromLabel = COVERAGE_CATEGORY_LABELS[company.coverageCategory] || company.coverageCategory;

  return (
    <div ref={containerRef}>
      <button
        ref={triggerRef}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 text-xs transition-colors"
        style={{ color: 'var(--fg-2)' }}
        title="Change coverage category"
      >
        <ChevronDown className="w-3.5 h-3.5" />
      </button>

      {open && createPortal(
        <div ref={menuRef} style={{ ...menuStyle, background: 'var(--white)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-1)', boxShadow: 'var(--shadow-2)' }} className="overflow-hidden">
          <div className="px-3 py-2" style={{ background: 'var(--bg-tint)', borderBottom: '1px solid var(--border-hairline)' }}>
            <div className="text-xs font-semibold uppercase" style={{ letterSpacing: 'var(--tracking-stamp)', color: 'var(--fg-3)' }}>Coverage Actions</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--fg-3)' }}>{company.ticker} · {fromLabel}</div>
          </div>
          {options.map(opt => (
            <button
              key={opt.key}
              onClick={() => handleSelect(opt.key)}
              style={{ width: '100%', textAlign: 'left', padding: 'var(--space-2) var(--space-3)', borderBottom: '1px solid var(--border-hairline)', background: 'transparent', display: 'block', cursor: 'pointer', transition: 'background var(--motion-fast) var(--ease-out)', fontFamily: 'var(--font-sans)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div className="text-sm font-medium" style={{ color: 'var(--fg-1)' }}>{opt.label}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--fg-3)' }}>{opt.desc}</div>
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}
