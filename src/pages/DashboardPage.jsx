import React, { useMemo } from 'react';
import { Search, TrendingUp, TrendingDown, Minus, Clock, Eye, Edit2, Ban, Trash2, ArrowUpDown, RotateCcw, Briefcase, ListChecks, Download } from 'lucide-react';
import { useAppStore } from '../store/useAppStore.js';
import { useUIStore } from '../store/useUIStore.js';
import { upside, exportPortfolioList, exportShortlistList } from '../lib/exports.js';
import { formatCurrency } from '../lib/format.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { format, parseISO } from 'date-fns';
import { COMPANY_LOGO, SECTORS, RATINGS, SHORTLIST_FILTERS } from '../constants/index.js';
import { ReviewStatusCell } from '../components/shared/ReviewDot.jsx';
import { CategoryMenu } from '../components/shared/CategoryMenu.jsx';
import { filterShortlist } from '../lib/workflow.js';

const CompanyLogo = ({ className = "w-8 h-8" }) => (
  <img src={COMPANY_LOGO} alt="Company Logo" className={className} />
);

const ratingColor = r => r === 'Positive' ? 'text-green-600 bg-green-50' : r === 'Neutral' ? 'text-yellow-600 bg-yellow-50' : r === 'Negative' ? 'text-red-600 bg-red-50' : 'text-rose-800 bg-rose-50';
const ratingIcon = r => r === 'Positive' ? <TrendingUp className="w-4 h-4" /> : r === 'Neutral' ? <Minus className="w-4 h-4" /> : r === 'Negative' ? <TrendingDown className="w-4 h-4" /> : <Clock className="w-4 h-4" />;

