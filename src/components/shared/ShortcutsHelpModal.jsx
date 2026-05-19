import React from 'react';
import { X } from 'lucide-react';

const SHORTCUTS = [
  { keys: ['/'], description: 'Focus search input on dashboard' },
  { keys: ['Esc'], description: 'Close modal / deselect bulk rows' },
  { keys: ['Ctrl', 'S'], description: 'Save current editable modal' },
  { keys: ['Ctrl', 'K'], description: 'Open Quick Search palette' },
  { keys: ['g', 'd'], description: 'Go to Dashboard' },
  { keys: ['g', 'a'], description: 'Go to Analysts' },
  { keys: ['g', 'x'], description: 'Go to Admin (admin only)' },
  { keys: ['?'], description: 'Open this help modal' },
];

export function ShortcutsHelpModal({ onClose }) {
  return (
    <div className="modal-scrim" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '32rem', width: '100%' }}>
        <div className="modal__head">
          <h2>Keyboard Shortcuts</h2>
          <button onClick={onClose} style={{ color: 'rgba(255,255,255,0.7)' }} className="hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <div className="modal__body" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {SHORTCUTS.map(({ keys, description }, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-sm" style={{ color: 'var(--fg-1)' }}>{description}</span>
                <div className="flex items-center gap-1">
                  {keys.map((key, j) => (
                    <React.Fragment key={j}>
                      {j > 0 && <span className="text-xs mx-0.5" style={{ color: 'var(--fg-3)' }}>+</span>}
                      <kbd style={{ padding: '2px 8px', background: 'var(--bg-tint)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-1)', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--fg-1)', boxShadow: 'var(--shadow-1)' }}>{key}</kbd>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs pt-3 mt-3" style={{ color: 'var(--fg-3)', borderTop: '1px solid var(--border-hairline)' }}>
            Sequential shortcuts must be pressed within 1 second. Shortcuts are disabled when typing in inputs.
          </p>
        </div>
      </div>
    </div>
  );
}
