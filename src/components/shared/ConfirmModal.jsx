import React from 'react';

export function ConfirmModal({ message, onConfirm, onCancel, children }) {
  return (
    <div className="modal-scrim">
      <div className="modal" style={{ maxWidth: '28rem', width: '100%' }}>
        <div className="modal__head">
          <h3>Confirm Action</h3>
        </div>
        <div className="modal__body">
          <p style={{ color: 'var(--fg-2)', marginBottom: 'var(--space-4)' }}>{message}</p>
          {children}
        </div>
        <div className="modal__foot">
          <button onClick={onCancel} className="btn btn--ghost">
            Cancel
          </button>
          <button onClick={onConfirm} className="btn btn--maroon">
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