export default function DashboardPage() {
  const { companies, analysts, selectCompany, updateCompany, lastPriceRefresh, priceRefreshError } = useAppStore();
  const user = useAppStore(s => s.user);
  const { search, setSearch, filterSector, setFilterSector, filterRating, setFilterRating, filterAnalyst, setFilterAnalyst, sortField, sortDir, toggleSort, openModal, showConfirm, setTab, setCompanyTab, selectedCompanyIds, toggleCompanySelection, setSelectedCompanyIds } = useUIStore();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const activeCompanies = useMemo(() => companies.filter(c => !c.discontinued), [companies]);
  const discontinuedCompanies = useMemo(() => companies.filter(c => c.discontinued), [companies]);
  const portfolioCompanies = useMemo(() => activeCompanies.filter(c => (c.coverageCategory || 'portfolio') === 'portfolio'), [activeCompanies]);
  const shortlistCompanies = useMemo(() => activeCompanies.filter(c => c.coverageCategory === 'shortlist'), [activeCompanies]);
  const { shortlistFilter, setShortlistFilter } = useUIStore();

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

  const filteredPortfolio = useMemo(() => applyFilters(portfolioCompanies), [portfolioCompanies, search, filterSector, filterRating, filterAnalyst, sortField, sortDir]);
  const filteredShortlistBase = useMemo(() => applyFilters(shortlistCompanies), [shortlistCompanies, search, filterSector, filterRating, filterAnalyst, sortField, sortDir]);
  const filteredShortlist = useMemo(() => filterShortlist(filteredShortlistBase, shortlistFilter), [filteredShortlistBase, shortlistFilter]);
  const filtered = useMemo(() => applyFilters(activeCompanies), [activeCompanies, search, filterSector, filterRating, filterAnalyst, sortField, sortDir]);

  const goToCompany = (c) => { selectCompany(c.id); setTab('companies'); setCompanyTab('overview'); };
  const formatTimestamp = (ts) => { try { return format(parseISO(ts), 'MM/dd/yyyy HH:mm'); } catch { return ts; } };

  // Workflow action handlers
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
    if (allFilteredSelected) {
      setSelectedCompanyIds([]);
    } else {
      setSelectedCompanyIds(filtered.map(c => c.id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Price refresh error banner */}
      {priceRefreshError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          Price refresh failed — showing last known prices{lastPriceRefresh ? ` as of ${formatTimestamp(lastPriceRefresh)}` : ''}.
        </div>
      )}

      {/* Coverage Snapshot */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white px-4 py-3 rounded-lg shadow-sm border border-gray-200 flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center"><Briefcase className="w-5 h-5 text-gray-600" /></div>
          <div><div className="text-2xl font-bold text-gray-900">{portfolioCompanies.length}</div><div className="text-xs text-gray-500">Portfolio</div></div>
        </div>
        {[
          { rating: 'Positive', Icon: TrendingUp, color: 'green' },
          { rating: 'Neutral', Icon: Minus, color: 'yellow' },
          { rating: 'Negative', Icon: TrendingDown, color: 'red' },
          { rating: 'Under Review', Icon: Clock, color: 'rose' }
        ].map(({ rating, Icon, color }) => (
          <div key={rating} className="bg-white px-4 py-3 rounded-lg shadow-sm border border-gray-200 flex items-center gap-3">
            <div className={`w-10 h-10 bg-${color}-50${color}-900/30 rounded-full flex items-center justify-center`}><Icon className={`w-5 h-5 text-${color}-600${color}-400`} /></div>
            <div><div className={`text-2xl font-bold text-${color}-600${color}-400`}>{portfolioCompanies.filter(c => c.rating === rating).length}</div><div className="text-xs text-gray-500">{rating}</div></div>
          </div>
        ))}
        <div className="bg-white px-4 py-3 rounded-lg shadow-sm border border-gray-200 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center"><ListChecks className="w-5 h-5 text-blue-600" /></div>
          <div><div className="text-2xl font-bold text-blue-600">{shortlistCompanies.length}</div><div className="text-xs text-gray-500">Shortlist</div></div>
        </div>
      </div>

      {lastPriceRefresh && !priceRefreshError && (
        <div className="text-sm text-gray-500 text-right">Prices as of: {formatTimestamp(lastPriceRefresh)}</div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input id="dashboard-search" type="text" placeholder="Search companies..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900" />
          </div>
          <select value={filterSector} onChange={e => setFilterSector(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900">
            <option value="all">All Sectors</option>
            {SECTORS.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={filterRating} onChange={e => setFilterRating(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900">
            <option value="all">All Ratings</option>
            {RATINGS.map(r => <option key={r}>{r}</option>)}
          </select>
          <select value={filterAnalyst} onChange={e => setFilterAnalyst(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900">
            <option value="all">All Analysts</option>
            {analysts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
          </select>
        </div>
      </div>

      {/* ═══ PORTFOLIO TABLE ═══ */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Briefcase className="w-4 h-4" /> Portfolio ({filteredPortfolio.length})
          <button onClick={() => exportPortfolioList(companies)} className="ml-auto text-gray-400 hover:text-emerald-600 transition-colors" title="Export Portfolio CSV"><Download className="w-4 h-4" /></button>
        </h3>
        {isDesktop ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 w-10"><input type="checkbox" checked={allFilteredSelected} onChange={toggleSelectAll} className="rounded border-gray-300" /></th>
                {[['name','Company'],['sector','Sector'],['analyst','Analyst'],['lastClosingPrice','Last Close'],['rating','Rating'],['targetPrice','Target'],['upside','Upside']].map(([f,l])=>(
                  <th key={f} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100" onClick={()=>toggleSort(f)}>
                    <div className="flex items-center gap-1">{l}<ArrowUpDown className="w-3 h-3" /></div>
                  </th>
                ))}
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPortfolio.map(c => (
                <tr key={c.id} className={`hover:bg-gray-50 ${selectedCompanyIds.has(c.id)?'bg-blue-50/50':''}`}>
                  <td className="px-4 py-3"><input type="checkbox" checked={selectedCompanyIds.has(c.id)} onChange={()=>toggleCompanySelection(c.id)} className="rounded border-gray-300" /></td>
                  <td className="px-4 py-3"><div className="font-semibold text-gray-800 hover:text-blue-700 cursor-pointer" onClick={()=>goToCompany(c)}>{c.name}</div><div className="text-xs text-gray-500">{c.ticker}</div></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.sector}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.analyst}</td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatCurrency(c.lastClosingPrice, c.currency)}</td>
                  <td className="px-4 py-3"><span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${ratingColor(c.rating)}`}>{ratingIcon(c.rating)}{c.rating}</span></td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatCurrency(c.targetPrice, c.currency)}</td>
                  <td className="px-4 py-3 text-right"><span className={`font-bold text-sm ${parseFloat(upside(c.targetPrice,c.lastClosingPrice))>0?'text-green-600':'text-red-600'}`}>{upside(c.targetPrice,c.lastClosingPrice)}%</span></td>
                  <td className="px-4 py-3"><div className="flex justify-end items-center gap-2">
                    <button onClick={()=>goToCompany(c)} className="text-gray-500 hover:text-blue-700" title="View"><Eye className="w-4 h-4" /></button>
                    <button onClick={()=>openModal('edit',c)} className="text-gray-500 hover:text-gray-700" title="Edit"><Edit2 className="w-4 h-4" /></button>
                    <CategoryMenu company={c} onAction={handleCategoryAction} />
                    <button onClick={()=>showConfirm('deleteCompany',c.id,`Delete ${c.ticker} permanently?`)} className="text-red-500 hover:text-red-700" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  </div></td>
                </tr>
              ))}
              {filteredPortfolio.length===0 && <tr><td colSpan={9} className="px-6 py-8 text-center text-gray-400 text-sm">No portfolio names match filters.</td></tr>}
            </tbody>
          </table>
        </div>
        ) : (
        <div className="space-y-3">{filteredPortfolio.map(c=>(
          <div key={c.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-800 cursor-pointer" onClick={()=>goToCompany(c)}>{c.ticker}</span>
                <span className="text-sm text-gray-600">{c.name}</span>
              </div>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${ratingColor(c.rating)}`}>{ratingIcon(c.rating)}{c.rating}</span>
            </div>
            <div className="text-xs text-gray-500 mb-2">{c.analyst} · {c.sector}</div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-700">{formatCurrency(c.lastClosingPrice,c.currency)}</span>
              <span className="text-gray-400">→</span>
              <span className="text-sm font-semibold text-gray-900">{formatCurrency(c.targetPrice,c.currency)}</span>
              <span className={`text-sm font-bold ${parseFloat(upside(c.targetPrice,c.lastClosingPrice))>0?'text-green-600':'text-red-600'}`}>{upside(c.targetPrice,c.lastClosingPrice)}%</span>
            </div>
            <div className="flex gap-2 pt-2 border-t border-gray-100">
              <button onClick={()=>goToCompany(c)} className="text-gray-600 text-xs flex items-center gap-1"><Eye className="w-3 h-3" />View</button>
              <button onClick={()=>openModal('edit',c)} className="text-gray-600 text-xs flex items-center gap-1"><Edit2 className="w-3 h-3" />Edit</button>
              <CategoryMenu company={c} onAction={handleCategoryAction} />
            </div>
          </div>
        ))}</div>
        )}
      </div>

      {/* ═══ RESEARCH SHORTLIST TABLE ═══ */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <ListChecks className="w-4 h-4" /> Research Shortlist ({shortlistCompanies.length})
          <button onClick={() => exportShortlistList(companies)} className="ml-auto text-gray-400 hover:text-emerald-600 transition-colors" title="Export Shortlist CSV"><Download className="w-4 h-4" /></button>
        </h3>
        {/* Filter chips */}
        <div className="flex flex-wrap gap-2 mb-3">
          {SHORTLIST_FILTERS.filter(f => f.key !== 'stale').map(f => (
            <button key={f.key} onClick={() => setShortlistFilter(f.key)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${shortlistFilter===f.key
                ? 'bg-gray-800 text-white border-gray-800'
                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-100'}`}>
              {f.label}
            </button>
          ))}
        </div>
        {isDesktop ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100" onClick={()=>toggleSort('name')}><div className="flex items-center gap-1">Company<ArrowUpDown className="w-3 h-3" /></div></th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100" onClick={()=>toggleSort('sector')}><div className="flex items-center gap-1">Sector<ArrowUpDown className="w-3 h-3" /></div></th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Analyst</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Review Status</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredShortlist.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3"><div className="font-semibold text-gray-800 hover:text-blue-700 cursor-pointer" onClick={()=>goToCompany(c)}>{c.name}</div></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.sector}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.analyst}</td>
                  <td className="px-4 py-3"><ReviewStatusCell status={c.reviewStatus} companyName={c.name} ticker={c.ticker} onConfirm={(newStatus)=>handleReviewStatusChange(c.id,newStatus)} /></td>
                  <td className="px-4 py-3"><div className="flex justify-end items-center gap-2">
                    <button onClick={()=>goToCompany(c)} className="text-gray-500 hover:text-blue-700" title="View"><Eye className="w-4 h-4" /></button>
                    <button onClick={()=>openModal('edit',c)} className="text-gray-500 hover:text-gray-700" title="Edit"><Edit2 className="w-4 h-4" /></button>
                    <CategoryMenu company={c} onAction={handleCategoryAction} />
                    <button onClick={()=>showConfirm('deleteCompany',c.id,`Delete ${c.ticker} permanently?`)} className="text-red-500 hover:text-red-700" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  </div></td>
                </tr>
              ))}
              {filteredShortlist.length===0 && <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400 text-sm">No shortlist names match filters.</td></tr>}
            </tbody>
          </table>
        </div>
        ) : (
        <div className="space-y-3">{filteredShortlist.map(c=>(
          <div key={c.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-gray-800 cursor-pointer" onClick={()=>goToCompany(c)}>{c.name}</span>
              <ReviewStatusCell status={c.reviewStatus} companyName={c.name} ticker={c.ticker} onConfirm={(newStatus)=>handleReviewStatusChange(c.id,newStatus)} />
            </div>
            <div className="text-xs text-gray-500 mb-2">{c.analyst} · {c.sector}</div>
            <div className="flex gap-2 pt-2 border-t border-gray-100">
              <button onClick={()=>goToCompany(c)} className="text-gray-600 text-xs flex items-center gap-1"><Eye className="w-3 h-3" />View</button>
              <button onClick={()=>openModal('edit',c)} className="text-gray-600 text-xs flex items-center gap-1"><Edit2 className="w-3 h-3" />Edit</button>
              <CategoryMenu company={c} onAction={handleCategoryAction} />
            </div>
          </div>
        ))}</div>
        )}
      </div>

      {/* Discontinued */}
      {discontinuedCompanies.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-bold mb-4 text-gray-700 flex items-center gap-2">
            <Ban className="w-5 h-5 text-orange-500" />Discontinued Coverage ({discontinuedCompanies.length})
          </h3>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-orange-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Company</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Sector</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Last Analyst</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Last Rating</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Discontinued</th>
                  <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {discontinuedCompanies.map(c => (
                  <tr key={c.id} className="hover:bg-gray-50 bg-gray-50/50">
                    <td className="px-6 py-4"><div className="font-medium text-gray-600">{c.name}</div><div className="text-sm text-gray-400">{c.ticker}</div></td>
                    <td className="px-6 py-4 text-sm text-gray-500 hidden sm:table-cell">{c.sector}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 hidden sm:table-cell">{c.analyst}</td>
                    <td className="px-6 py-4"><span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium opacity-60 ${ratingColor(c.rating)}`}>{ratingIcon(c.rating)}{c.rating}</span></td>
                    <td className="px-6 py-4 text-sm text-gray-500 hidden md:table-cell">{c.discontinuedDate}{c.discontinuedBy && <span className="text-xs text-gray-400 block">by {c.discontinuedBy}</span>}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => showConfirm('reestablishCompany', c, `Re-establish coverage of ${c.ticker}?`)} className="flex items-center gap-1 text-green-600 hover:text-green-800 text-sm font-medium"><RotateCcw className="w-4 h-4" />Re-establish</button>
                        <button onClick={() => showConfirm('deleteCompany', c.id, `Delete ${c.ticker} permanently?`)} className="text-red-600 hover:text-red-800 ml-2"><Trash2 className="w-4 h-4" /></button>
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
