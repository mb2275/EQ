import React, { useMemo } from 'react';
import { Search, Eye, Edit2, Ban, Trash2, ArrowUpDown, RotateCcw, Briefcase, ListChecks, Download } from 'lucide-react';
import { useAppStore } from '../store/useAppStore.js';
import { useUIStore } from '../store/useUIStore.js';
import { upside, exportPortfolioList, exportShortlistList } from '../lib/exports.js';
import { formatCurrency } from '../lib/format.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { format, parseISO } from 'date-fns';
import { SECTORS, RATINGS, SHORTLIST_FILTERS } from '../constants/index.js';
import { ReviewStatusCell } from '../components/shared/ReviewDot.jsx';
import { CategoryMenu } from '../components/shared/CategoryMenu.jsx';
import { filterShortlist } from '../lib/workflow.js';

const ratingChipClass = r =>
  r === 'Positive' ? 'chip--positive' :
  r === 'Neutral'  ? 'chip--neutral'  :
  r === 'Negative' ? 'chip--negative' : 'chip--review';

const ratingChipLabel = r =>
  r === 'Positive' ? '▲ Positive' :
  r === 'Neutral'  ? '— Neutral'  :
  r === 'Negative' ? '▼ Negative' : 'Under Review';

export default function DashboardPage() {
  const { companies, analysts, selectCompany, updateCompany, lastPriceRefresh, priceRefreshError } = useAppStore();
  const user = useAppStore(s => s.user);
  const {
    search, setSearch, filterSector, setFilterSector, filterRating, setFilterRating,
    filterAnalyst, setFilterAnalyst, sortField, sortDir, toggleSort,
    openModal, showConfirm, setTab, setCompanyTab,
    selectedCompanyIds, toggleCompanySelection, setSelectedCompanyIds,
    shortlistFilter, setShortlistFilter,
  } = useUIStore();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const activeCompanies     = useMemo(() => companies.filter(c => !c.discontinued), [companies]);
  const discontinuedCompanies = useMemo(() => companies.filter(c => c.discontinued), [companies]);
  const portfolioCompanies  = useMemo(() => activeCompanies.filter(c => (c.coverageCategory || 'portfolio') === 'portfolio'), [activeCompanies]);
  const shortlistCompanies  = useMemo(() => activeCompanies.filter(c => c.coverageCategory === 'shortlist'), [activeCompanies]);

  const applyFilters = (list) => {
    let result = list.filter(c =>
      (c.name.toLowerCase().includes(search.toLowerCase()) || c.ticker.toLowerCase().includes(search.toLowerCase())) &&
      (filterSector === 'all' || c.sector === filterSector) &&
      (filterRating === 'all' || c.rating === filterRating) &&
      (filterAnalyst === 'all' || c.analyst === filterAnalyst)
    );
    if (sortField) {
      result = [...result].sort((a, b) => {
        let aVal = sortField === 'upside' ? parseFloat(upside(a.targetPrice, a.lastClosingPrice)) : a[sortField];
        let bVal = sortField === 'upside' ? parseFloat(upside(b.targetPrice, b.lastClosingPrice)) : b[sortField];
        if (typeof aVal === 'string') return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      });
    }
    return result;
  };

  const filteredPortfolio      = useMemo(() => applyFilters(portfolioCompanies),  [portfolioCompanies,  search, filterSector, filterRating, filterAnalyst, sortField, sortDir]);
  const filteredShortlistBase  = useMemo(() => applyFilters(shortlistCompanies),  [shortlistCompanies,  search, filterSector, filterRating, filterAnalyst, sortField, sortDir]);
  const filteredShortlist      = useMemo(() => filterShortlist(filteredShortlistBase, shortlistFilter), [filteredShortlistBase, shortlistFilter]);
  const filtered               = useMemo(() => applyFilters(activeCompanies),     [activeCompanies,     search, filterSector, filterRating, filterAnalyst, sortField, sortDir]);

  const goToCompany = (c) => { selectCompany(c.id); setTab('companies'); setCompanyTab('overview'); };
  const formatTimestamp = (ts) => { try { return format(parseISO(ts), 'dd MMM yyyy HH:mm'); } catch { return ts; } };

  const handleCategoryAction = (action, company) => {
    const today = new Date().toISOString().split('T')[0];
    if (action === 'moveToPortfolio') {
      updateCompany(company.id, { coverageCategory: 'portfolio', reviewStatus: null });
    } else if (action === 'moveToShortlist') {
      updateCompany(company.id, { coverageCategory: 'shortlist', reviewStatus: 'not_started', targetPrice: 0, rating: 'Under Review', lastReviewedDate: new Date().toISOString() });
    } else if (action === 'moveToDiscontinued') {
      updateCompany(company.id, { discontinued: true, discontinuedDate: today, discontinuedBy: user?.name });
    }
  };

  const handleReviewStatusChange = (companyId, newStatus) => {
    updateCompany(companyId, { reviewStatus: newStatus, lastReviewedDate: new Date().toISOString() });
  };

  const allFilteredSelected = filtered.length > 0 && filtered.every(c => selectedCompanyIds.has(c.id));
  const toggleSelectAll = () => {
    if (allFilteredSelected) setSelectedCompanyIds([]);
    else setSelectedCompanyIds(filtered.map(c => c.id));
  };

  const SortHeader = ({ field, label, className = '' }) => (
    <th className={className} onClick={() => toggleSort(field)} style={{ cursor: 'pointer', userSelect: 'none' }}>
      <span className="sortable" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        {label}<ArrowUpDown style={{ width: 10, height: 10, opacity: 0.6 }} />
      </span>
    </th>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>

      {/* Price refresh error banner */}
      {priceRefreshError && (
        <div style={{
          padding: 'var(--space-3) var(--space-4)',
          borderLeft: '3px solid var(--qaic-gold)',
          background: 'rgba(237,180,15,0.06)',
          fontSize: 'var(--fs-small)',
          color: 'var(--fg-1)',
          display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
        }}>
          <svg style={{ width: 16, height: 16, color: 'var(--qaic-gold)', flexShrink: 0 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          Price refresh failed — showing last known prices{lastPriceRefresh ? ` as of ${formatTimestamp(lastPriceRefresh)}` : ''}.
        </div>
      )}

      {/* ── KPI Row ── */}
      <div className="kpi-row" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
        <div className="kpi kpi--total">
          <div className="kpi__label">Portfolio</div>
          <div className="kpi__value">{portfolioCompanies.length}</div>
          <div className="kpi__sub">Active mandate</div>
        </div>
        <div className="kpi kpi--positive">
          <div className="kpi__label">Positive</div>
          <div className="kpi__value">{portfolioCompanies.filter(c => c.rating === 'Positive').length}</div>
        </div>
        <div className="kpi kpi--neutral">
          <div className="kpi__label">Neutral</div>
          <div className="kpi__value">{portfolioCompanies.filter(c => c.rating === 'Neutral').length}</div>
        </div>
        <div className="kpi kpi--negative">
          <div className="kpi__label">Negative</div>
          <div className="kpi__value">{portfolioCompanies.filter(c => c.rating === 'Negative').length}</div>
        </div>
        <div className="kpi kpi--review">
          <div className="kpi__label">Under Review</div>
          <div className="kpi__value">{portfolioCompanies.filter(c => c.rating === 'Under Review').length}</div>
        </div>
        <div className="kpi">
          <div className="kpi__label">Shortlist</div>
          <div className="kpi__value" style={{ color: 'var(--accent-3)' }}>{shortlistCompanies.length}</div>
          <div className="kpi__sub">Research pipeline</div>
        </div>
      </div>

      {lastPriceRefresh && !priceRefreshError && (
        <div style={{ textAlign: 'right', fontSize: 'var(--fs-caption)', color: 'var(--fg-3)', letterSpacing: 'var(--tracking-wide)' }}>
          Prices as of: {formatTimestamp(lastPriceRefresh)}
        </div>
      )}

      {/* ── Filter Bar ── */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', padding: 'var(--space-3) var(--space-4)', background: 'var(--white)', border: '1px solid var(--border-hairline)', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 200px', position: 'relative' }}>
          <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: 'var(--fg-3)' }} />
          <input
            id="dashboard-search"
            type="text"
            placeholder="Search companies…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input"
            style={{ width: '100%', paddingLeft: 32 }}
          />
        </div>
        <select value={filterSector} onChange={e => setFilterSector(e.target.value)} className="select" style={{ flex: '0 0 auto', minWidth: 140 }}>
          <option value="all">All Sectors</option>
          {SECTORS.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={filterRating} onChange={e => setFilterRating(e.target.value)} className="select" style={{ flex: '0 0 auto', minWidth: 130 }}>
          <option value="all">All Ratings</option>
          {RATINGS.map(r => <option key={r}>{r}</option>)}
        </select>
        <select value={filterAnalyst} onChange={e => setFilterAnalyst(e.target.value)} className="select" style={{ flex: '0 0 auto', minWidth: 140 }}>
          <option value="all">All Analysts</option>
          {analysts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
        </select>
      </div>

      {/* ══ PORTFOLIO TABLE ══ */}
      <div>
        <div className="section-title">
          <div>
            <h1 style={{ fontSize: 'var(--fs-h3)', margin: 0 }}>
              <Briefcase style={{ width: 16, height: 16, display: 'inline', marginRight: 'var(--space-2)', verticalAlign: 'middle', color: 'var(--fg-3)' }} />
              Portfolio
            </h1>
            <div className="sub">{filteredPortfolio.length} names · Active mandate</div>
          </div>
          <button onClick={() => exportPortfolioList(companies)} className="icon-btn" title="Export Portfolio CSV">
            <Download style={{ width: 15, height: 15 }} />
          </button>
        </div>

        {isDesktop ? (
          <div className="coverage-table-wrap">
            <table className="coverage-table">
              <thead>
                <tr>
                  <th style={{ width: 40, padding: '10px 12px' }}>
                    <input type="checkbox" checked={allFilteredSelected} onChange={toggleSelectAll} />
                  </th>
                  <SortHeader field="name" label="Company" />
                  <SortHeader field="sector" label="Sector" />
                  <SortHeader field="analyst" label="Analyst" />
                  <SortHeader field="lastClosingPrice" label="Last Close" className="num" />
                  <SortHeader field="rating" label="Rating" />
                  <SortHeader field="targetPrice" label="Target" className="num" />
                  <SortHeader field="upside" label="Upside" className="num" />
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPortfolio.map(c => {
                  const upsideVal = upside(c.targetPrice, c.lastClosingPrice);
                  const upsideFloat = parseFloat(upsideVal);
                  return (
                    <tr key={c.id} style={selectedCompanyIds.has(c.id) ? { background: 'rgba(0,41,96,0.04)' } : {}}>
                      <td style={{ padding: '12px 12px' }}>
                        <input type="checkbox" checked={selectedCompanyIds.has(c.id)} onChange={() => toggleCompanySelection(c.id)} />
                      </td>
                      <td>
                        <div className="ticker" style={{ cursor: 'pointer' }} onClick={() => goToCompany(c)}>{c.ticker}</div>
                        <div className="co-name">{c.name}</div>
                      </td>
                      <td>{c.sector}</td>
                      <td>{c.analyst}</td>
                      <td className="num strong">{formatCurrency(c.lastClosingPrice, c.currency)}</td>
                      <td><span className={`chip ${ratingChipClass(c.rating)}`}>{ratingChipLabel(c.rating)}</span></td>
                      <td className="num strong">{formatCurrency(c.targetPrice, c.currency)}</td>
                      <td className="num">
                        <span className={upsideFloat > 0 ? 'upside-positive' : 'upside-negative'}>{upsideVal}%</span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button onClick={() => goToCompany(c)} className="icon-btn" title="View"><Eye style={{ width: 14, height: 14 }} /></button>
                          <button onClick={() => openModal('edit', c)} className="icon-btn" title="Edit"><Edit2 style={{ width: 14, height: 14 }} /></button>
                          <CategoryMenu company={c} onAction={handleCategoryAction} />
                          <button onClick={() => showConfirm('deleteCompany', c.id, `Delete ${c.ticker} permanently?`)} className="icon-btn icon-btn--danger" title="Delete"><Trash2 style={{ width: 14, height: 14 }} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredPortfolio.length === 0 && (
                  <tr><td colSpan={9} className="empty-state" style={{ border: 0 }}>No portfolio names match current filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {filteredPortfolio.map(c => {
              const upsideVal = upside(c.targetPrice, c.lastClosingPrice);
              const upsideFloat = parseFloat(upsideVal);
              return (
                <div key={c.id} className="panel">
                  <div style={{ padding: 'var(--space-3) var(--space-4)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <div>
                        <div className="ticker" style={{ cursor: 'pointer' }} onClick={() => goToCompany(c)}>{c.ticker}</div>
                        <div className="co-name">{c.name}</div>
                      </div>
                    </div>
                    <span className={`chip ${ratingChipClass(c.rating)}`}>{ratingChipLabel(c.rating)}</span>
                  </div>
                  <div style={{ padding: '0 var(--space-4) var(--space-3)', fontSize: 'var(--fs-caption)', color: 'var(--fg-2)' }}>{c.analyst} · {c.sector}</div>
                  <div style={{ padding: 'var(--space-3) var(--space-4)', borderTop: '1px solid var(--border-hairline)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 'var(--fs-small)', color: 'var(--fg-2)', fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(c.lastClosingPrice, c.currency)}</span>
                    <span style={{ color: 'var(--fg-3)' }}>→</span>
                    <span style={{ fontSize: 'var(--fs-small)', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(c.targetPrice, c.currency)}</span>
                    <span className={upsideFloat > 0 ? 'upside-positive' : 'upside-negative'} style={{ fontSize: 'var(--fs-small)' }}>{upsideVal}%</span>
                  </div>
                  <div style={{ padding: 'var(--space-2) var(--space-4)', borderTop: '1px solid var(--border-hairline)', display: 'flex', gap: 'var(--space-3)' }}>
                    <button onClick={() => goToCompany(c)} className="icon-btn" title="View"><Eye style={{ width: 14, height: 14 }} /></button>
                    <button onClick={() => openModal('edit', c)} className="icon-btn" title="Edit"><Edit2 style={{ width: 14, height: 14 }} /></button>
                    <CategoryMenu company={c} onAction={handleCategoryAction} />
                  </div>
                </div>
              );
            })}
            {filteredPortfolio.length === 0 && (
              <div className="empty-state">No portfolio names match current filters.</div>
            )}
          </div>
        )}
      </div>

      {/* ══ RESEARCH SHORTLIST TABLE ══ */}
      <div>
        <div className="section-title">
          <div>
            <h1 style={{ fontSize: 'var(--fs-h3)', margin: 0 }}>
              <ListChecks style={{ width: 16, height: 16, display: 'inline', marginRight: 'var(--space-2)', verticalAlign: 'middle', color: 'var(--fg-3)' }} />
              Research Shortlist
            </h1>
            <div className="sub">{shortlistCompanies.length} names · Research pipeline</div>
          </div>
          <button onClick={() => exportShortlistList(companies)} className="icon-btn" title="Export Shortlist CSV">
            <Download style={{ width: 15, height: 15 }} />
          </button>
        </div>

        {/* Shortlist filter segment */}
        <div style={{ marginBottom: 'var(--space-3)' }}>
          <div className="filter-segment">
            {SHORTLIST_FILTERS.filter(f => f.key !== 'stale').map(f => (
              <button
                key={f.key}
                onClick={() => setShortlistFilter(f.key)}
                aria-pressed={shortlistFilter === f.key}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {isDesktop ? (
          <div className="coverage-table-wrap">
            <table className="coverage-table">
              <thead>
                <tr>
                  <SortHeader field="name" label="Company" />
                  <SortHeader field="sector" label="Sector" />
                  <th>Analyst</th>
                  <th>Review Status</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredShortlist.map(c => (
                  <tr key={c.id}>
                    <td>
                      <div className="ticker" style={{ cursor: 'pointer' }} onClick={() => goToCompany(c)}>{c.ticker}</div>
                      <div className="co-name">{c.name}</div>
                    </td>
                    <td>{c.sector}</td>
                    <td>{c.analyst}</td>
                    <td>
                      <ReviewStatusCell
                        status={c.reviewStatus}
                        companyName={c.name}
                        ticker={c.ticker}
                        onConfirm={(newStatus) => handleReviewStatusChange(c.id, newStatus)}
                      />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button onClick={() => goToCompany(c)} className="icon-btn" title="View"><Eye style={{ width: 14, height: 14 }} /></button>
                        <button onClick={() => openModal('edit', c)} className="icon-btn" title="Edit"><Edit2 style={{ width: 14, height: 14 }} /></button>
                        <CategoryMenu company={c} onAction={handleCategoryAction} />
                        <button onClick={() => showConfirm('deleteCompany', c.id, `Delete ${c.ticker} permanently?`)} className="icon-btn icon-btn--danger" title="Delete"><Trash2 style={{ width: 14, height: 14 }} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredShortlist.length === 0 && (
                  <tr><td colSpan={5} className="empty-state" style={{ border: 0 }}>No shortlist names match current filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {filteredShortlist.map(c => (
              <div key={c.id} className="panel">
                <div style={{ padding: 'var(--space-3) var(--space-4)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div className="ticker" style={{ cursor: 'pointer' }} onClick={() => goToCompany(c)}>{c.name}</div>
                  <ReviewStatusCell status={c.reviewStatus} companyName={c.name} ticker={c.ticker} onConfirm={(newStatus) => handleReviewStatusChange(c.id, newStatus)} />
                </div>
                <div style={{ padding: '0 var(--space-4) var(--space-3)', fontSize: 'var(--fs-caption)', color: 'var(--fg-2)' }}>{c.analyst} · {c.sector}</div>
                <div style={{ padding: 'var(--space-2) var(--space-4)', borderTop: '1px solid var(--border-hairline)', display: 'flex', gap: 'var(--space-3)' }}>
                  <button onClick={() => goToCompany(c)} className="icon-btn"><Eye style={{ width: 14, height: 14 }} /></button>
                  <button onClick={() => openModal('edit', c)} className="icon-btn"><Edit2 style={{ width: 14, height: 14 }} /></button>
                  <CategoryMenu company={c} onAction={handleCategoryAction} />
                </div>
              </div>
            ))}
            {filteredShortlist.length === 0 && (
              <div className="empty-state">No shortlist names match current filters.</div>
            )}
          </div>
        )}
      </div>

      {/* ══ DISCONTINUED COVERAGE ══ */}
      {discontinuedCompanies.length > 0 && (
        <div>
          <div className="section-title">
            <div>
              <h1 style={{ fontSize: 'var(--fs-h3)', margin: 0, color: 'var(--fg-2)' }}>
                <Ban style={{ width: 16, height: 16, display: 'inline', marginRight: 'var(--space-2)', verticalAlign: 'middle' }} />
                Discontinued Coverage
              </h1>
              <div className="sub">{discontinuedCompanies.length} names</div>
            </div>
          </div>
          <div className="coverage-table-wrap">
            <table className="coverage-table">
              <thead>
                <tr style={{ background: 'var(--fg-3)' }}>
                  <th>Company</th>
                  <th className="hidden sm:table-cell">Sector</th>
                  <th className="hidden sm:table-cell">Last Analyst</th>
                  <th>Last Rating</th>
                  <th className="hidden md:table-cell">Discontinued</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {discontinuedCompanies.map(c => (
                  <tr key={c.id} style={{ opacity: 0.75 }}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--fg-2)', fontSize: 'var(--fs-small)' }}>{c.name}</div>
                      <div className="co-name">{c.ticker}</div>
                    </td>
                    <td className="hidden sm:table-cell">{c.sector}</td>
                    <td className="hidden sm:table-cell">{c.analyst}</td>
                    <td><span className={`chip ${ratingChipClass(c.rating)}`} style={{ opacity: 0.7 }}>{ratingChipLabel(c.rating)}</span></td>
                    <td className="hidden md:table-cell" style={{ fontSize: 'var(--fs-caption)', color: 'var(--fg-2)', fontVariantNumeric: 'tabular-nums' }}>
                      {c.discontinuedDate}
                      {c.discontinuedBy && <div style={{ color: 'var(--fg-3)' }}>by {c.discontinuedBy}</div>}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button onClick={() => showConfirm('reestablishCompany', c, `Re-establish coverage of ${c.ticker}?`)}
                          className="icon-btn icon-btn--warn" title="Re-establish">
                          <RotateCcw style={{ width: 14, height: 14 }} />
                        </button>
                        <button onClick={() => showConfirm('deleteCompany', c.id, `Delete ${c.ticker} permanently?`)}
                          className="icon-btn icon-btn--danger" title="Delete permanently">
                          <Trash2 style={{ width: 14, height: 14 }} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
