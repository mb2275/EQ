import React from 'react';
import { Users, Mail, Phone, TrendingUp, TrendingDown, Minus, Clock, Briefcase, ListChecks } from 'lucide-react';
import { useAppStore } from '../store/useAppStore.js';
import { useUIStore } from '../store/useUIStore.js';
import { getReviewStatusStyle, reviewTokenToColor } from '../lib/workflow.js';
import { REVIEW_STATUS_DETAIL_LABELS } from '../constants/index.js';

const ratingColor = r => r === 'Positive' ? 'text-green-600 bg-green-50' : r === 'Neutral' ? 'text-yellow-600 bg-yellow-50' : r === 'Negative' ? 'text-red-600 bg-red-50' : 'text-rose-800 bg-rose-50';
const ratingIcon = r => r === 'Positive' ? <TrendingUp className="w-3 h-3" /> : r === 'Neutral' ? <Minus className="w-3 h-3" /> : r === 'Negative' ? <TrendingDown className="w-3 h-3" /> : <Clock className="w-3 h-3" />;

export default function AnalystsPage() {
  const { analysts, companies, selectCompany } = useAppStore();
  const { setTab, setCompanyTab } = useUIStore();
  const activeCompanies = companies.filter(c => !c.discontinued);

  const goToCompany = (c) => { selectCompany(c.id); setTab('companies'); setCompanyTab('overview'); };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold flex items-center gap-2 text-gray-900">
        <Users className="w-6 h-6 text-emerald-700" />Analyst Coverage Overview
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {analysts.map(analyst => {
          const myCoverage = activeCompanies.filter(c => c.analyst === analyst.name);
          const myPortfolio = myCoverage.filter(c => (c.coverageCategory || 'portfolio') === 'portfolio');
          const myShortlist = myCoverage.filter(c => c.coverageCategory === 'shortlist');
          const pos = myPortfolio.filter(c => c.rating === 'Positive').length;
          const neu = myPortfolio.filter(c => c.rating === 'Neutral').length;
          const neg = myPortfolio.filter(c => c.rating === 'Negative').length;
          const ur = myPortfolio.filter(c => c.rating === 'Under Review').length;
          return (
            <div key={analyst.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:border-emerald-200 transition-colors">
              {/* Analyst header */}
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-emerald-700 font-bold text-sm">{analyst.name.charAt(0)}</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-800 text-sm">{analyst.name}</div>
                  <div className="text-xs text-gray-400">{analyst.position} · {myPortfolio.length} portfolio · {myShortlist.length} shortlist</div>
                </div>
              </div>
              {/* Contact info */}
              <div className="px-4 py-2 flex items-center gap-4 text-xs text-gray-500 border-b border-gray-100">
                <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{analyst.email}</span>
                <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{analyst.phone}</span>
              </div>
              {/* Rating summary — portfolio only */}
              <div className="px-4 py-2 flex items-center gap-3 text-xs border-b border-gray-100 bg-gray-50/50">
                <span className="flex items-center gap-1 text-green-600"><TrendingUp className="w-3 h-3" />{pos} Positive</span>
                <span className="flex items-center gap-1 text-yellow-600"><Minus className="w-3 h-3" />{neu} Neutral</span>
                <span className="flex items-center gap-1 text-red-600"><TrendingDown className="w-3 h-3" />{neg} Negative</span>
                <span className="flex items-center gap-1 text-rose-600"><Clock className="w-3 h-3" />{ur} Under Review</span>
              </div>

              {/* Portfolio companies */}
              {myPortfolio.length > 0 && (
                <>
                  <div className="px-4 py-1.5 bg-gray-50 border-b border-gray-100">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1"><Briefcase className="w-3 h-3" />Portfolio ({myPortfolio.length})</span>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {myPortfolio.map(c => (
                      <div key={c.id} className="px-4 py-2 flex items-center justify-between hover:bg-gray-50 cursor-pointer" onClick={() => goToCompany(c)}>
                        <div>
                          <span className="text-sm font-medium text-gray-800">{c.name}</span>
                          <span className="text-xs text-gray-400 ml-2">{c.ticker}</span>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${ratingColor(c.rating)}`}>{ratingIcon(c.rating)}{c.rating}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Shortlist companies */}
              {myShortlist.length > 0 && (
                <>
                  <div className="px-4 py-1.5 bg-blue-50 border-b border-gray-100">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-500 flex items-center gap-1"><ListChecks className="w-3 h-3" />Shortlist ({myShortlist.length})</span>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {myShortlist.map(c => {
                      const style = getReviewStatusStyle(c.reviewStatus);
                      return (
                        <div key={c.id} className="px-4 py-2 flex items-center justify-between hover:bg-gray-50 cursor-pointer" onClick={() => goToCompany(c)}>
                          <div>
                            <span className="text-sm font-medium text-gray-800">{c.name}</span>
                            <span className="text-xs text-gray-400 ml-2">{c.ticker}</span>
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-gray-500" title={REVIEW_STATUS_DETAIL_LABELS[c.reviewStatus] || 'Not Started'}>
                            <span className={`w-2.5 h-2.5 rounded-full`} style={reviewTokenToColor(style.token)} />
                            {style.text}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {myCoverage.length === 0 && (
                <div className="px-4 py-3 text-xs text-gray-400 italic">No active coverage</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
