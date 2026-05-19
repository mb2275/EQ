import { useEffect, useRef } from 'react';
import { useUIStore } from '../store/useUIStore.js';
import { useAppStore } from '../store/useAppStore.js';

/**
 * useKeyboardShortcuts — registers global keyboard listeners.
 * Bind once in App.jsx. Ignores keys when input/textarea/contenteditable focused (except Esc).
 */
export function useKeyboardShortcuts({ onToggleHelp, onToggleSearch }) {
  const lastKeyRef = useRef({ key: '', time: 0 });

  useEffect(() => {
    const handler = (e) => {
      const tag = e.target.tagName;
      const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable;

      // Esc always works
      if (e.key === 'Escape') {
        const { modal, closeModal, confirmModal, closeConfirm, selectedCompanyIds, clearSelectedCompanies } = useUIStore.getState();
        if (modal) { closeModal(); e.preventDefault(); return; }
        if (confirmModal) { closeConfirm(); e.preventDefault(); return; }
        if (selectedCompanyIds.size > 0) { clearSelectedCompanies(); e.preventDefault(); return; }
        return;
      }

      // Skip all other shortcuts when in editable fields
      if (isEditable) return;

      // Cmd/Ctrl + K — quick search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onToggleSearch?.();
        return;
      }

      // Cmd/Ctrl + S — save modal
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        // Click the modal's save/submit button if a modal is open
        const modal = useUIStore.getState().modal;
        if (modal) {
          const saveBtn = document.querySelector('[data-save-btn]');
          if (saveBtn) saveBtn.click();
        }
        return;
      }

      // / — focus search
      if (e.key === '/') {
        e.preventDefault();
        const searchInput = document.querySelector('#dashboard-search');
        if (searchInput) {
          searchInput.focus();
          useUIStore.getState().setTab('dashboard');
        }
        return;
      }

      // ? — help
      if (e.key === '?') {
        e.preventDefault();
        onToggleHelp?.();
        return;
      }

      // Sequential: g then d/a/x
      const now = Date.now();
      const last = lastKeyRef.current;

      if (e.key === 'g') {
        lastKeyRef.current = { key: 'g', time: now };
        return;
      }

      if (last.key === 'g' && now - last.time < 1000) {
        lastKeyRef.current = { key: '', time: 0 };
        const { setTab } = useUIStore.getState();
        if (e.key === 'd') { setTab('dashboard'); e.preventDefault(); return; }
        if (e.key === 'a') { setTab('analysts'); e.preventDefault(); return; }
        if (e.key === 'x') {
          const user = useAppStore.getState().user;
          if (user?.role === 'admin') { setTab('admin'); e.preventDefault(); }
          return;
        }
      }
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onToggleHelp, onToggleSearch]);
}
