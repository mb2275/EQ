import React, { useState } from 'react';
import { X, Search, Link } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore.js';
import { useUIStore } from '../../store/useUIStore.js';
import { RichTextEditor } from '../shared/RichTextEditor.jsx';
import { FileAttachment } from '../shared/FileAttachment.jsx';
import { LinkPicker } from '../shared/LinkPicker.jsx';
import { fetchCompanyByIsin } from '../../lib/isin.js';
import { fetchStockPrice } from '../../lib/prices.js';
import { formatCurrency, SUPPORTED_CURRENCIES } from '../../lib/format.js';
import { SECTORS, RATINGS, TYPES, COVERAGE_CATEGORIES, REVIEW_STATUSES, REVIEW_STATUS_DETAIL_LABELS, COVERAGE_CATEGORY_LABELS } from '../../constants/index.js';

// ModalWrapper defined OUTSIDE AppModals to maintain a stable React component identity.
// If defined inside, every re-render creates a new function → React unmounts/remounts
// the entire modal tree → TipTap editor is destroyed → typing fails.
const ModalWrapper = ({ title, children, wide, onClose }) => (
  <div className="modal-scrim">
    <div
      className="modal"
      style={{ width: '100%', maxWidth: wide ? 768 : 512, maxHeight: '90vh', overflowY: 'auto' }}
      onClick={e => e.stopPropagation()}
    >
      <div className="modal__head" style={{ position: 'sticky', top: 0, zIndex: 10 }}>
        <span>{title}</span>
        <button onClick={onClose} className="icon-btn" style={{ marginLeft: 'auto', color: 'var(--white)', opacity: 0.8 }}>
          <X style={{ width: 18, height: 18 }} />
        </button>
      </div>
      <div className="modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {children}
      </div>
    </div>
  </div>
);

const Field = ({ label, children }) => (
  <div className="field">
    <label>{label}</label>
    {children}
  </div>
);

const FieldGrid = ({ cols = 2, children }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 'var(--space-3)' }}>
    {children}
  </div>
);

const ModalFooter = ({ children }) => (
  <div className="modal__foot">{children}</div>
);

const ErrorMsg = ({ msg }) => msg ? (
  <div style={{ fontSize: 'var(--fs-small)', color: 'var(--qaic-maroon)', fontWeight: 'var(--fw-bold)', fontFamily: 'var(--font-sans)' }}>
    {msg}
  </div>
) : null;

const workflowBlockStyle = {
  padding: 'var(--space-3)',
  background: 'var(--bg-tint)',
  border: '1px solid var(--border-hairline)',
};

