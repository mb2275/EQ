import React, { useState } from 'react';
import { X, Search, Link, ExternalLink } from 'lucide-react';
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
    <div className={`modal w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[100vh] sm:max-h-[90vh] overflow-y-auto`} onClick={e => e.stopPropagation()}>
      <div className="modal__head sticky top-0 z-10">
        <h2 className="text-xl font-bold">{title}</h2>
        <button onClick={onClose} className="text-white/70 hover:text-white"><X className="w-6 h-6" /></button>
      </div>
      <div className="p-6 space-y-4">{children}</div>
    </div>
  </div>
);

export default function AppModals() {
  const store = useAppStore();
  const ui = useUIStore();
  const { modal, modalData, closeModal, addToast } = ui;
  const { user, analysts, companies, apiCredentials } = store;

  // Form states
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [showLinkPicker, setShowLinkPicker] = useState(false);

  React.useEffect(() => {
    if (!modal) return;
    setError('');
    setLoading(false);
    setAttachments([]);
    setShowLinkPicker(false);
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

  // Add Company Modal
  if (modal === 'add') return (
    <ModalWrapper title="Add Company" wide onClose={closeModal}>
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
        <label className="block text-sm font-medium mb-2">ISIN Lookup</label>
        <div className="flex gap-2">
          <input value={form.isin || ''} onChange={e => f('isin', e.target.value.toUpperCase())} className="flex-1 px-3 py-2 border rounded-lg font-mono" placeholder="e.g. US0378331005" maxLength={12} />
          <button onClick={handleIsinLookup} disabled={loading || !form.isin?.trim()} className="px-4 py-2 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 disabled:opacity-50 flex items-center gap-2">
            {loading ? 'Looking up...' : <><Search className="w-4 h-4" />Lookup</>}
          </button>
        </div>
        {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="block text-sm font-medium mb-1 text-gray-700">Ticker *</label><input value={form.ticker || ''} onChange={e => f('ticker', e.target.value.toUpperCase())} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900" /></div>
        <div><label className="block text-sm font-medium mb-1 text-gray-700">Company Name *</label><input value={form.name || ''} onChange={e => f('name', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900" /></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="block text-sm font-medium mb-1 text-gray-700">Sector</label><select value={form.sector} onChange={e => f('sector', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900">{SECTORS.map(s => <option key={s}>{s}</option>)}</select></div>
        <div><label className="block text-sm font-medium mb-1 text-gray-700">Currency</label><select value={form.currency || 'USD'} onChange={e => f('currency', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900">{SUPPORTED_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
      </div>
      <div><label className="block text-sm font-medium mb-1">Description *</label><textarea value={form.description || ''} onChange={e => f('description', e.target.value)} rows={3} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="block text-sm font-medium mb-1">Analyst</label><select value={form.analyst} onChange={e => f('analyst', e.target.value)} className="w-full px-3 py-2 border rounded-lg">{analysts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}</select></div>
        <div><label className="block text-xs font-semibold mb-1 text-gray-500 uppercase tracking-wide">Coverage Category</label><select value={form.coverageCategory || 'portfolio'} onChange={e => { f('coverageCategory', e.target.value); if (e.target.value === 'portfolio') { f('reviewStatus', null); } else { if (!form.reviewStatus) f('reviewStatus', 'not_started'); }}} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 text-sm">{COVERAGE_CATEGORIES.map(c => <option key={c} value={c}>{COVERAGE_CATEGORY_LABELS[c]}</option>)}</select></div>
      </div>
      {form.coverageCategory === 'shortlist' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div><label className="block text-xs font-semibold mb-1 text-gray-500 uppercase tracking-wide">Review Status</label><select value={form.reviewStatus || 'not_started'} onChange={e => f('reviewStatus', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 text-sm">{REVIEW_STATUSES.map(s => <option key={s} value={s}>{REVIEW_STATUS_DETAIL_LABELS[s]}</option>)}</select></div>
        </div>
      )}
      {(form.coverageCategory || 'portfolio') === 'portfolio' && (<>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Rating</label><select value={form.rating || ''} onChange={e => f('rating', e.target.value)} className="w-full px-3 py-2 border rounded-lg"><option value="">Select Rating</option>{RATINGS.map(r => <option key={r}>{r}</option>)}</select></div>
          <div><label className="block text-sm font-medium mb-1">Target Price</label><input type="number" step="0.01" value={form.targetPrice || ''} onChange={e => f('targetPrice', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center"><div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 w-full text-sm text-emerald-800">{form.lastClosingPrice ? `Last Close: ${formatCurrency(parseFloat(form.lastClosingPrice), form.currency || 'USD')}` : 'Price fetched on save'}</div></div>
        </div>
      </>)}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <button onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
        <button data-save-btn onClick={handleAddCompany} disabled={loading} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950 disabled:opacity-50">{loading ? 'Fetching Price...' : 'Add Company'}</button>
      </div>
    </ModalWrapper>
  );

  // Edit Company
  if (modal === 'edit' && modalData) return (
    <ModalWrapper title={`Edit ${modalData.ticker}`} onClose={closeModal}>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="block text-sm font-medium mb-1">Ticker</label><input value={form.ticker || ''} onChange={e => f('ticker', e.target.value.toUpperCase())} className="w-full px-3 py-2 border rounded-lg" /></div>
        <div><label className="block text-sm font-medium mb-1">Company Name</label><input value={form.name || ''} onChange={e => f('name', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
      </div>
      <div><label className="block text-sm font-medium mb-1">Sector</label><select value={form.sector} onChange={e => f('sector', e.target.value)} className="w-full px-3 py-2 border rounded-lg">{SECTORS.map(s => <option key={s}>{s}</option>)}</select></div>
      <div><label className="block text-sm font-medium mb-1">Description</label><textarea value={form.description || ''} onChange={e => f('description', e.target.value)} rows={3} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="block text-sm font-medium mb-1 text-gray-700">Analyst</label><select value={form.analyst} onChange={e => f('analyst', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900">{analysts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}</select></div>
        {(form.coverageCategory || 'portfolio') !== 'shortlist' && <div><label className="block text-sm font-medium mb-1 text-gray-700">Rating</label><select value={form.rating} onChange={e => f('rating', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900">{RATINGS.map(r => <option key={r}>{r}</option>)}</select></div>}
      </div>
      <div><label className="block text-sm font-medium mb-1 text-gray-700">Currency</label><select value={form.currency || 'USD'} onChange={e => f('currency', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900">{SUPPORTED_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
      <div className="grid grid-cols-2 gap-4">
        {(form.coverageCategory || 'portfolio') !== 'shortlist' && <div><label className="block text-sm font-medium mb-1">Target Price</label><input type="number" step="0.01" value={form.targetPrice || ''} onChange={e => f('targetPrice', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>}
        <div><label className="block text-sm font-medium mb-1">Current Price</label><input type="number" step="0.01" value={form.lastClosingPrice || ''} onChange={e => f('lastClosingPrice', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
      </div>
      {(form.coverageCategory || 'portfolio') !== 'shortlist' && <div><label className="block text-sm font-medium mb-1">Rationale</label><input value={form.rationale || ''} onChange={e => f('rationale', e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="Optional reason for change" /></div>}
      {/* Coverage Workflow */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <div><label className="block text-xs font-semibold mb-1 text-gray-500 uppercase tracking-wide">Coverage Category</label><select value={form.coverageCategory || 'portfolio'} onChange={e => { f('coverageCategory', e.target.value); if (e.target.value === 'portfolio') { f('reviewStatus', null); } else { if (!form.reviewStatus) f('reviewStatus', 'not_started'); f('rating', 'Under Review'); f('targetPrice', '0'); }}} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 text-sm">{COVERAGE_CATEGORIES.map(c => <option key={c} value={c}>{COVERAGE_CATEGORY_LABELS[c]}</option>)}</select></div>
        {form.coverageCategory === 'shortlist' && (
          <div><label className="block text-xs font-semibold mb-1 text-gray-500 uppercase tracking-wide">Review Status</label><select value={form.reviewStatus || 'not_started'} onChange={e => f('reviewStatus', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 text-sm">{REVIEW_STATUSES.map(s => <option key={s} value={s}>{REVIEW_STATUS_DETAIL_LABELS[s]}</option>)}</select></div>
        )}
      </div>
      <div className="flex justify-end gap-3 pt-4"><button onClick={closeModal} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700">Cancel</button><button data-save-btn onClick={handleEditCompany} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">Save</button></div>
    </ModalWrapper>
  );

  // Add/Edit Commentary
  if ((modal === 'addComment' || modal === 'editComment') && modalData) return (
    <ModalWrapper title={modal === 'addComment' ? 'Add Commentary' : 'Edit Commentary'} wide onClose={closeModal}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className="block text-sm font-medium mb-1">Type</label><select value={form.type} onChange={e => f('type', e.target.value)} className="w-full px-3 py-2 border rounded-lg">{TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
        {modal === 'addComment' && <div><label className="block text-sm font-medium mb-1">Date</label><input type="date" value={form.date || ''} onChange={e => f('date', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>}
      </div>
      <div><label className="block text-sm font-medium mb-1">Commentary</label><RichTextEditor value={form.text || ''} onChange={v => f('text', v)} placeholder="Enter your commentary..." rows={8} /></div>
      <div>
        <label className="block text-sm font-medium mb-2">Attachments</label>
        <div className="flex items-center gap-3">
          <FileAttachment userName={user?.name} onFileStored={att => setAttachments(p => [...p, att])} />
          <button type="button" onClick={() => setShowLinkPicker(!showLinkPicker)} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-sm"><Link className="w-4 h-4" />Add Link</button>
        </div>
        {showLinkPicker && <div className="mt-3"><LinkPicker onSubmit={link => { setAttachments(p => [...p, { id: 'link' + Date.now(), name: link.name, type: 'link', linkType: link.linkType, url: link.url, path: link.path }]); setShowLinkPicker(false); }} onCancel={() => setShowLinkPicker(false)} /></div>}
        {attachments.length > 0 && <div className="mt-3 space-y-1">{attachments.map(a => <div key={a.id} className="flex items-center justify-between bg-gray-50 px-3 py-1.5 rounded text-sm"><span className="text-gray-700">{a.name}{a.size ? ` (${(a.size/1024).toFixed(1)}KB)` : ''}</span><button onClick={() => setAttachments(p => p.filter(x => x.id !== a.id))} className="text-red-500"><X className="w-3 h-3" /></button></div>)}</div>}
      </div>
      <div className="flex justify-end gap-3 pt-4"><button onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button><button onClick={modal === 'addComment' ? handleAddComment : handleEditComment} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">{modal === 'addComment' ? 'Add Commentary' : 'Save'}</button></div>
    </ModalWrapper>
  );

  // Edit Thesis
  if (modal === 'editThesis' && modalData) return (
    <ModalWrapper title="Edit Investment Thesis" wide onClose={closeModal}>
      <div className="bg-emerald-50 border-l-4 border-emerald-700 p-4"><p className="text-sm text-blue-800">{!modalData.thesis?.text ? 'Create the first version.' : 'Changes create a new version.'}</p></div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="block text-sm font-medium mb-1">Rating</label><select value={form.rating} onChange={e => f('rating', e.target.value)} className="w-full px-3 py-2 border rounded-lg">{RATINGS.map(r => <option key={r}>{r}</option>)}</select></div>
        {modalData?.coverageCategory !== 'shortlist' && <div><label className="block text-sm font-medium mb-1">Target Price</label><input type="number" step="0.01" value={form.targetPrice || ''} onChange={e => f('targetPrice', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>}
      </div>
      <div><label className="block text-sm font-medium mb-1">Investment Thesis</label><RichTextEditor value={form.text || ''} onChange={v => f('text', v)} placeholder="Enter thesis..." rows={12} /></div>
      <div className="flex justify-end gap-3 pt-4"><button onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button><button onClick={handleEditThesis} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">Save Thesis</button></div>
    </ModalWrapper>
  );

  // Add/Edit Analyst
  if ((modal === 'addAnalyst' || modal === 'editAnalyst') && (modal === 'addAnalyst' || modalData)) return (
    <ModalWrapper title={modal === 'addAnalyst' ? 'Add Analyst' : 'Edit Analyst'} onClose={closeModal}>
      <div><label className="block text-sm font-medium mb-1">Name *</label><input value={form.name || ''} onChange={e => f('name', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="block text-sm font-medium mb-1">Position *</label><input value={form.position || ''} onChange={e => f('position', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="block text-sm font-medium mb-1">Email *</label><input type="email" value={form.email || ''} onChange={e => f('email', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="block text-sm font-medium mb-1">Phone</label><input value={form.phone || ''} onChange={e => f('phone', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="block text-sm font-medium mb-1">Password *</label><input type="password" value={form.password || ''} onChange={e => f('password', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
      {user?.role === 'admin' && <div><label className="block text-sm font-medium mb-1">Role</label><select value={form.role || 'analyst'} onChange={e => f('role', e.target.value)} className="w-full px-3 py-2 border rounded-lg"><option value="analyst">Analyst</option><option value="admin">Admin</option></select></div>}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex justify-end gap-3 pt-4"><button onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button><button onClick={modal === 'addAnalyst' ? handleAddAnalyst : handleEditAnalyst} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">{modal === 'addAnalyst' ? 'Add' : 'Save'}</button></div>
    </ModalWrapper>
  );

  // Link modals
  if (modal === 'addThesisLink' || modal === 'addCommentLink') return (
    <ModalWrapper title="Add Supporting Document" onClose={closeModal}>
      <div><label className="block text-sm font-medium mb-2">Link Type</label>
        <div className="flex gap-2">{['url', 'onedrive', 'local'].map(t => <button key={t} onClick={() => f('linkType', t)} className={`flex-1 px-4 py-2 rounded-lg border ${form.linkType === t ? 'bg-emerald-50 border-emerald-600 text-emerald-700' : 'hover:bg-gray-50'}`}>{t === 'url' ? 'Web URL' : t === 'onedrive' ? 'OneDrive' : 'Local File'}</button>)}</div>
      </div>
      <div><label className="block text-sm font-medium mb-1">Display Name *</label><input value={form.linkName || ''} onChange={e => f('linkName', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="block text-sm font-medium mb-1">{form.linkType === 'local' ? 'File Path' : 'URL'} *</label><input value={form.linkType === 'local' ? (form.linkPath || '') : (form.linkUrl || '')} onChange={e => f(form.linkType === 'local' ? 'linkPath' : 'linkUrl', e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div className="flex justify-end gap-3 pt-4"><button onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button><button onClick={handleSubmitLink} disabled={!form.linkName} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950 disabled:opacity-50">Add Link</button></div>
    </ModalWrapper>
  );

  return null;
}
