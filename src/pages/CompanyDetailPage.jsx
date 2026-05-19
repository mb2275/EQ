import React, { useMemo, useState, useRef, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, Clock, Edit2, Plus, Eye, Link, ExternalLink, X, Printer, Users, ChevronDown, Download, RefreshCw, Building2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore.js';
import { useUIStore } from '../store/useUIStore.js';
import { sanitizeHtml } from '../lib/sanitize.js';
import { upside } from '../lib/exports.js';
import { formatCurrency } from '../lib/format.js';
import { openFile } from '../lib/files.js';
import { PriceChart } from '../components/company/PriceChart.jsx';
import { SECTORS, RATINGS, TYPES, REVIEW_STATUS_DETAIL_LABELS } from '../constants/index.js';
import { getReviewStatusStyle, reviewTokenToColor } from '../lib/workflow.js';
import { FileAttachment } from '../components/shared/FileAttachment.jsx';
import { LinkPicker } from '../components/shared/LinkPicker.jsx';
import { RichTextEditor } from '../components/shared/RichTextEditor.jsx';
import { format, parseISO } from 'date-fns';
import { generateInvestmentNotePDF } from '../lib/pdfExport.js';

const ratingColor = r => r === 'Positive' ? 'text-green-600 bg-green-50' : r === 'Neutral' ? 'text-yellow-600 bg-yellow-50' : r === 'Negative' ? 'text-red-600 bg-red-50' : 'text-rose-800 bg-rose-50';
const ratingIcon = r => r === 'Positive' ? <TrendingUp className="w-4 h-4" /> : r === 'Neutral' ? <Minus className="w-4 h-4" /> : r === 'Negative' ? <TrendingDown className="w-4 h-4" /> : <Clock className="w-4 h-4" />;

export default function CompanyDetailPage() {
  const company = useAppStore(s => s.getSelectedCompany());
  const updateCompany = useAppStore(s => s.updateCompany);
  const user = useAppStore(s => s.user);
  const analysts = useAppStore(s => s.analysts);
  const { openModal, companyTab, setCompanyTab, filterCommentType, setFilterCommentType, showConfirm } = useUIStore();
  const [showThesisLinkPicker, setShowThesisLinkPicker] = useState(false);
  const [showCommentLinkPicker, setShowCommentLinkPicker] = useState(null);

  // Investment Note states
  const [noteDescription, setNoteDescription] = useState('');
  const [noteGrowthDrivers, setNoteGrowthDrivers] = useState('');
  const [noteHighlights, setNoteHighlights] = useState('');
  const [noteRisks, setNoteRisks] = useState('');
  const [noteRecommendation, setNoteRecommendation] = useState('');
  const [noteValuation, setNoteValuation] = useState('');
  const [noteFinancials, setNoteFinancials] = useState('');
  const [noteFinancialsTitle, setNoteFinancialsTitle] = useState('Financials & Charts');
  const [noteResearchTeam, setNoteResearchTeam] = useState([]);
  const [noteTeamDropdownOpen, setNoteTeamDropdownOpen] = useState(false);
  const [noteReportDate, setNoteReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [noteFont, setNoteFont] = useState('Arial');
  const [noteFontSize, setNoteFontSize] = useState('11');
  const [noteGenerating, setNoteGenerating] = useState(false);

  // Auto-populate investment note description when selected company changes
  useEffect(() => {
    if (company) {
      setNoteDescription(company.description || '');
    }
  }, [company?.id]);

  if (!company) return (
    <div className="text-center py-20 text-gray-500">
      <div className="text-6xl mb-4">📈</div>
      <h3 className="text-xl font-bold mb-2 text-gray-700">Select a Company</h3>
      <p>Go to Dashboard and click on a company to view details.</p>
    </div>
  );

  const c = company;
  const cur = c.currency || 'USD';
  const isShortlist = c.coverageCategory === 'shortlist';
  const upsideVal = upside(c.targetPrice, c.lastClosingPrice);
  const upsideFloat = parseFloat(upsideVal);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'thesis', label: 'Thesis' },
    { id: 'commentary', label: 'Commentary' },
    { id: 'investmentNote', label: 'Investment Note' },
    { id: 'rating-history', label: 'Rating History' }
  ];

  const filteredComments = useMemo(() => {
    if (!c.comments) return [];
    let result = [...c.comments];
    if (filterCommentType !== 'all') result = result.filter(cm => cm.type === filterCommentType);
    return result.reverse();
  }, [c.comments, filterCommentType]);

  const handleOpenAttachment = async (att) => {
    if (att.fileId) { await openFile(att.fileId); return; }
    if (att.url) { window.open(att.url, '_blank', 'noopener,noreferrer'); return; }
    if (att.path) { window.open(`file:///${att.path.replace(/\\/g, '/')}`, '_blank'); }
  };

  const handleThesisFileStored = (att) => {
    updateCompany(c.id, { thesisLinks: [...(c.thesisLinks || []), att] });
  };

  const handleThesisLinkSubmit = (link) => {
    const newLink = { id: 'link' + Date.now(), name: link.name, linkType: link.linkType, url: link.url || '', path: link.path || '' };
    updateCompany(c.id, { thesisLinks: [...(c.thesisLinks || []), newLink] });
    setShowThesisLinkPicker(false);
  };

  return (
    <div>
      {/* Print-only header */}
      <div className="hidden print:block mb-6 border-b-2 border-black pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{c.name} — {c.ticker}</h1>
            <p className="text-sm mt-1">Analyst: {c.analyst} | Sector: {c.sector}</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold">{c.rating}{!isShortlist ? ` | Target: ${formatCurrency(c.targetPrice, cur)}` : ''}</p>
            <p className="text-sm">Last Close: {formatCurrency(c.lastClosingPrice, cur)} | {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Company Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-4 print:hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-bold text-gray-800">{c.name}</h2>
              {isShortlist ? (() => { const rs = getReviewStatusStyle(c.reviewStatus); return (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                  <span className="w-2.5 h-2.5 rounded-full" style={reviewTokenToColor(rs.token)} />{REVIEW_STATUS_DETAIL_LABELS[c.reviewStatus] || 'Not Started'}
                </span>
              ); })() : (
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${ratingColor(c.rating)}`}>{ratingIcon(c.rating)}{c.rating}</span>
              )}
            </div>
            <p className="text-lg text-gray-600 mt-1">{c.ticker}</p>
            <p className="text-sm text-gray-500 mt-1">{c.sector} · {c.analyst} · {cur}</p>
          </div>
          <div className="text-right flex items-center gap-3">
            <div>
              <div className="text-3xl font-bold text-gray-800">{formatCurrency(c.lastClosingPrice, cur)}</div>
              <div className="text-sm text-gray-500">Last Close {c.priceSource && <span className="text-xs text-gray-400">({c.priceSource})</span>}</div>
              {!isShortlist && <div className="text-sm mt-1 text-gray-700">Target: <span className="font-bold">{formatCurrency(c.targetPrice, cur)}</span></div>}
              {!isShortlist && <div className={`text-lg font-bold mt-1 ${upsideFloat > 0 ? 'text-green-600' : 'text-red-600'}`}>{upsideVal}%</div>}
            </div>
            <button onClick={() => window.print()} className="text-gray-400 hover:text-gray-600 print:hidden" title="Print">
              <Printer className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 mb-4 rounded-t-lg shadow-sm print:hidden">
        <div className="flex gap-6 px-6 overflow-x-auto whitespace-nowrap">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setCompanyTab(t.id)}
              className={`py-3 border-b-2 text-sm font-medium shrink-0 ${companyTab === t.id ? 'border-emerald-700 text-emerald-700' : 'border-transparent text-gray-600 hover:text-gray-900'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview */}
      {(companyTab === 'overview' || typeof window !== 'undefined' && window.matchMedia('print').matches) && (
        <div className={`space-y-4 ${companyTab !== 'overview' ? 'hidden print:block' : ''}`}>
          {/* Price Chart */}
          <PriceChart company={c} />

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-bold mb-3 text-gray-900">Business Description</h3>
            <p className="text-gray-700 leading-relaxed">{c.description}</p>
          </div>
          {(c.revenueBySegment?.length > 0 || c.revenueByGeography?.length > 0) && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="font-bold mb-3 text-gray-900">Revenue Breakdown {c.fiscalYear && <span className="text-gray-400 font-normal text-sm">(FY{c.fiscalYear})</span>}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {c.revenueBySegment?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-3 uppercase">By Segment</h4>
                    {c.revenueBySegment.map((seg, i) => (
                      <div key={i} className="mb-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-700">{seg.name}</span>
                          <span className="font-medium text-gray-900">{seg.value}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 h-2 rounded-full" style={{ width: `${seg.value}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {c.revenueByGeography?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-3 uppercase">By Geography</h4>
                    {c.revenueByGeography.map((geo, i) => (
                      <div key={i} className="mb-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-700">{geo.name}</span>
                          <span className="font-medium text-gray-900">{geo.value}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-gradient-to-r from-rose-400 to-rose-700 h-2 rounded-full" style={{ width: `${geo.value}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Investment Thesis Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-bold mb-3 text-gray-900">Investment Thesis</h3>
            {c.thesis && c.thesis.text && c.thesis.text.replace(/<[^>]*>/g, '').trim() ? (
              <div className="bg-emerald-50 border-l-4 border-emerald-700 p-4 rounded-r-lg">
                <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.thesis.text) }} />
                <div className="mt-3 text-sm text-gray-600">v{c.thesis.version} · {c.thesis.date ? format(parseISO(c.thesis.date), 'MM/dd/yyyy') : 'N/A'} · {c.thesis.author}</div>
              </div>
            ) : (
              <p className="text-gray-500 italic">No thesis available</p>
            )}
          </div>

          {/* Recent Commentary (last 3) */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-bold mb-3 text-gray-900">Recent Commentary</h3>
            {c.comments?.length > 0 ? (
              c.comments.slice(-3).reverse().map(cm => (
                <div key={cm.id} className="border-l-4 border-gray-300 pl-4 py-2 mb-3">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{cm.type}</span>
                    <span className="text-sm text-gray-500">{cm.date}</span>
                  </div>
                  <div className="prose prose-sm max-w-none text-sm" dangerouslySetInnerHTML={{ __html: sanitizeHtml(cm.text) }} />
                  <p className="text-xs text-gray-500 mt-1">By {cm.author}{cm.editedDate && ` · Edited ${cm.editedDate} by ${cm.editedBy}`}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 italic">No commentary available</p>
            )}
          </div>
        </div>
      )}

      {/* Thesis */}
      {(companyTab === 'thesis') && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 print:block">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg text-gray-900">Investment Thesis</h3>
            <button onClick={() => openModal('editThesis', c)} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 text-sm print:hidden"><Edit2 className="w-4 h-4" />Edit Thesis</button>
          </div>
          {c.thesis?.text ? (
            <>
              <div className="text-sm text-gray-500 mb-3">
                Version {c.thesis.version || 1} · {c.thesis.author} · {c.thesis.date ? format(parseISO(c.thesis.date), 'MM/dd/yyyy') : 'N/A'}
                <span className="mx-2">·</span>
                <span className={`font-medium ${c.thesis.rating === 'Positive' ? 'text-green-600' : c.thesis.rating === 'Negative' ? 'text-red-600' : 'text-yellow-600'}`}>{c.thesis.rating}</span>
                <span className="mx-2">·</span>
                {!isShortlist && <>Target: {formatCurrency(c.thesis.targetPrice || c.targetPrice, cur)}</>}
              </div>
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.thesis.text) }} />
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">No thesis yet. Click "Edit Thesis" to create one.</div>
          )}

          {/* Supporting Documents with Browse Files + Add Link */}
          <div className="mt-6 border-t border-gray-200 pt-4 print:hidden">
            <h4 className="text-sm font-medium mb-3 text-gray-700 flex items-center gap-1"><Link className="w-4 h-4" /> Supporting Documents</h4>
            <div className="flex items-center gap-3 mb-3">
              <FileAttachment userName={user?.name} onFileStored={handleThesisFileStored} />
              <button onClick={() => setShowThesisLinkPicker(!showThesisLinkPicker)} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium"><Link className="w-4 h-4" />Add Link</button>
            </div>
            {showThesisLinkPicker && <div className="mb-4"><LinkPicker onSubmit={handleThesisLinkSubmit} onCancel={() => setShowThesisLinkPicker(false)} /></div>}
            {c.thesisLinks?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {c.thesisLinks.map(link => (
                  <button key={link.id} onClick={() => handleOpenAttachment(link)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm hover:bg-gray-100 text-gray-700">
                    {link.linkType === 'url' ? <ExternalLink className="w-3 h-3" /> : <Link className="w-3 h-3" />}
                    {link.name}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">No supporting documents attached</p>
            )}
          </div>

          {c.thesisHistory?.length > 0 && (
            <div className="mt-6 border-t border-gray-200 pt-4">
              <h4 className="text-sm font-medium mb-3 text-gray-700">Previous Versions</h4>
              <div className="space-y-2">
                {c.thesisHistory.slice().reverse().map((v, i) => (
                  <details key={i} className="border border-gray-200 rounded-lg">
                    <summary className="px-4 py-2 text-sm cursor-pointer hover:bg-gray-50 text-gray-700">
                      Version {v.version} · {v.author} · {v.date ? format(parseISO(v.date), 'MM/dd/yyyy') : 'N/A'} · {v.rating} · Target: {formatCurrency(v.targetPrice, cur)}
                    </summary>
                    <div className="px-4 py-3 border-t border-gray-200 text-sm prose max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(v.text) }} />
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Commentary */}
      {(companyTab === 'commentary') && (
        <div className="space-y-4 print:block">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-4">
              <h3 className="font-bold text-lg text-gray-900">Commentary & Notes</h3>
              <select value={filterCommentType} onChange={e => setFilterCommentType(e.target.value)} className="px-3 py-1 border border-gray-300 rounded-lg text-sm bg-white text-gray-900 print:hidden">
                <option value="all">All Types</option>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <button onClick={() => openModal('addComment', c)} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 text-sm print:hidden"><Plus className="w-4 h-4" />Add Commentary</button>
          </div>
          {filteredComments.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center text-gray-500">No commentary yet.</div>
          ) : filteredComments.map(comment => (
            <div key={comment.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">{comment.type}</span>
                  <span className="text-sm text-gray-500">{comment.date}</span>
                  <span className="text-sm text-gray-500">by {comment.author}</span>
                  {comment.editedDate && <span className="text-xs text-gray-400">(edited {comment.editedDate})</span>}
                </div>
                <div className="flex gap-2 items-center print:hidden">
                  <FileAttachment userName={user?.name} onFileStored={att => {
                    const updatedComments = (c.comments || []).map(cm => cm.id === comment.id ? { ...cm, links: [...(cm.links || []), att] } : cm);
                    updateCompany(c.id, { comments: updatedComments });
                  }} compact />
                  <button onClick={() => openModal('addCommentLink', { ...c, commentId: comment.id })} className="text-emerald-700 hover:text-emerald-800"><Link className="w-4 h-4" /></button>
                  <button onClick={() => openModal('editComment', { ...comment, companyId: c.id })} className="text-gray-600 hover:text-gray-800"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => showConfirm('deleteComment', { commentId: comment.id, companyId: c.id }, 'Delete this commentary?')} className="text-red-600 hover:text-red-800"><X className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="prose max-w-none text-sm" dangerouslySetInnerHTML={{ __html: sanitizeHtml(comment.text) }} />
              {comment.links?.length > 0 && (
                <div className="mt-3 border-t border-gray-200 pt-2 flex flex-wrap gap-2">
                  {comment.links.map(link => (
                    <button key={link.id} onClick={() => handleOpenAttachment(link)}
                      className="flex items-center gap-1 px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs hover:bg-gray-100 text-gray-700">
                      {link.linkType === 'url' ? <ExternalLink className="w-3 h-3" /> : <Link className="w-3 h-3" />}
                      {link.name}
                      {link.size && <span className="text-gray-400 ml-1">({(link.size / 1024).toFixed(1)}KB)</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Investment Note */}
      {(companyTab === 'investmentNote') && (
        <div className="space-y-6">
          {/* Header: Rating & Target Price */}
          <div className="bg-gradient-to-r from-emerald-700 to-emerald-900 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-6">
                <div>
                  <div className="text-xs uppercase tracking-wider text-emerald-200 mb-1">{isShortlist ? 'Review Status' : 'Rating'}</div>
                  {isShortlist ? (() => { const rs = getReviewStatusStyle(c.reviewStatus); return (
                    <div className="text-2xl font-bold flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={reviewTokenToColor(rs.token)} />{REVIEW_STATUS_DETAIL_LABELS[c.reviewStatus] || 'Not Started'}</div>
                  ); })() : (
                    <div className="text-2xl font-bold flex items-center gap-2">{ratingIcon(c.rating)}{c.rating}</div>
                  )}
                </div>
                <div className="w-px h-12 bg-white/20" />
                {!isShortlist && <>
                <div>
                  <div className="text-xs uppercase tracking-wider text-emerald-200 mb-1">Target Price</div>
                  <div className="text-2xl font-bold">{formatCurrency(c.targetPrice, cur)}</div>
                </div>
                <div className="w-px h-12 bg-white/20" />
                </>}
                <div>
                  <div className="text-xs uppercase tracking-wider text-emerald-200 mb-1">Last Close</div>
                  <div className="text-2xl font-bold">{formatCurrency(c.lastClosingPrice, cur)}</div>
                </div>
                {!isShortlist && <>
                <div className="w-px h-12 bg-white/20" />
                <div>
                  <div className="text-xs uppercase tracking-wider text-emerald-200 mb-1">Upside/Downside</div>
                  <div className={`text-2xl font-bold ${upsideFloat > 0 ? 'text-green-300' : 'text-red-300'}`}>{upsideVal}%</div>
                </div>
                </>}
              </div>
            </div>
            {/* Research Team Multi-Select & Export */}
            <div className="flex items-center justify-between border-t border-white/20 pt-3">
              <div className="flex items-center gap-3">
                <div className="text-xs uppercase tracking-wider text-emerald-200 whitespace-nowrap">Research Team:</div>
                <div className="relative">
                  <button
                    onClick={() => setNoteTeamDropdownOpen(!noteTeamDropdownOpen)}
                    className="flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 rounded-lg px-3 py-1.5 text-sm min-w-[200px] text-left"
                  >
                    <Users className="w-4 h-4 text-emerald-200" />
                    <span className="flex-1 truncate">
                      {noteResearchTeam.length === 0 ? 'Select team members...' : noteResearchTeam.join(', ')}
                    </span>
                    <ChevronDown className="w-4 h-4 text-emerald-200" />
                  </button>
                  {noteTeamDropdownOpen && (
                    <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-xl z-50 w-64 py-1 text-gray-800">
                      {analysts.map(a => (
                        <label key={a.id} className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 cursor-pointer text-sm">
                          <input
                            type="checkbox"
                            checked={noteResearchTeam.includes(a.name)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setNoteResearchTeam([...noteResearchTeam, a.name]);
                              } else {
                                setNoteResearchTeam(noteResearchTeam.filter(n => n !== a.name));
                              }
                            }}
                            className="w-4 h-4 rounded border-gray-300 text-emerald-600"
                          />
                          <div>
                            <div className="font-medium">{a.name}</div>
                            <div className="text-xs text-gray-400">{a.position}</div>
                          </div>
                        </label>
                      ))}
                      <div className="border-t mt-1 pt-1 px-3 py-1.5">
                        <button onClick={() => setNoteTeamDropdownOpen(false)} className="text-xs text-emerald-600 hover:underline">Done</button>
                      </div>
                    </div>
                  )}
                </div>
                {noteResearchTeam.length > 0 && (
                  <div className="flex gap-1 flex-wrap">
                    {noteResearchTeam.map(name => (
                      <span key={name} className="inline-flex items-center gap-1 bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                        {name}
                        <button onClick={() => setNoteResearchTeam(noteResearchTeam.filter(n => n !== name))} className="hover:text-red-300">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={async () => {
                  setNoteGenerating(true);
                  try {
                    await generateInvestmentNotePDF({
                      company: c, noteDescription, noteGrowthDrivers, noteHighlights,
                      noteRisks, noteValuation, noteRecommendation, noteFinancials,
                      noteFinancialsTitle, noteResearchTeam, noteReportDate, noteFont, noteFontSize
                    });
                  } catch (err) { console.error('PDF generation error:', err); alert('Error generating PDF. Check console.'); }
                  setNoteGenerating(false);
                }}
                disabled={noteGenerating}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-5 py-2.5 rounded-lg border border-white/30 font-medium disabled:opacity-50"
              >
                {noteGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                {noteGenerating ? 'Generating...' : 'Export PDF'}
              </button>
            </div>
          </div>

          {/* Report Settings: Date, Font, Size */}
          <div className="bg-gray-50 rounded-lg p-4 border">
            <div className="flex items-center gap-6 flex-wrap">
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-gray-600 uppercase tracking-wide whitespace-nowrap">Report Date:</label>
                <input type="date" value={noteReportDate} onChange={e => setNoteReportDate(e.target.value)}
                  className="px-2 py-1 text-sm border rounded bg-white focus:ring-2 focus:ring-emerald-400" />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-gray-600 uppercase tracking-wide whitespace-nowrap">Font:</label>
                <select value={noteFont} onChange={e => setNoteFont(e.target.value)}
                  className="px-2 py-1 text-sm border rounded bg-white focus:ring-2 focus:ring-emerald-400">
                  <option value="Arial">Arial</option>
                  <option value="Calibri">Calibri</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Garamond">Garamond</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Helvetica">Helvetica</option>
                  <option value="Verdana">Verdana</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-gray-600 uppercase tracking-wide whitespace-nowrap">Size:</label>
                <select value={noteFontSize} onChange={e => setNoteFontSize(e.target.value)}
                  className="px-2 py-1 text-sm border rounded bg-white focus:ring-2 focus:ring-emerald-400">
                  <option value="9">9pt</option>
                  <option value="10">10pt</option>
                  <option value="11">11pt</option>
                  <option value="12">12pt</option>
                  <option value="13">13pt</option>
                  <option value="14">14pt</option>
                </select>
              </div>
            </div>
          </div>

          {/* Business Description */}
          <div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              Business Description
            </h3>
            <p className="text-xs text-gray-500 mb-2">Auto-populated from company profile. Edit as needed.</p>
            <RichTextEditor value={noteDescription} onChange={setNoteDescription} placeholder="Business description..." rows={5} />
          </div>

          {/* Key Growth Drivers */}
          <div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Key Growth Drivers
            </h3>
            <RichTextEditor value={noteGrowthDrivers} onChange={setNoteGrowthDrivers} placeholder="Enter key growth drivers..." rows={6} />
          </div>

          {/* Highlights */}
          <div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-yellow-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              Highlights
            </h3>
            <RichTextEditor value={noteHighlights} onChange={setNoteHighlights} placeholder="Enter key highlights..." rows={6} />
          </div>

          {/* Risks */}
          <div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              Risks
            </h3>
            <RichTextEditor value={noteRisks} onChange={setNoteRisks} placeholder="Enter key risks..." rows={6} />
          </div>

          {/* Valuation */}
          <div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Valuation
            </h3>
            <RichTextEditor value={noteValuation} onChange={setNoteValuation} placeholder="Enter valuation methodology and analysis..." rows={6} />
          </div>

          {/* Recommendation */}
          <div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <Edit2 className="w-5 h-5 text-blue-600" />
              Recommendation
            </h3>
            <RichTextEditor value={noteRecommendation} onChange={setNoteRecommendation} placeholder="Enter investment recommendation..." rows={6} />
          </div>

          {/* Financials / Charts (optional) */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>
              <input
                type="text"
                value={noteFinancialsTitle}
                onChange={e => setNoteFinancialsTitle(e.target.value)}
                className="text-lg font-bold bg-transparent border-b border-dashed border-gray-300 focus:border-emerald-400 focus:outline-none px-1 py-0.5"
                placeholder="Section title..."
              />
              <span className="text-xs font-normal text-gray-400">(Optional)</span>
            </div>
            <p className="text-xs text-gray-500 mb-2">Include tables, estimates, charts, images, or any supplementary financial data.</p>
            <RichTextEditor value={noteFinancials} onChange={setNoteFinancials} placeholder="Add financial tables, estimates, charts, or supplementary data..." rows={8} />
          </div>
        </div>
      )}

      {/* Rating History */}
      {(companyTab === 'rating-history') && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 print:block">
          <h3 className="font-bold text-lg mb-4 text-gray-900">Rating History</h3>
          {c.ratingHistory?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-2 text-xs uppercase text-gray-500">Date</th>
                    <th className="text-left px-4 py-2 text-xs uppercase text-gray-500">Rating</th>
                    <th className="text-right px-4 py-2 text-xs uppercase text-gray-500">Target Price</th>
                    <th className="text-left px-4 py-2 text-xs uppercase text-gray-500">Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {c.ratingHistory.slice().reverse().map((h, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-700">{h.date}</td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${ratingColor(h.rating)}`}>{ratingIcon(h.rating)}{h.rating}</span></td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900">{formatCurrency(h.targetPrice, cur)}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{h.rationale}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">No rating history available.</div>
          )}
        </div>
      )}

      {/* Print: show all sections */}
      <div className="hidden print:block">
        {companyTab !== 'overview' && (
          <div className="page-break-before">
            <PriceChart company={c} />
            <div className="mt-4 p-4 border rounded">
              <h3 className="font-bold">Business Description</h3>
              <p>{c.description}</p>
            </div>
          </div>
        )}
        {companyTab !== 'thesis' && c.thesis?.text && (
          <div className="page-break-before mt-6">
            <h3 className="font-bold text-lg mb-2">Investment Thesis</h3>
            <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.thesis.text) }} />
          </div>
        )}
        {companyTab !== 'commentary' && c.comments?.length > 0 && (
          <div className="page-break-before mt-6">
            <h3 className="font-bold text-lg mb-2">Commentary</h3>
            {c.comments.slice().reverse().map(cm => (
              <div key={cm.id} className="mb-3 p-3 border rounded">
                <div className="text-sm font-medium">[{cm.date}] {cm.type} — {cm.author}</div>
                <div className="prose max-w-none text-sm" dangerouslySetInnerHTML={{ __html: sanitizeHtml(cm.text) }} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