export default function AppModals() {
  const store = useAppStore();
  const ui = useUIStore();
  const { modal, modalData, closeModal, addToast } = ui;
  const { user, analysts, companies, apiCredentials } = store;

  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [showLinkPicker, setShowLinkPicker] = useState(false);

  React.useEffect(() => {
    if (!modal) return;
    setError(''); setLoading(false); setAttachments([]); setShowLinkPicker(false);
    if (modal === 'add') {
      setForm({ ticker: '', name: '', sector: SECTORS[0], description: '', analyst: user?.name || '', rating: '', targetPrice: '', lastClosingPrice: '', isin: '', revSeg: [], revGeo: [], currency: 'USD', coverageCategory: 'portfolio', reviewStatus: null });
    } else if (modal === 'edit' && modalData) {
      setForm({ ticker: modalData.ticker, name: modalData.name, sector: modalData.sector, description: modalData.description, analyst: modalData.analyst, rating: modalData.rating, targetPrice: String(modalData.targetPrice), lastClosingPrice: String(modalData.lastClosingPrice), rationale: '', currency: modalData.currency || 'USD', coverageCategory: modalData.coverageCategory || 'portfolio', reviewStatus: modalData.reviewStatus });
    } else if (modal === 'addComment' && modalData) {
      setForm({ type: TYPES[0], text: '', date: new Date().toISOString().split('T')[0] });
    } else if (modal === 'editComment' && modalData) {
      setForm({ type: modalData.type, text: modalData.text });
      setAttachments(modalData.links || []);
    } else if (modal === 'editThesis' && modalData) {
      setForm({ text: modalData.thesis?.text || '', rating: modalData.thesis?.rating || modalData.rating, targetPrice: String(modalData.thesis?.targetPrice || modalData.targetPrice) });
    } else if (modal === 'addAnalyst') {
      setForm({ name: '', position: '', email: '', phone: '', password: '', role: 'analyst' });
    } else if (modal === 'editAnalyst' && modalData) {
      setForm({ name: modalData.name, position: modalData.position, email: modalData.email, phone: modalData.phone, password: modalData.password, role: modalData.role || 'analyst' });
    } else if (modal === 'addThesisLink' || modal === 'addCommentLink') {
      setForm({ linkType: 'url', linkName: '', linkUrl: '', linkPath: '' });
    }
  }, [modal, modalData]);

  const f = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleIsinLookup = async () => {
    if (!form.isin?.trim()) return;
    setLoading(true); setError('');
    const result = await fetchCompanyByIsin(form.isin, { bloombergConfig: apiCredentials.bloomberg, factsetConfig: apiCredentials.factset });
    setLoading(false);
    if (result.error) { setError(result.error); return; }
    setForm(p => ({ ...p, ticker: result.ticker || p.ticker, name: result.name || p.name, description: result.description || p.description, sector: result.sector || p.sector, lastClosingPrice: result.lastClosingPrice ? String(result.lastClosingPrice) : p.lastClosingPrice, revSeg: result.revenueBySegment || [], revGeo: result.revenueByGeography || [], currency: result.currency || p.currency }));
  };

  const handleAddCompany = async () => {
    if (!form.ticker || !form.name || !form.description) { setError('Fill required fields.'); return; }
    setLoading(true);
    let price = parseFloat(form.lastClosingPrice) || 0;
    if (!price) {
      const priceResult = await fetchStockPrice(form.ticker, { bloombergConfig: apiCredentials.bloomberg, factsetConfig: apiCredentials.factset, alphaVantageConfig: apiCredentials.alphaVantage });
      if (priceResult?.price) price = priceResult.price;
    }
    const now = new Date().toISOString();
    const isShortlist = form.coverageCategory === 'shortlist';
    const rating = isShortlist ? 'Under Review' : (form.rating || 'Under Review');
    const targetPrice = isShortlist ? 0 : (parseFloat(form.targetPrice) || 0);
    store.addCompany({
      id: String(Date.now()), isin: form.isin || null, ticker: form.ticker, name: form.name, sector: form.sector, description: form.description,
      analyst: form.analyst || user?.name, rating, targetPrice,
      lastClosingPrice: price, priceSource: '', fiscalYear: new Date().getFullYear() - 1,
      revenueBySegment: form.revSeg?.length ? form.revSeg : null, revenueByGeography: form.revGeo?.length ? form.revGeo : null,
      thesis: null, thesisHistory: [], thesisLinks: [], comments: [],
      ratingHistory: targetPrice > 0 ? [{ date: now.split('T')[0], rating, targetPrice, rationale: 'Initial coverage' }] : [],
      currency: form.currency || 'USD',
      priceHistory: price > 0 ? [{ date: now.split('T')[0], price }] : [],
      lastPriceUpdate: now, lastReviewedDate: now, discontinued: false, discontinuedDate: null,
      coverageCategory: form.coverageCategory || 'portfolio',
      reviewStatus: isShortlist ? (form.reviewStatus || 'not_started') : null
    });
    setLoading(false); closeModal();
  };

  const handleEditCompany = () => {
    const isEditShortlist = form.coverageCategory === 'shortlist';
    const editTargetPrice = isEditShortlist ? 0 : parseFloat(form.targetPrice);
    const updates = { ticker: form.ticker, name: form.name, sector: form.sector, description: form.description, analyst: form.analyst, rating: form.rating, targetPrice: editTargetPrice, lastClosingPrice: parseFloat(form.lastClosingPrice), currency: form.currency || modalData.currency || 'USD', coverageCategory: form.coverageCategory || 'portfolio', reviewStatus: form.coverageCategory === 'shortlist' ? (form.reviewStatus || 'not_started') : null };
    if (form.rating !== modalData.rating || parseFloat(form.targetPrice) !== modalData.targetPrice) {
      const history = [...(modalData.ratingHistory || []), { date: new Date().toISOString().split('T')[0], rating: form.rating, targetPrice: parseFloat(form.targetPrice), rationale: form.rationale || '' }];
      updates.ratingHistory = history;
    }
    store.updateCompany(modalData.id, updates);
    closeModal();
  };

  const handleAddComment = () => {
    if (!form.text?.trim() || !modalData) return;
    const comment = { id: 'c' + Date.now(), type: form.type, date: form.date || new Date().toISOString().split('T')[0], author: user?.name || '', text: form.text, links: attachments };
    store.updateCompany(modalData.id, { comments: [...(modalData.comments || []), comment] });
    closeModal();
  };

  const handleEditComment = () => {
    if (!modalData) return;
    const companyId = modalData.companyId;
    const company = companies.find(c => c.id === companyId);
    if (!company) return;
    const comments = (company.comments || []).map(c => c.id === modalData.id ? { ...c, type: form.type, text: form.text, links: attachments, editedDate: new Date().toISOString().split('T')[0], editedBy: user?.name } : c);
    store.updateCompany(companyId, { comments });
    closeModal();
  };

  const handleEditThesis = () => {
    if (!modalData) return;
    const now = new Date().toISOString();
    const oldThesis = modalData.thesis;
    const history = oldThesis?.text ? [...(modalData.thesisHistory || []), { ...oldThesis }] : (modalData.thesisHistory || []);
    const thesis = { text: form.text, version: (oldThesis?.version || 0) + 1, date: now, author: user?.name || '', rating: form.rating, targetPrice: parseFloat(form.targetPrice) };
    const updates = { thesis, thesisHistory: history, rating: form.rating, targetPrice: parseFloat(form.targetPrice), lastReviewedDate: now };
    if (form.rating !== modalData.rating || parseFloat(form.targetPrice) !== modalData.targetPrice) {
      updates.ratingHistory = [...(modalData.ratingHistory || []), { date: now.split('T')[0], rating: form.rating, targetPrice: parseFloat(form.targetPrice), rationale: 'Thesis update' }];
    }
    store.updateCompany(modalData.id, updates);
    closeModal();
  };

  const handleAddAnalyst = () => {
    if (!form.name || !form.email || !form.password || !form.position) { setError('Fill all required fields.'); return; }
    store.addAnalyst({ id: String(Date.now()), name: form.name, position: form.position, email: form.email, phone: form.phone || '', password: form.password, role: form.role || 'analyst' });
    closeModal();
  };

  const handleEditAnalyst = () => {
    if (!modalData) return;
    store.updateAnalyst(modalData.id, { name: form.name, position: form.position, email: form.email, phone: form.phone, password: form.password, role: form.role });
    closeModal();
  };

  const handleSubmitLink = () => {
    if (!form.linkName) return;
    const link = { id: 'link' + Date.now(), name: form.linkName, linkType: form.linkType, url: form.linkType === 'local' ? '' : form.linkUrl, path: form.linkType === 'local' ? form.linkPath || form.linkUrl : '' };
    if (modal === 'addThesisLink' && modalData) {
      store.updateCompany(modalData.id, { thesisLinks: [...(modalData.thesisLinks || []), link] });
    } else if (modal === 'addCommentLink' && modalData) {
      const company = companies.find(c => c.id === modalData.id);
      if (company) {
        const comments = (company.comments || []).map(c => c.id === modalData.commentId ? { ...c, links: [...(c.links || []), link] } : c);
        store.updateCompany(modalData.id, { comments });
      }
    }
    closeModal();
  };

  if (!modal) return null;

  // ── Add Company ──────────────────────────────────────────────────────────
  if (modal === 'add') return (
    <ModalWrapper title="Add Company" wide onClose={closeModal}>

      {/* ISIN Lookup */}
      <div style={{ padding: 'var(--space-4)', background: 'var(--bg-tint)', border: '1px solid var(--border-hairline)', borderLeft: '3px solid var(--qaic-navy)' }}>
        <div style={{ fontSize: 'var(--fs-small)', fontWeight: 'var(--fw-bold)', color: 'var(--fg-2)', marginBottom: 'var(--space-2)', fontFamily: 'var(--font-sans)' }}>ISIN Lookup</div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <input value={form.isin || ''} onChange={e => f('isin', e.target.value.toUpperCase())}
            className="input" style={{ flex: 1, fontFamily: 'var(--font-mono)' }} placeholder="e.g. US0378331005" maxLength={12} />
          <button onClick={handleIsinLookup} disabled={loading || !form.isin?.trim()} className="btn btn--sm"
            style={{ opacity: (loading || !form.isin?.trim()) ? 0.5 : 1 }}>
            {loading ? 'Looking up…' : <><Search style={{ width: 13, height: 13 }} />Lookup</>}
          </button>
        </div>
        <ErrorMsg msg={error} />
      </div>

      <FieldGrid cols={2}>
        <Field label="Ticker *">
          <input value={form.ticker || ''} onChange={e => f('ticker', e.target.value.toUpperCase())} className="input" style={{ fontFamily: 'var(--font-mono)' }} />
        </Field>
        <Field label="Company Name *">
          <input value={form.name || ''} onChange={e => f('name', e.target.value)} className="input" />
        </Field>
      </FieldGrid>

      <FieldGrid cols={2}>
        <Field label="Sector">
          <select value={form.sector} onChange={e => f('sector', e.target.value)} className="select">
            {SECTORS.map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Currency">
          <select value={form.currency || 'USD'} onChange={e => f('currency', e.target.value)} className="select">
            {SUPPORTED_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
      </FieldGrid>

      <Field label="Description *">
        <textarea value={form.description || ''} onChange={e => f('description', e.target.value)} rows={3} className="input" style={{ height: 'auto', resize: 'vertical' }} />
      </Field>

      <FieldGrid cols={2}>
        <Field label="Analyst">
          <select value={form.analyst} onChange={e => f('analyst', e.target.value)} className="select">
            {analysts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
          </select>
        </Field>
        <Field label="Coverage Category">
          <select value={form.coverageCategory || 'portfolio'} onChange={e => { f('coverageCategory', e.target.value); if (e.target.value === 'portfolio') { f('reviewStatus', null); } else { if (!form.reviewStatus) f('reviewStatus', 'not_started'); }}} className="select">
            {COVERAGE_CATEGORIES.map(c => <option key={c} value={c}>{COVERAGE_CATEGORY_LABELS[c]}</option>)}
          </select>
        </Field>
      </FieldGrid>

      {form.coverageCategory === 'shortlist' && (
        <div style={workflowBlockStyle}>
          <Field label="Review Status">
            <select value={form.reviewStatus || 'not_started'} onChange={e => f('reviewStatus', e.target.value)} className="select">
              {REVIEW_STATUSES.map(s => <option key={s} value={s}>{REVIEW_STATUS_DETAIL_LABELS[s]}</option>)}
            </select>
          </Field>
        </div>
      )}

      {(form.coverageCategory || 'portfolio') === 'portfolio' && (
        <>
          <FieldGrid cols={2}>
            <Field label="Rating">
              <select value={form.rating || ''} onChange={e => f('rating', e.target.value)} className="select">
                <option value="">Select Rating</option>
                {RATINGS.map(r => <option key={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Target Price">
              <input type="number" step="0.01" value={form.targetPrice || ''} onChange={e => f('targetPrice', e.target.value)} className="input" style={{ fontFamily: 'var(--font-mono)' }} />
            </Field>
          </FieldGrid>
          <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-tint)', border: '1px solid var(--border-hairline)', fontSize: 'var(--fs-small)', color: 'var(--fg-2)', fontFamily: 'var(--font-sans)' }}>
            {form.lastClosingPrice ? `Last Close: ${formatCurrency(parseFloat(form.lastClosingPrice), form.currency || 'USD')}` : 'Price will be fetched on save'}
          </div>
        </>
      )}

      <ModalFooter>
        <button onClick={closeModal} className="btn btn--ghost btn--sm">Cancel</button>
        <button data-save-btn onClick={handleAddCompany} disabled={loading} className="btn btn--sm"
          style={{ opacity: loading ? 0.6 : 1 }}>
          {loading ? 'Fetching Price…' : 'Add Company'}
        </button>
      </ModalFooter>
    </ModalWrapper>
  );

  // ── Edit Company ─────────────────────────────────────────────────────────
  if (modal === 'edit' && modalData) return (
    <ModalWrapper title={`Edit ${modalData.ticker}`} onClose={closeModal}>
      <FieldGrid cols={2}>
        <Field label="Ticker">
          <input value={form.ticker || ''} onChange={e => f('ticker', e.target.value.toUpperCase())} className="input" style={{ fontFamily: 'var(--font-mono)' }} />
        </Field>
        <Field label="Company Name">
          <input value={form.name || ''} onChange={e => f('name', e.target.value)} className="input" />
        </Field>
      </FieldGrid>

      <Field label="Sector">
        <select value={form.sector} onChange={e => f('sector', e.target.value)} className="select">
          {SECTORS.map(s => <option key={s}>{s}</option>)}
        </select>
      </Field>

      <Field label="Description">
        <textarea value={form.description || ''} onChange={e => f('description', e.target.value)} rows={3} className="input" style={{ height: 'auto', resize: 'vertical' }} />
      </Field>

      <FieldGrid cols={2}>
        <Field label="Analyst">
          <select value={form.analyst} onChange={e => f('analyst', e.target.value)} className="select">
            {analysts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
          </select>
        </Field>
        {(form.coverageCategory || 'portfolio') !== 'shortlist' && (
          <Field label="Rating">
            <select value={form.rating} onChange={e => f('rating', e.target.value)} className="select">
              {RATINGS.map(r => <option key={r}>{r}</option>)}
            </select>
          </Field>
        )}
      </FieldGrid>

      <Field label="Currency">
        <select value={form.currency || 'USD'} onChange={e => f('currency', e.target.value)} className="select">
          {SUPPORTED_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>

      <FieldGrid cols={2}>
        {(form.coverageCategory || 'portfolio') !== 'shortlist' && (
          <Field label="Target Price">
            <input type="number" step="0.01" value={form.targetPrice || ''} onChange={e => f('targetPrice', e.target.value)} className="input" style={{ fontFamily: 'var(--font-mono)' }} />
          </Field>
        )}
        <Field label="Current Price">
          <input type="number" step="0.01" value={form.lastClosingPrice || ''} onChange={e => f('lastClosingPrice', e.target.value)} className="input" style={{ fontFamily: 'var(--font-mono)' }} />
        </Field>
      </FieldGrid>

      {(form.coverageCategory || 'portfolio') !== 'shortlist' && (
        <Field label="Rationale">
          <input value={form.rationale || ''} onChange={e => f('rationale', e.target.value)} className="input" placeholder="Optional reason for change" />
        </Field>
      )}

      {/* Coverage Workflow */}
      <div style={workflowBlockStyle}>
        <FieldGrid cols={2}>
          <Field label="Coverage Category">
            <select value={form.coverageCategory || 'portfolio'} onChange={e => { f('coverageCategory', e.target.value); if (e.target.value === 'portfolio') { f('reviewStatus', null); } else { if (!form.reviewStatus) f('reviewStatus', 'not_started'); f('rating', 'Under Review'); f('targetPrice', '0'); }}} className="select">
              {COVERAGE_CATEGORIES.map(c => <option key={c} value={c}>{COVERAGE_CATEGORY_LABELS[c]}</option>)}
            </select>
          </Field>
          {form.coverageCategory === 'shortlist' && (
            <Field label="Review Status">
              <select value={form.reviewStatus || 'not_started'} onChange={e => f('reviewStatus', e.target.value)} className="select">
                {REVIEW_STATUSES.map(s => <option key={s} value={s}>{REVIEW_STATUS_DETAIL_LABELS[s]}</option>)}
              </select>
            </Field>
          )}
        </FieldGrid>
      </div>

      <ModalFooter>
        <button onClick={closeModal} className="btn btn--ghost btn--sm">Cancel</button>
        <button data-save-btn onClick={handleEditCompany} className="btn btn--sm">Save</button>
      </ModalFooter>
    </ModalWrapper>
  );

  // ── Add / Edit Commentary ─────────────────────────────────────────────────
  if ((modal === 'addComment' || modal === 'editComment') && modalData) return (
    <ModalWrapper title={modal === 'addComment' ? 'Add Commentary' : 'Edit Commentary'} wide onClose={closeModal}>
      <FieldGrid cols={2}>
        <Field label="Type">
          <select value={form.type} onChange={e => f('type', e.target.value)} className="select">
            {TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </Field>
        {modal === 'addComment' && (
          <Field label="Date">
            <input type="date" value={form.date || ''} onChange={e => f('date', e.target.value)} className="input" />
          </Field>
        )}
      </FieldGrid>

      <Field label="Commentary">
        <RichTextEditor value={form.text || ''} onChange={v => f('text', v)} placeholder="Enter your commentary…" rows={8} />
      </Field>

      <div>
        <div style={{ fontSize: 'var(--fs-small)', fontWeight: 'var(--fw-bold)', color: 'var(--fg-2)', marginBottom: 'var(--space-2)', fontFamily: 'var(--font-sans)' }}>Attachments</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <FileAttachment userName={user?.name} onFileStored={att => setAttachments(p => [...p, att])} />
          <button type="button" onClick={() => setShowLinkPicker(!showLinkPicker)} className="btn btn--ghost btn--sm">
            <Link style={{ width: 13, height: 13 }} />Add Link
          </button>
        </div>
        {showLinkPicker && (
          <div style={{ marginTop: 'var(--space-3)' }}>
            <LinkPicker
              onSubmit={link => { setAttachments(p => [...p, { id: 'link' + Date.now(), name: link.name, type: 'link', linkType: link.linkType, url: link.url, path: link.path }]); setShowLinkPicker(false); }}
              onCancel={() => setShowLinkPicker(false)}
            />
          </div>
        )}
        {attachments.length > 0 && (
          <div style={{ marginTop: 'var(--space-3)', display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            {attachments.map(a => (
              <div key={a.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: 'var(--space-2) var(--space-3)',
                background: 'var(--bg-tint)',
                border: '1px solid var(--border-hairline)',
                fontSize: 'var(--fs-small)', color: 'var(--fg-1)',
                fontFamily: 'var(--font-sans)',
              }}>
                <span>{a.name}{a.size ? ` (${(a.size/1024).toFixed(1)}KB)` : ''}</span>
                <button onClick={() => setAttachments(p => p.filter(x => x.id !== a.id))} className="icon-btn icon-btn--danger">
                  <X style={{ width: 12, height: 12 }} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <ModalFooter>
        <button onClick={closeModal} className="btn btn--ghost btn--sm">Cancel</button>
        <button onClick={modal === 'addComment' ? handleAddComment : handleEditComment} className="btn btn--sm">
          {modal === 'addComment' ? 'Add Commentary' : 'Save'}
        </button>
      </ModalFooter>
    </ModalWrapper>
  );

  // ── Edit Thesis ──────────────────────────────────────────────────────────
  if (modal === 'editThesis' && modalData) return (
    <ModalWrapper title="Edit Investment Thesis" wide onClose={closeModal}>
      <div style={{ padding: 'var(--space-3) var(--space-4)', borderLeft: '3px solid var(--qaic-navy)', background: 'var(--bg-tint)', fontSize: 'var(--fs-small)', color: 'var(--fg-2)', fontFamily: 'var(--font-sans)' }}>
        {!modalData.thesis?.text ? 'Create the first version of the investment thesis.' : 'Saving will create a new version and archive the current one.'}
      </div>

      <FieldGrid cols={2}>
        <Field label="Rating">
          <select value={form.rating} onChange={e => f('rating', e.target.value)} className="select">
            {RATINGS.map(r => <option key={r}>{r}</option>)}
          </select>
        </Field>
        {modalData?.coverageCategory !== 'shortlist' && (
          <Field label="Target Price">
            <input type="number" step="0.01" value={form.targetPrice || ''} onChange={e => f('targetPrice', e.target.value)} className="input" style={{ fontFamily: 'var(--font-mono)' }} />
          </Field>
        )}
      </FieldGrid>

      <Field label="Investment Thesis">
        <RichTextEditor value={form.text || ''} onChange={v => f('text', v)} placeholder="Enter thesis…" rows={12} />
      </Field>

      <ModalFooter>
        <button onClick={closeModal} className="btn btn--ghost btn--sm">Cancel</button>
        <button onClick={handleEditThesis} className="btn btn--sm">Save Thesis</button>
      </ModalFooter>
    </ModalWrapper>
  );

  // ── Add / Edit Analyst ───────────────────────────────────────────────────
  if ((modal === 'addAnalyst' || modal === 'editAnalyst') && (modal === 'addAnalyst' || modalData)) return (
    <ModalWrapper title={modal === 'addAnalyst' ? 'Add Analyst' : 'Edit Analyst'} onClose={closeModal}>
      <Field label="Name *">
        <input value={form.name || ''} onChange={e => f('name', e.target.value)} className="input" />
      </Field>
      <Field label="Position *">
        <input value={form.position || ''} onChange={e => f('position', e.target.value)} className="input" />
      </Field>
      <Field label="Email *">
        <input type="email" value={form.email || ''} onChange={e => f('email', e.target.value)} className="input" />
      </Field>
      <Field label="Phone">
        <input value={form.phone || ''} onChange={e => f('phone', e.target.value)} className="input" />
      </Field>
      <Field label="Password *">
        <input type="password" value={form.password || ''} onChange={e => f('password', e.target.value)} className="input" />
      </Field>
      {user?.role === 'admin' && (
        <Field label="Role">
          <select value={form.role || 'analyst'} onChange={e => f('role', e.target.value)} className="select">
            <option value="analyst">Analyst</option>
            <option value="admin">Admin</option>
          </select>
        </Field>
      )}
      <ErrorMsg msg={error} />

      <ModalFooter>
        <button onClick={closeModal} className="btn btn--ghost btn--sm">Cancel</button>
        <button onClick={modal === 'addAnalyst' ? handleAddAnalyst : handleEditAnalyst} className="btn btn--sm">
          {modal === 'addAnalyst' ? 'Add' : 'Save'}
        </button>
      </ModalFooter>
    </ModalWrapper>
  );

  // ── Supporting Document Link ─────────────────────────────────────────────
  if (modal === 'addThesisLink' || modal === 'addCommentLink') return (
    <ModalWrapper title="Add Supporting Document" onClose={closeModal}>
      <div>
        <div style={{ fontSize: 'var(--fs-small)', fontWeight: 'var(--fw-bold)', color: 'var(--fg-2)', marginBottom: 'var(--space-2)', fontFamily: 'var(--font-sans)' }}>Link Type</div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {['url', 'onedrive', 'local'].map(t => (
            <button key={t} onClick={() => f('linkType', t)}
              className={form.linkType === t ? 'btn btn--sm' : 'btn btn--ghost btn--sm'}
              style={{ flex: 1 }}>
              {t === 'url' ? 'Web URL' : t === 'onedrive' ? 'OneDrive' : 'Local File'}
            </button>
          ))}
        </div>
      </div>

      <Field label="Display Name *">
        <input value={form.linkName || ''} onChange={e => f('linkName', e.target.value)} className="input" />
      </Field>

      <Field label={form.linkType === 'local' ? 'File Path *' : 'URL *'}>
        <input
          value={form.linkType === 'local' ? (form.linkPath || '') : (form.linkUrl || '')}
          onChange={e => f(form.linkType === 'local' ? 'linkPath' : 'linkUrl', e.target.value)}
          className="input"
        />
      </Field>

      <ModalFooter>
        <button onClick={closeModal} className="btn btn--ghost btn--sm">Cancel</button>
        <button onClick={handleSubmitLink} disabled={!form.linkName} className="btn btn--sm"
          style={{ opacity: !form.linkName ? 0.5 : 1 }}>
          Add Link
        </button>
      </ModalFooter>
    </ModalWrapper>
  );

  return null;
}
