import React from 'react';

export function FormField({ label, required, errorMessage, children }) {
  return (
    <div className="field">
      {label && (
        <label className="block text-sm font-medium mb-1" style={{ color: 'var(--fg-1)' }}>
          {label}{required && ' *'}
        </label>
      )}
      {children}
      {errorMessage && (
        <p className="text-sm mt-1" style={{ color: 'var(--qaic-maroon)' }}>{errorMessage}</p>
      )}
    </div>
  );
}
