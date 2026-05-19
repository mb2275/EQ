import React from 'react';
import { Users, Mail, Phone, Briefcase, ListChecks } from 'lucide-react';
import { useAppStore } from '../store/useAppStore.js';
import { useUIStore } from '../store/useUIStore.js';
import { getReviewStatusStyle, reviewTokenToColor } from '../lib/workflow.js';
import { REVIEW_STATUS_DETAIL_LABELS } from '../constants/index.js';

const ratingChipClass = r => r === 'Positive' ? 'chip chip--positive' : r === 'Neutral' ? 'chip chip--neutral' : r === 'Negative' ? 'chip chip--negative' : 'chip chip--review';
const ratingChipLabel = r => r === 'Positive' ? '▲ Positive' : r === 'Neutral' ? '— Neutral' : r === 'Negative' ? '▼ Negative' : 'Under Review';

const sectionLabelStyle = {
  fontSize: 'var(--fs-meta)',
  fontWeight: 'var(--fw-bold)',
  textTransform: 'uppercase',
  letterSpacing: 'var(--tracking-stamp)',
  color: 'var(--fg-3)',
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
};

export default function AnalystsPage() {
  const { analysts, companies, selectCompany } = useAppStore();
  const { setTab, setCompanyTab } = useUIStore();
  const activeCompanies = companies.filter(c => !c.discontinued);

  const goToCompany = (c) => { selectCompany(c.id); setTab('companies'); setCompanyTab('overview'); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Page title */}
      <div className="section-title">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <Users style={{ width: 20, height: 20 }} />
          Analyst Coverage Overview
        </h1>
      </div>

      {/* Analyst card grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
        gap: 'var(--space-4)',
      }}>
        {analysts.map(analyst => {
          const myCoverage = activeCompanies.filter(c => c.analyst === analyst.name);
          const myPortfolio = myCoverage.filter(c => (c.coverageCategory || 'portfolio') === 'portfolio');
          const myShortlist = myCoverage.filter(c => c.coverageCategory === 'shortlist');
          const pos = myPortfolio.filter(c => c.rating === 'Positive').length;
          const neu = myPortfolio.filter(c => c.rating === 'Neutral').length;
          const neg = myPortfolio.filter(c => c.rating === 'Negative').length;
          const ur  = myPortfolio.filter(c => c.rating === 'Under Review').length;

          return (
            <div key={analyst.id} className="panel" style={{ overflow: 'hidden' }}>

              {/* Analyst header */}
              <div className="panel__head" style={{ gap: 'var(--space-3)', alignItems: 'center' }}>
                <div style={{
                  width: 36, height: 36, flexShrink: 0,
                  background: 'var(--qaic-navy)', color: 'var(--white)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 'var(--fs-small)', fontWeight: 'var(--fw-bold)',
                  fontFamily: 'var(--font-sans)',
                }}>
                  {analyst.name.charAt(0)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-small)', color: 'var(--fg-1)', fontFamily: 'var(--font-sans)' }}>
                    {analyst.name}
                  </div>
                  <div style={{ fontSize: 'var(--fs-meta)', color: 'var(--fg-3)', fontFamily: 'var(--font-sans)' }}>
                    {analyst.position} · {myPortfolio.length} portfolio · {myShortlist.length} shortlist
                  </div>
                </div>
              </div>

              {/* Contact row */}
              <div style={{
                padding: 'var(--space-2) var(--space-4)',
                display: 'flex', alignItems: 'center', gap: 'var(--space-4)',
                fontSize: 'var(--fs-meta)', color: 'var(--fg-3)',
                borderBottom: '1px solid var(--border-hairline)',
                fontFamily: 'var(--font-sans)',
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                  <Mail style={{ width: 12, height: 12 }} />{analyst.email}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                  <Phone style={{ width: 12, height: 12 }} />{analyst.phone}
                </span>
              </div>

              {/* Rating summary — portfolio only */}
              <div style={{
                padding: 'var(--space-2) var(--space-4)',
                display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)',
                borderBottom: '1px solid var(--border-hairline)',
                background: 'var(--bg-tint)',
                fontSize: 'var(--fs-meta)', fontFamily: 'var(--font-sans)',
              }}>
                <span style={{ color: 'var(--qaic-green)', display: 'flex', alignItems: 'center', gap: 4 }}>▲ {pos} Positive</span>
                <span style={{ color: 'var(--qaic-gold)', display: 'flex', alignItems: 'center', gap: 4 }}>— {neu} Neutral</span>
                <span style={{ color: 'var(--qaic-maroon)', display: 'flex', alignItems: 'center', gap: 4 }}>▼ {neg} Negative</span>
                {ur > 0 && <span style={{ color: 'var(--accent-3)', display: 'flex', alignItems: 'center', gap: 4 }}>{ur} Under Review</span>}
              </div>

              {/* Portfolio companies */}
              {myPortfolio.length > 0 && (
                <>
                  <div style={{
                    padding: 'var(--space-2) var(--space-4)',
                    borderBottom: '1px solid var(--border-hairline)',
                    background: 'var(--bg-tint)',
                  }}>
                    <span style={sectionLabelStyle}>
                      <Briefcase style={{ width: 11, height: 11 }} />Portfolio ({myPortfolio.length})
                    </span>
                  </div>
                  <div>
                    {myPortfolio.map((c, i) => (
                      <div
                        key={c.id}
                        onClick={() => goToCompany(c)}
                        style={{
                          padding: 'var(--space-2) var(--space-4)',
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          borderBottom: i < myPortfolio.length - 1 ? '1px solid var(--border-hairline)' : 'none',
                          cursor: 'pointer',
                          transition: 'background var(--motion-fast) var(--ease-out)',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <div>
                          <span style={{ fontSize: 'var(--fs-small)', fontWeight: 'var(--fw-bold)', color: 'var(--fg-1)', fontFamily: 'var(--font-sans)' }}>
                            {c.name}
                          </span>
                          <span style={{ fontSize: 'var(--fs-meta)', color: 'var(--fg-3)', marginLeft: 'var(--space-2)', fontFamily: 'var(--font-mono)' }}>
                            {c.ticker}
                          </span>
                        </div>
                        <span className={ratingChipClass(c.rating)}>{ratingChipLabel(c.rating)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Shortlist companies */}
              {myShortlist.length > 0 && (
                <>
                  <div style={{
                    padding: 'var(--space-2) var(--space-4)',
                    borderBottom: '1px solid var(--border-hairline)',
                    borderTop: myPortfolio.length > 0 ? '1px solid var(--border-hairline)' : 'none',
                    background: 'var(--accent-1)',
                  }}>
                    <span style={{ ...sectionLabelStyle, color: 'var(--qaic-navy)' }}>
                      <ListChecks style={{ width: 11, height: 11 }} />Shortlist ({myShortlist.length})
                    </span>
                  </div>
                  <div>
                    {myShortlist.map((c, i) => {
                      const style = getReviewStatusStyle(c.reviewStatus);
                      return (
                        <div
                          key={c.id}
                          onClick={() => goToCompany(c)}
                          style={{
                            padding: 'var(--space-2) var(--space-4)',
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            borderBottom: i < myShortlist.length - 1 ? '1px solid var(--border-hairline)' : 'none',
                            cursor: 'pointer',
                            transition: 'background var(--motion-fast) var(--ease-out)',
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tint)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <div>
                            <span style={{ fontSize: 'var(--fs-small)', fontWeight: 'var(--fw-bold)', color: 'var(--fg-1)', fontFamily: 'var(--font-sans)' }}>
                              {c.name}
                            </span>
                            <span style={{ fontSize: 'var(--fs-meta)', color: 'var(--fg-3)', marginLeft: 'var(--space-2)', fontFamily: 'var(--font-mono)' }}>
                              {c.ticker}
                            </span>
                          </div>
                          <span
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--fs-meta)', color: 'var(--fg-2)', fontFamily: 'var(--font-sans)' }}
                            title={REVIEW_STATUS_DETAIL_LABELS[c.reviewStatus] || 'Not Started'}
                          >
                            <span style={{ width: 8, height: 8, borderRadius: '50%', display: 'inline-block', flexShrink: 0, ...reviewTokenToColor(style.token) }} />
                            {style.text}
                            {style.isComplete && <span style={{ color: 'var(--qaic-green)', fontWeight: 'var(--fw-bold)' }}>✓</span>}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {myCoverage.length === 0 && (
                <div style={{ padding: 'var(--space-4)', fontSize: 'var(--fs-small)', color: 'var(--fg-3)', fontStyle: 'italic', fontFamily: 'var(--font-sans)' }}>
                  No active coverage
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
