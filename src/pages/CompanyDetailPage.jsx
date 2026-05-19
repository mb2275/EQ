import React, { useMemo, useState, useEffect } from 'react';
import { Edit2, Plus, Eye, Link, ExternalLink, X, Printer, Users, ChevronDown, Download, RefreshCw, Building2, TrendingUp } from 'lucide-react';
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

const ratingChipClass = r =>
  r === 'Positive' ? 'chip--positive' :
  r === 'Neutral'  ? 'chip--neutral'  :
  r === 'Negative' ? 'chip--negative' : 'chip--review';

const ratingChipLabel = r =>
  r === 'Positive' ? '▲ Positive' :
  r === 'Neutral'  ? '— Neutral'  :
  r === 'Negative' ? '▼ Negative' : 'Under Review';

export default function CompanyDetailPage() {
  const company = useAppStore(s => s.getSelectedCompany());
  const updateCompany = useAppStore(s => s.updateCompany);
  const user = useAppStore(s => s.user);
  const analysts = useAppStore(s => s.analysts);
  const { openModal, companyTab, setCompanyTab, filterCommentType, setFilterCommentType, showConfirm, setTab } = useUIStore();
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

  useEffect(() => {
    if (company) setNoteDescription(company.description || '');
  }, [company?.id]);

  if (!company) return (
    <div className="empty-state" style={{ padding: 'var(--space-9) var(--space-5)', fontSize: 'var(--fs-body)' }}>
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <svg style={{ width: 48, height: 48, color: 'var(--fg-3)', margin: '0 auto', display: 'block' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>
        </svg>
      </div>
      <div style={{ fontWeight: 700, color: 'var(--fg-1)', fontSize: 'var(--fs-small)', marginBottom: 'var(--space-2)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>
        Select a Company
      </div>
      <div>Go to Dashboard and click on a company to view details.</div>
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
    { id: 'rating-history', label: 'Rating History' },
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
    if (att.path) window.open(`file:///${att.path.replace(/\\/g, '/')}`, '_blank');
  };

  const handleThesisFileStored = (att) => {
    updateCompany(c.id, { thesisLinks: [...(c.thesisLinks || []), att] });
  };

  const handleThesisLinkSubmit = (link) => {
    const newLink = { id: 'link' + Date.now(), name: link.name, linkType: link.linkType, url: link.url || '', path: link.path || '' };
    updateCompany(c.id, { thesisLinks: [...(c.thesisLinks || []), newLink] });
    setShowThesisLinkPicker(false);
  };

  const panelHeadStyle = { fontSize: 'var(--fs-caption)', color: 'var(--fg-2)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-stamp)', fontWeight: 'var(--fw-bold)', margin: 0 };

  return (
    <div>
      {/* Print-only header */}
      <div className="hidden print:block" style={{ marginBottom: 'var(--space-5)', borderBottom: '2px solid var(--qaic-navy)', paddingBottom: 'var(--space-4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 'var(--fs-h2)', fontWeight: 700, color: 'var(--qaic-navy)' }}>{c.name} — {c.ticker}</div>
            <div style={{ fontSize: 'var(--fs-small)', marginTop: 4, color: 'var(--fg-2)' }}>Analyst: {c.analyst} | Sector: {c.sector}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 'var(--fs-small)', fontWeight: 700 }}>{c.rating}{!isShortlist ? ` | Target: ${formatCurrency(c.targetPrice, cur)}` : ''}</div>
            <div style={{ fontSize: 'var(--fs-small)', color: 'var(--fg-2)' }}>Last Close: {formatCurrency(c.lastClosingPrice, cur)} | {new Date().toLocaleDateString()}</div>
          </div>
        </div>
      </div>

      {/* ── Company Detail Header ── */}
      <div className="detail-header print:hidden">
        <div className="detail-header__top">
          <div className="detail-header__breadcrumb">
            <a onClick={() => setTab('dashboard')} style={{ cursor: 'pointer' }}>Coverage Universe</a>
            <span>/</span>
            {c.name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            {isShortlist ? (() => {
              const rs = getReviewStatusStyle(c.reviewStatus);
              return (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 'var(--fs-caption)', color: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.3)', padding: '3px 10px' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', ...reviewTokenToColor(rs.token) }} />
                  {REVIEW_STATUS_DETAIL_LABELS[c.reviewStatus] || 'Not Started'}
                </span>
              );
            })() : (
              <span className={`chip ${ratingChipClass(c.rating)}`} style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'var(--white)', background: 'rgba(255,255,255,0.1)' }}>
                {ratingChipLabel(c.rating)}
              </span>
            )}
            <button onClick={() => window.print()} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: 'rgba(255,255,255,0.7)', padding: 'var(--space-2)', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Print">
              <Printer style={{ width: 14, height: 14 }} />
            </button>
          </div>
        </div>

        <div className="detail-header__title-row">
          <div className="detail-header__title">
            <h1>{c.name}</h1>
            <span className="ticker-text">{c.ticker}</span>
          </div>
        </div>

        <div className="detail-header__meta">
          <span>{c.sector}</span>
          <span>{c.analyst}</span>
          <span>{cur}</span>
        </div>

        {!isShortlist && (
          <div className="detail-header__metrics">
            <div className="dh-metric">
              <div className="dh-metric__label">Last Close</div>
              <div className="dh-metric__value">{formatCurrency(c.lastClosingPrice, cur)}</div>
              {c.priceSource && <div className="dh-metric__sub">{c.priceSource}</div>}
            </div>
            <div className="dh-metric">
              <div className="dh-metric__label">Target Price</div>
              <div className="dh-metric__value">{formatCurrency(c.targetPrice, cur)}</div>
            </div>
            <div className={`dh-metric ${upsideFloat > 0 ? 'dh-metric--positive' : 'dh-metric--negative'}`}>
              <div className="dh-metric__label">Upside / Downside</div>
              <div className="dh-metric__value">{upsideVal}%</div>
            </div>
          </div>
        )}
      </div>

      {/* ── Tab Bar ── */}
      <div className="tab-bar print:hidden">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setCompanyTab(t.id)}
            aria-current={companyTab === t.id ? 'page' : undefined}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ══ OVERVIEW ══ */}
      {(companyTab === 'overview' || (typeof window !== 'undefined' && window.matchMedia('print').matches)) && (
        <div className={`${companyTab !== 'overview' ? 'hidden print:block' : ''}`} style={{ display: companyTab === 'overview' ? 'flex' : undefined, flexDirection: 'column', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
          <PriceChart company={c} />

          <div className="panel">
            <div className="panel__head"><h3 style={panelHeadStyle}>Business Description</h3></div>
            <div className="panel__body">
              <p style={{ color: 'var(--fg-1)', lineHeight: 'var(--lh-loose)', margin: 0 }}>{c.description}</p>
            </div>
          </div>

          {(c.revenueBySegment?.length > 0 || c.revenueByGeography?.length > 0) && (
            <div className="panel">
              <div className="panel__head">
                <h3 style={panelHeadStyle}>
                  Revenue Breakdown
                  {c.fiscalYear && <span style={{ marginLeft: 8, fontWeight: 400, color: 'var(--fg-3)', textTransform: 'none', letterSpacing: 0 }}>FY{c.fiscalYear}</span>}
                </h3>
              </div>
              <div className="panel__body">
                <div className="rev-breakdown">
                  {c.revenueBySegment?.length > 0 && (
                    <div className="rev-block">
                      <h4>By Segment</h4>
                      {c.revenueBySegment.map((seg, i) => (
                        <div key={i} className="rev-row">
                          <div className="rev-row__top">
                            <span className="rev-row__name">{seg.name}</span>
                            <span className="rev-row__val">{seg.value}%</span>
                          </div>
                          <div className="rev-row__bar"><div className="rev-row__bar-fill" style={{ width: `${seg.value}%` }} /></div>
                        </div>
                      ))}
                    </div>
                  )}
                  {c.revenueByGeography?.length > 0 && (
                    <div className="rev-block geo">
                      <h4>By Geography</h4>
                      {c.revenueByGeography.map((geo, i) => (
                        <div key={i} className="rev-row">
                          <div className="rev-row__top">
                            <span className="rev-row__name">{geo.name}</span>
                            <span className="rev-row__val">{geo.value}%</span>
                          </div>
                          <div className="rev-row__bar"><div className="rev-row__bar-fill" style={{ width: `${geo.value}%` }} /></div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="panel">
            <div className="panel__head"><h3 style={panelHeadStyle}>Investment Thesis</h3></div>
            <div className="panel__body">
              {c.thesis && c.thesis.text && c.thesis.text.replace(/<[^>]*>/g, '').trim() ? (
                <div className="thesis-panel">
                  <div className="thesis-panel__head">
                    <span style={{ fontSize: 'var(--fs-caption)', fontWeight: 700, color: 'var(--qaic-navy)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>
                      Investment Thesis
                    </span>
                    <span className="version">v{c.thesis.version} · {c.thesis.date ? format(parseISO(c.thesis.date), 'dd MMM yyyy') : 'N/A'} · {c.thesis.author}</span>
                  </div>
                  <div className="thesis-panel__body">
                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.thesis.text) }} />
                  </div>
                </div>
              ) : (
                <p style={{ color: 'var(--fg-3)', fontStyle: 'italic', margin: 0 }}>No thesis available.</p>
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel__head"><h3 style={panelHeadStyle}>Recent Commentary</h3></div>
            <div className="panel__body">
              {c.comments?.length > 0 ? (
                <div className="commentary-list">
                  {c.comments.slice(-3).reverse().map(cm => (
                    <div key={cm.id} className="commentary-item">
                      <div className="commentary-item__head">
                        <div className="commentary-item__meta">
                          <span className="chip chip--type">{cm.type}</span>
                          <span className="commentary-item__date">{cm.date}</span>
                          <span className="commentary-item__author">by {cm.author}</span>
                        </div>
                      </div>
                      <div className="commentary-item__body" dangerouslySetInnerHTML={{ __html: sanitizeHtml(cm.text) }} />
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--fg-3)', fontStyle: 'italic', margin: 0 }}>No commentary available.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══ THESIS ══ */}
      {companyTab === 'thesis' && (
        <div className="panel print:block" style={{ marginTop: 'var(--space-4)' }}>
          <div className="panel__head">
            <h3 style={panelHeadStyle}>Investment Thesis</h3>
            <button onClick={() => openModal('editThesis', c)} className="btn btn--sm print:hidden">
              <Edit2 style={{ width: 13, height: 13 }} />Edit Thesis
            </button>
          </div>
          <div className="panel__body">
            {c.thesis?.text ? (
              <>
                <div style={{ fontSize: 'var(--fs-caption)', color: 'var(--fg-2)', marginBottom: 'var(--space-4)', display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span>Version {c.thesis.version || 1}</span>
                  <span>·</span>
                  <span>{c.thesis.author}</span>
                  <span>·</span>
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>{c.thesis.date ? format(parseISO(c.thesis.date), 'dd MMM yyyy') : 'N/A'}</span>
                  <span>·</span>
                  <span className={`chip ${ratingChipClass(c.thesis.rating)}`} style={{ fontSize: 9 }}>{ratingChipLabel(c.thesis.rating)}</span>
                  {!isShortlist && <><span>·</span><span>Target: {formatCurrency(c.thesis.targetPrice || c.targetPrice, cur)}</span></>}
                </div>
                <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.thesis.text) }} />
              </>
            ) : (
              <div className="empty-state">No thesis yet. Click "Edit Thesis" to create one.</div>
            )}

            {/* Supporting Documents */}
            <div style={{ marginTop: 'var(--space-5)', borderTop: '1px solid var(--border-hairline)', paddingTop: 'var(--space-4)' }} className="print:hidden">
              <div style={{ fontSize: 'var(--fs-caption)', color: 'var(--fg-2)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-stamp)', fontWeight: 700, marginBottom: 'var(--space-3)' }}>
                Supporting Documents
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
                <FileAttachment userName={user?.name} onFileStored={handleThesisFileStored} />
                <button onClick={() => setShowThesisLinkPicker(!showThesisLinkPicker)} className="btn btn--ghost btn--sm">
                  <Link style={{ width: 13, height: 13 }} />Add Link
                </button>
              </div>
              {showThesisLinkPicker && (
                <div style={{ marginBottom: 'var(--space-4)' }}>
                  <LinkPicker onSubmit={handleThesisLinkSubmit} onCancel={() => setShowThesisLinkPicker(false)} />
                </div>
              )}
              {c.thesisLinks?.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                  {c.thesisLinks.map(link => (
                    <button key={link.id} onClick={() => handleOpenAttachment(link)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: 'var(--bg-tint)', border: '1px solid var(--border-hairline)', fontSize: 'var(--fs-caption)', color: 'var(--fg-1)', cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
                      {link.linkType === 'url' ? <ExternalLink style={{ width: 12, height: 12 }} /> : <Link style={{ width: 12, height: 12 }} />}
                      {link.name}
                    </button>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: 'var(--fs-caption)', color: 'var(--fg-3)', fontStyle: 'italic' }}>No supporting documents attached.</p>
              )}
            </div>

            {/* Previous Versions */}
            {c.thesisHistory?.length > 0 && (
              <div style={{ marginTop: 'var(--space-5)', borderTop: '1px solid var(--border-hairline)', paddingTop: 'var(--space-4)' }}>
                <div style={{ fontSize: 'var(--fs-caption)', color: 'var(--fg-2)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-stamp)', fontWeight: 700, marginBottom: 'var(--space-3)' }}>
                  Previous Versions
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  {c.thesisHistory.slice().reverse().map((v, i) => (
                    <details key={i} style={{ border: '1px solid var(--border-hairline)' }}>
                      <summary style={{ padding: 'var(--space-2) var(--space-4)', fontSize: 'var(--fs-caption)', cursor: 'pointer', color: 'var(--fg-2)', listStyle: 'none' }}>
                        Version {v.version} · {v.author} · {v.date ? format(parseISO(v.date), 'dd MMM yyyy') : 'N/A'} · {v.rating} · {formatCurrency(v.targetPrice, cur)}
                      </summary>
                      <div style={{ padding: 'var(--space-3) var(--space-4)', borderTop: '1px solid var(--border-hairline)', fontSize: 'var(--fs-small)' }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(v.text) }} />
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══ COMMENTARY ══ */}
      {companyTab === 'commentary' && (
        <div style={{ marginTop: 'var(--space-4)' }}>
          <div className="commentary-toolbar print:hidden">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <select value={filterCommentType} onChange={e => setFilterCommentType(e.target.value)} className="select">
                <option value="all">All Types</option>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <button onClick={() => openModal('addComment', c)} className="btn btn--sm">
              <Plus style={{ width: 13, height: 13 }} />Add Commentary
            </button>
          </div>

          {filteredComments.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 'var(--space-4)' }}>No commentary yet.</div>
          ) : (
            <div className="commentary-list" style={{ marginTop: 'var(--space-4)' }}>
              {filteredComments.map(comment => (
                <div key={comment.id} className="commentary-item">
                  <div className="commentary-item__head">
                    <div className="commentary-item__meta">
                      <span className="chip chip--type">{comment.type}</span>
                      <span className="commentary-item__date">{comment.date}</span>
                      <span className="commentary-item__author">by {comment.author}</span>
                      {comment.editedDate && <span className="commentary-item__author">(edited {comment.editedDate})</span>}
                    </div>
                    <div className="row-actions print:hidden">
                      <FileAttachment userName={user?.name} onFileStored={att => {
                        const updatedComments = (c.comments || []).map(cm => cm.id === comment.id ? { ...cm, links: [...(cm.links || []), att] } : cm);
                        updateCompany(c.id, { comments: updatedComments });
                      }} compact />
                      <button onClick={() => openModal('addCommentLink', { ...c, commentId: comment.id })} className="icon-btn icon-btn--warn" title="Add link">
                        <Link style={{ width: 14, height: 14 }} />
                      </button>
                      <button onClick={() => openModal('editComment', { ...comment, companyId: c.id })} className="icon-btn" title="Edit">
                        <Edit2 style={{ width: 14, height: 14 }} />
                      </button>
                      <button onClick={() => showConfirm('deleteComment', { commentId: comment.id, companyId: c.id }, 'Delete this commentary?')} className="icon-btn icon-btn--danger" title="Delete">
                        <X style={{ width: 14, height: 14 }} />
                      </button>
                    </div>
                  </div>
                  <div className="commentary-item__body" dangerouslySetInnerHTML={{ __html: sanitizeHtml(comment.text) }} />
                  {comment.links?.length > 0 && (
                    <div style={{ marginTop: 'var(--space-3)', borderTop: '1px solid var(--border-hairline)', paddingTop: 'var(--space-2)', display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                      {comment.links.map(link => (
                        <button key={link.id} onClick={() => handleOpenAttachment(link)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', background: 'var(--bg-tint)', border: '1px solid var(--border-hairline)', fontSize: 'var(--fs-caption)', color: 'var(--fg-1)', cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
                          {link.linkType === 'url' ? <ExternalLink style={{ width: 11, height: 11 }} /> : <Link style={{ width: 11, height: 11 }} />}
                          {link.name}
                          {link.size && <span style={{ color: 'var(--fg-3)', marginLeft: 4 }}>({(link.size / 1024).toFixed(1)}KB)</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══ INVESTMENT NOTE ══ */}
      {companyTab === 'investmentNote' && (
        <div style={{ marginTop: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          {/* Navy header — mimics detail-header aesthetic */}
          <div className="detail-header">
            <div className="detail-header__title-row">
              <div className="detail-header__title">
                <h1 style={{ fontSize: 24 }}>{isShortlist ? 'Research Note' : 'Investment Note'}</h1>
                <span className="ticker-text">{c.ticker}</span>
              </div>
            </div>

            {!isShortlist ? (
              <div className="detail-header__metrics">
                <div className="dh-metric">
                  <div className="dh-metric__label">{isShortlist ? 'Review Status' : 'Rating'}</div>
                  {isShortlist ? (() => {
                    const rs = getReviewStatusStyle(c.reviewStatus);
                    return <div className="dh-metric__value" style={{ fontSize: 18 }}>{REVIEW_STATUS_DETAIL_LABELS[c.reviewStatus] || 'Not Started'}</div>;
                  })() : (
                    <div className="dh-metric__value" style={{ fontSize: 18 }}>{ratingChipLabel(c.rating)}</div>
                  )}
                </div>
                <div className="dh-metric">
                  <div className="dh-metric__label">Target Price</div>
                  <div className="dh-metric__value" style={{ fontSize: 18 }}>{formatCurrency(c.targetPrice, cur)}</div>
                </div>
                <div className="dh-metric">
                  <div className="dh-metric__label">Last Close</div>
                  <div className="dh-metric__value" style={{ fontSize: 18 }}>{formatCurrency(c.lastClosingPrice, cur)}</div>
                </div>
                <div className={`dh-metric ${upsideFloat > 0 ? 'dh-metric--positive' : 'dh-metric--negative'}`}>
                  <div className="dh-metric__label">Upside / Downside</div>
                  <div className="dh-metric__value" style={{ fontSize: 18 }}>{upsideVal}%</div>
                </div>
              </div>
            ) : (
              <div className="detail-header__meta">
                {(() => { const rs = getReviewStatusStyle(c.reviewStatus); return (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', ...reviewTokenToColor(rs.token) }} />
                    {REVIEW_STATUS_DETAIL_LABELS[c.reviewStatus] || 'Not Started'}
                  </span>
                ); })()}
                <span>{formatCurrency(c.lastClosingPrice, cur)} Last Close</span>
              </div>
            )}

            {/* Research Team + Export PDF */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 'var(--space-4)', marginTop: 'var(--space-4)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 'var(--fs-meta)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-stamp)', color: 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap' }}>
                  Research Team:
                </span>
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setNoteTeamDropdownOpen(!noteTeamDropdownOpen)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.25)', color: 'var(--white)', padding: '6px 12px', fontSize: 'var(--fs-caption)', cursor: 'pointer', fontFamily: 'var(--font-sans)', minWidth: 200 }}
                  >
                    <Users style={{ width: 13, height: 13, color: 'rgba(255,255,255,0.6)' }} />
                    <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {noteResearchTeam.length === 0 ? 'Select team members…' : noteResearchTeam.join(', ')}
                    </span>
                    <ChevronDown style={{ width: 12, height: 12, color: 'rgba(255,255,255,0.6)' }} />
                  </button>
                  {noteTeamDropdownOpen && (
                    <div style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, background: 'var(--white)', border: '1px solid var(--border-hairline)', borderTop: '3px solid var(--qaic-navy)', zIndex: 50, width: 260, boxShadow: 'var(--shadow-2)' }}>
                      {analysts.map(a => (
                        <label key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-2) var(--space-4)', cursor: 'pointer', fontSize: 'var(--fs-small)', color: 'var(--fg-1)' }}>
                          <input type="checkbox" checked={noteResearchTeam.includes(a.name)}
                            onChange={(e) => {
                              if (e.target.checked) setNoteResearchTeam([...noteResearchTeam, a.name]);
                              else setNoteResearchTeam(noteResearchTeam.filter(n => n !== a.name));
                            }} />
                          <div>
                            <div style={{ fontWeight: 700 }}>{a.name}</div>
                            <div style={{ fontSize: 'var(--fs-caption)', color: 'var(--fg-3)' }}>{a.position}</div>
                          </div>
                        </label>
                      ))}
                      <div style={{ borderTop: '1px solid var(--border-hairline)', padding: 'var(--space-2) var(--space-4)' }}>
                        <button onClick={() => setNoteTeamDropdownOpen(false)} style={{ fontSize: 'var(--fs-caption)', color: 'var(--qaic-gold)', background: 'transparent', border: 0, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>Done</button>
                      </div>
                    </div>
                  )}
                </div>
                {noteResearchTeam.length > 0 && (
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {noteResearchTeam.map(name => (
                      <span key={name} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(255,255,255,0.15)', color: 'var(--white)', fontSize: 'var(--fs-caption)', padding: '2px 8px', border: '1px solid rgba(255,255,255,0.2)' }}>
                        {name}
                        <button onClick={() => setNoteResearchTeam(noteResearchTeam.filter(n => n !== name))} style={{ background: 'transparent', border: 0, color: 'rgba(255,255,255,0.6)', cursor: 'pointer', padding: 0, lineHeight: 1 }}>
                          <X style={{ width: 11, height: 11 }} />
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
                    await generateInvestmentNotePDF({ company: c, noteDescription, noteGrowthDrivers, noteHighlights, noteRisks, noteValuation, noteRecommendation, noteFinancials, noteFinancialsTitle, noteResearchTeam, noteReportDate, noteFont, noteFontSize });
                  } catch (err) { console.error('PDF generation error:', err); alert('Error generating PDF. Check console.'); }
                  setNoteGenerating(false);
                }}
                disabled={noteGenerating}
                className="btn btn--ghost"
                style={{ color: 'var(--white)', borderColor: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.1)' }}
              >
                {noteGenerating ? <RefreshCw style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> : <Download style={{ width: 14, height: 14 }} />}
                {noteGenerating ? 'Generating…' : 'Export PDF'}
              </button>
            </div>
          </div>

          {/* Report Settings */}
          <div className="panel">
            <div className="panel__head"><h3 style={panelHeadStyle}>Report Settings</h3></div>
            <div className="panel__body" style={{ display: 'flex', gap: 'var(--space-5)', flexWrap: 'wrap' }}>
              <div className="field">
                <label>Report Date</label>
                <input type="date" value={noteReportDate} onChange={e => setNoteReportDate(e.target.value)} className="input" />
              </div>
              <div className="field">
                <label>Font</label>
                <select value={noteFont} onChange={e => setNoteFont(e.target.value)} className="select">
                  {['Arial', 'Calibri', 'Times New Roman', 'Garamond', 'Georgia', 'Helvetica', 'Verdana'].map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Size</label>
                <select value={noteFontSize} onChange={e => setNoteFontSize(e.target.value)} className="select">
                  {['9', '10', '11', '12', '13', '14'].map(s => <option key={s} value={s}>{s}pt</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Note sections */}
          {[
            { title: 'Business Description', sub: 'Auto-populated from company profile. Edit as needed.', value: noteDescription, onChange: setNoteDescription, placeholder: 'Business description…' },
            { title: 'Key Growth Drivers', sub: null, value: noteGrowthDrivers, onChange: setNoteGrowthDrivers, placeholder: 'Enter key growth drivers…' },
            { title: 'Highlights', sub: null, value: noteHighlights, onChange: setNoteHighlights, placeholder: 'Enter key highlights…' },
            { title: 'Risks', sub: null, value: noteRisks, onChange: setNoteRisks, placeholder: 'Enter key risks…' },
            { title: 'Valuation', sub: null, value: noteValuation, onChange: setNoteValuation, placeholder: 'Enter valuation methodology and analysis…' },
            { title: 'Recommendation', sub: null, value: noteRecommendation, onChange: setNoteRecommendation, placeholder: 'Enter investment recommendation…' },
          ].map(({ title, sub, value, onChange, placeholder }) => (
            <div key={title} className="panel">
              <div className="panel__head">
                <h3 style={panelHeadStyle}>{title}</h3>
                {sub && <span style={{ fontSize: 'var(--fs-caption)', color: 'var(--fg-3)' }}>{sub}</span>}
              </div>
              <div className="panel__body"><RichTextEditor value={value} onChange={onChange} placeholder={placeholder} rows={6} /></div>
            </div>
          ))}

          {/* Financials */}
          <div className="panel">
            <div className="panel__head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <input
                  type="text"
                  value={noteFinancialsTitle}
                  onChange={e => setNoteFinancialsTitle(e.target.value)}
                  style={{ ...panelHeadStyle, background: 'transparent', border: 0, borderBottom: '1px dashed var(--border-hairline)', outline: 'none', padding: '0 2px', fontFamily: 'var(--font-sans)', width: 'auto', minWidth: 160 }}
                  placeholder="Section title…"
                />
                <span style={{ fontSize: 'var(--fs-meta)', color: 'var(--fg-3)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(Optional)</span>
              </div>
            </div>
            <div className="panel__body">
              <p style={{ fontSize: 'var(--fs-caption)', color: 'var(--fg-3)', marginBottom: 'var(--space-3)' }}>
                Include tables, estimates, charts, images, or supplementary financial data.
              </p>
              <RichTextEditor value={noteFinancials} onChange={setNoteFinancials} placeholder="Add financial tables, estimates, charts, or supplementary data…" rows={8} />
            </div>
          </div>
        </div>
      )}

      {/* ══ RATING HISTORY ══ */}
      {companyTab === 'rating-history' && (
        <div style={{ marginTop: 'var(--space-4)' }}>
          <div className="panel print:block">
            <div className="panel__head"><h3 style={panelHeadStyle}>Rating History</h3></div>
            <div style={{ overflowX: 'auto' }}>
              {c.ratingHistory?.length > 0 ? (
                <table className="coverage-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Rating</th>
                      <th className="num">Target Price</th>
                      <th>Rationale</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.ratingHistory.slice().reverse().map((h, i) => (
                      <tr key={i}>
                        <td className="rating-history__date">{h.date}</td>
                        <td><span className={`chip ${ratingChipClass(h.rating)}`}>{ratingChipLabel(h.rating)}</span></td>
                        <td className="num strong">{formatCurrency(h.targetPrice, cur)}</td>
                        <td style={{ color: 'var(--fg-2)' }}>{h.rationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">No rating history available.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Print: show all sections */}
      <div className="hidden print:block">
        {companyTab !== 'overview' && (
          <div className="page-break-before">
            <PriceChart company={c} />
            <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-4)', border: '1px solid var(--border-hairline)' }}>
              <div style={{ fontWeight: 700, marginBottom: 'var(--space-2)' }}>Business Description</div>
              <p>{c.description}</p>
            </div>
          </div>
        )}
        {companyTab !== 'thesis' && c.thesis?.text && (
          <div className="page-break-before" style={{ marginTop: 'var(--space-5)' }}>
            <div style={{ fontWeight: 700, fontSize: 'var(--fs-h3)', marginBottom: 'var(--space-3)' }}>Investment Thesis</div>
            <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.thesis.text) }} />
          </div>
        )}
        {companyTab !== 'commentary' && c.comments?.length > 0 && (
          <div className="page-break-before" style={{ marginTop: 'var(--space-5)' }}>
            <div style={{ fontWeight: 700, fontSize: 'var(--fs-h3)', marginBottom: 'var(--space-3)' }}>Commentary</div>
            {c.comments.slice().reverse().map(cm => (
              <div key={cm.id} style={{ marginBottom: 'var(--space-3)', padding: 'var(--space-3)', border: '1px solid var(--border-hairline)' }}>
                <div style={{ fontSize: 'var(--fs-caption)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>[{cm.date}] {cm.type} — {cm.author}</div>
                <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(cm.text) }} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
