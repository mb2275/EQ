import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-8" style={{ background: 'var(--bg-tint)' }}>
          <div className="panel p-8 max-w-lg w-full text-center" style={{ borderRadius: 'var(--radius-1)' }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: 'rgba(125, 0, 66, 0.08)' }}>
              <svg className="w-8 h-8" style={{ color: 'var(--qaic-maroon)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <div style={{ fontSize: 'var(--fs-meta)', color: 'var(--qaic-maroon)', fontWeight: 700, letterSpacing: 'var(--tracking-stamp)', textTransform: 'uppercase', marginBottom: 'var(--space-1)' }}>ERROR</div>
            <h1 style={{ fontSize: 'var(--fs-h2)', fontWeight: 700, color: 'var(--qaic-navy)', marginBottom: 'var(--space-2)' }}>Something went wrong</h1>
            <p style={{ color: 'var(--fg-2)', marginBottom: 'var(--space-5)', fontSize: 'var(--fs-small)' }}>
              The application encountered an unexpected error. Please try reloading the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="btn btn--ghost"
            >
              Reload
            </button>
            <details className="mt-6 text-left">
              <summary className="text-sm cursor-pointer" style={{ color: 'var(--fg-2)' }}>
                Error details
              </summary>
              <pre className="mt-2 text-xs p-3 overflow-auto max-h-48"
                style={{ color: 'var(--qaic-maroon)', background: 'rgba(125, 0, 66, 0.04)', borderRadius: 'var(--radius-1)' }}>
                {this.state.error?.toString()}
              </pre>
            </details>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
