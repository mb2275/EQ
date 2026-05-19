import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore.js';
import { useUIStore } from '../store/useUIStore.js';

export default function LoginPage() {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const { loginError, setLoginError } = useUIStore();
  const login = useAppStore(s => s.login);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = () => {
    if (!loginEmail || !loginPassword) {
      setLoginError('Please enter email and password.');
      return;
    }
    setSubmitting(true);
    // Simulate brief async for disabled-state coverage
    setTimeout(() => {
      const success = login(loginEmail, loginPassword);
      if (!success) {
        setLoginError('Invalid email or password');
      }
      setSubmitting(false);
    }, 120);
  };

  const emailId = 'login-email';
  const passwordId = 'login-password';
  const errorId = 'login-error';

  return (
    <div className="login-shell">
      {/* ── Left: Navy cover panel with arch stripe ─────────── */}
      <div className="login-cover">
        <div className="login-cover__stamp">
          STRICTLY PRIVATE &amp; CONFIDENTIAL
        </div>

        <div className="login-cover__title">
          <div className="eyebrow">QAIC Equity Research</div>
          <h1>Coverage Platform</h1>
          <p>
            Internal research portal for coverage tracking,
            thesis management, and analyst workflow.
          </p>
        </div>

        <div className="login-cover__foot">
          <span>&copy; {new Date().getFullYear()} QAIC</span>
          <img
            src="/qaic-design-bundle/assets/qaic-logo-tagline.jpg"
            alt="QAIC"
          />
        </div>
      </div>

      {/* ── Right: Sign-in form ────────────────────────────── */}
      <div className="login-form">
        <div className="login-form__inner">
          <h2>Sign In</h2>
          <p className="sub">Access your equity research coverage</p>

          <div className="field" style={loginError ? { borderLeft: '3px solid var(--qaic-maroon)', paddingLeft: 'var(--space-3)' } : undefined}>
            <label htmlFor={emailId}>Email</label>
            <input
              id={emailId}
              value={loginEmail}
              onChange={e => { setLoginEmail(e.target.value); setLoginError(''); }}
              type="email"
              className="input"
              placeholder="you@research.com"
              autoComplete="email"
              aria-describedby={loginError ? errorId : undefined}
            />
          </div>

          <div className="field">
            <label htmlFor={passwordId}>Password</label>
            <input
              id={passwordId}
              value={loginPassword}
              onChange={e => { setLoginPassword(e.target.value); setLoginError(''); }}
              type="password"
              className="input"
              autoComplete="current-password"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              aria-describedby={loginError ? errorId : undefined}
            />
          </div>

          {loginError && (
            <div id={errorId} role="alert"
              style={{ fontSize: 'var(--fs-meta)', color: 'var(--qaic-maroon)', fontWeight: 700, letterSpacing: 'var(--tracking-stamp)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
              {loginError}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={submitting}
            className="btn"
            style={{ marginTop: 'var(--space-2)' }}
          >
            {submitting ? 'Signing in\u2026' : 'Sign In'}
          </button>

          <div className="hint">
            Demo credentials: <strong>mb@research.com</strong> / mb123,
            <strong> db@research.com</strong> / db123,
            <strong> rh@research.com</strong> / rh123
          </div>
        </div>
      </div>
    </div>
  );
}
