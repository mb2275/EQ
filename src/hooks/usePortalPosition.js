import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * usePortalPosition — Calculates fixed position for a portal dropdown
 * relative to a trigger element, with auto-flip when near viewport bottom.
 *
 * @param {boolean} open   - whether the dropdown is currently visible
 * @param {Object} opts    - { align: 'left' | 'right', offsetY: number, menuWidth: number }
 * @returns {{ triggerRef, menuRef, menuStyle }}
 */
export function usePortalPosition(open, opts = {}) {
  const { align = 'left', offsetY = 4, menuWidth = 256 } = opts;
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [menuStyle, setMenuStyle] = useState({ position: 'fixed', opacity: 0 });

  const reposition = useCallback(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuEl = menuRef.current;
    const menuH = menuEl ? menuEl.offsetHeight : 200; // estimate if not yet measured
    const viewH = window.innerHeight;
    const viewW = window.innerWidth;

    // Decide vertical direction: flip above if too close to bottom
    const spaceBelow = viewH - rect.bottom;
    const flipUp = spaceBelow < menuH + 8 && rect.top > menuH + 8;

    let top = flipUp ? rect.top - menuH - offsetY : rect.bottom + offsetY;
    // Clamp to viewport
    top = Math.max(4, Math.min(top, viewH - menuH - 4));

    // Horizontal: align left or right edge to trigger
    let left;
    if (align === 'right') {
      left = rect.right - menuWidth;
    } else {
      left = rect.left;
    }
    // Clamp to viewport
    left = Math.max(4, Math.min(left, viewW - menuWidth - 4));

    setMenuStyle({
      position: 'fixed',
      top: `${top}px`,
      left: `${left}px`,
      width: `${menuWidth}px`,
      zIndex: 9999,
      opacity: 1
    });
  }, [open, align, offsetY, menuWidth]);

  useEffect(() => {
    if (!open) return;
    // Position immediately, then again after a frame (once menu is measured)
    reposition();
    const raf = requestAnimationFrame(reposition);
    const onResize = () => reposition();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
    };
  }, [open, reposition]);

  return { triggerRef, menuRef, menuStyle };
}
