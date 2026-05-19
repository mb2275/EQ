import { useState, useCallback } from 'react';

/**
 * Theme management hook — Simplified.
 * Dark mode has been removed per QAIC design migration.
 * Always returns 'light' theme. Preserved API shape so consumers don't break.
 * @returns {{ theme: 'light', setTheme: (t: string) => void, resolvedTheme: 'light' }}
 */
export function useTheme() {
  const [theme] = useState('light');

  const setTheme = useCallback(() => {
    // No-op — dark mode removed
  }, []);

  return { theme, setTheme, resolvedTheme: 'light' };
}
