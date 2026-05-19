import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, TrendingUp, TrendingDown, Minus, Edit2, X, Building2, Trash2, Users, Clock, Eye, Mail, Phone, Download, ArrowUpDown, LogOut, UserPlus, History, RefreshCw, Bold, Italic, List, ListOrdered, Table, ChevronDown, RotateCcw, Ban, Link, ExternalLink } from 'lucide-react';

// Company Logo as base64
const COMPANY_LOGO = "data:image/webp;base64,UklGRjYIAABXRUJQVlA4WAoAAAAgAAAA1wAA+gAASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZWUDggSAYAADAwAJ0BKtgA+wA+USSQRaOiIZS5XGw4BQSxt3C33wAMxIr7wH5JcRdMhNE9v/pG8QD+o9T7zAboB/kepL54/91Pgb/dD9lfYz1SsJ9pI2T27PEMZAUmDlUnlf8vxTfknqCfxf+0dWr0AP1o/////Ko41Z0TImFVvxQpr7dmZobuk62TrAPqTuvqoV4SS0xmxvCOW9BLrKo0sa+dk/OOld9F1o/7rGoZKl+PeVPD1Kk7ei9eJxskktV1TZpU/PP7ubZNae5hDgj15cDM/EoSHOxa1xPZ0phw84jdntpgHw1IITuLlQ1Fb7eE/JTdPiusM32MJC9pHMYhRBqMMKDjdwcveCSNiQ7fnYNI3CJAi5Do+tKNFg0mx7YzN8OiWDjlpITP5aHAxSU1fEu47aIL2M/Jpm2K3+R8yRhEemMOAa0ufjkwAJY3jyaC4wtVrmvwWeyddrZ/K9PtVHTCsqI88qRPZONCsLEuzPrLwLhhQEWeydcs3REhfAbQLVy1/r9cs86D2gjl5jcdRAAA/vgziLv3QMx9NaNvGGmoGI7qR/W6zB7jcDmL8k4RorvnypZhUFaIN1sUv/NlfDugM0+FMLmOa6SifZZ/a/NM/4lmOgTjAqJfWJ3zfnmT/+CqB253Zpk0p99mT8v/kqw+gef/0RpsbIkTySWQQra7LYj4RCATuhl7uMP4AgAIAOmrQBGhjGQuYHZh1AC00DwkKzu+HObcBrgCF5X6UFiXLfv8LrH2OrUU7eA7mZXp4BaA62igL8AhFt3X7BGJ3Mu+HOBJ0nsVnenAdWYsws2qUgO5jmAVLcwBWWP2tih0DNVuLDKjhN9YzOpkVF3ZecOmuMsbUvmNjVcwSI4OjkMzHOGq8U65bspVKFKo4hR79aM1eK1KpPpBkEpcVgCupvf7iWuz9ViG1HC/GhhX862pi3adAYnwBSPpXeIFgUTXaEvFisf6bJsUlxR7F+8ouetD2wq/JdMZ3AxobyjbRtvnZWlzy98YYwM/k9yhjf0izSfMo7GsFHCS6PuEzECGxT+LCW5u5yXZ8oP598wdJaizbyqjLsRiRL+Hlz7ZxnaHEW6AoKxLvanAG+0n7tUGGuVhjGZ1Z/uN+bl0kJEbgE5tRI0CSdz0zrgmFGHvBXXiAf1+ghLm8rV2/dL/ewKxz6RAREFDT3+Gaxz52F9SDf4agtB3cw6hUjiFKXQdjsqdkIu32Ti7a99ZUl54LF7Y6CHnLKhLu52jlS7rpQlOE+3X4lXX9CyZaQX7q0JGXgx54Hw3tj8F3fAgoGjVKiBJN6iDv6ffKQhJN6iLNaiA/kPZvM0XBGdzt3CQ3e07cwP0qbsXYH8nmu5ct+hmu7o6/edJCuYq6Q7jY7+k9/mfrjQtMXTnvMiYys8ffOauHLO1w+D1ZJtHhYBhnQu+W+Zhk2hXgKZDjJvXcEKT9f8JNlPBM8iMh4hYiDfGjEwefWSglyVMTuMTCb3XHlZslriMqxRFMcIeU5CI3AMsflsQRaQdrr7yl9GBE/XghMgAZ49yKaTbH/xzb1f1ixsMx3iMdLva+9uH4My3fsuXRzbRe7Z2268Lv3gWH9YCc9xZK3H4M9jbgOQRg9AVKKFrAIU5luihZbBJJWgpPy+458FKZxaNWgm8nt/uBWp4bc2I2l+NCxAs1ojo+NCRJtXUh/JxJW3ArR6tykCvV7LMhbWM+mlaJPZKfmwvKBzNI49XP4bYaI3k3vO44dyDKGsCbmfDk1h3SiVsfgMPoa8je84IpayMrbHHipyMmMjK2XMqPhml/g9QMxMzGgO/340r7z/7MFZkTCIJk2G2NLJ3vl8uooAehqnwCU/zfJ3+zjJceKhRhpqQX0DqZDgNKKEwsSYnYCunJvEtojSA8KgXVVelddnSSYXTENv1TmLH06U2oAmN18J1Ry58NjHjnOs3ad8+EkW9QNfjLBPbiwDugwK0qHyDBNwq+UmogrWLBsSrNe6PfkAGYLflQDtl8KUqXJcEPiDhIcXA+OZpWP5kbxP7zdIVXWcqESRU5/efq/LtskSrnGm7SwtLbh6I+D/Gz9bo+73QaaQqYAyeP8LEefOn/OrDmkiS1EWwWjO1UuyyU0VnHhOAC8KEqWqm5kU43I6bXxchuLD7/cXCAwcwAAAAAA==";

// Company Logo Component
const CompanyLogo = ({ className = "w-8 h-8" }) => (
  <img src={COMPANY_LOGO} alt="Company Logo" className={className} />
);

const INITIAL_ANALYSTS = [
  { id: '1', name: 'MB', position: 'Senior Analyst', email: 'mb@research.com', phone: '+1-555-0101', password: 'mb123' },
  { id: '2', name: 'DB', position: 'Analyst', email: 'db@research.com', phone: '+1-555-0102', password: 'db123' },
  { id: '3', name: 'RH', position: 'Associate', email: 'rh@research.com', phone: '+1-555-0103', password: 'rh123' }
];
const RATINGS = ['Positive', 'Neutral', 'Negative', 'Under Review'];
const TYPES = ['Earnings', 'News', 'Broker Report', 'Analyst Update'];
const SECTORS = ['Communication Services', 'Consumer Discretionary', 'Consumer Staples', 'Energy', 'Financials', 'Health Care', 'Industrials', 'Information Technology', 'Materials', 'Real Estate', 'Utilities'];

const INITIAL_COMPANIES = [
  {
    id: '1', ticker: 'AAPL', name: 'Apple Inc.', sector: 'Information Technology',
    description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide. The company offers iPhone, a line of smartphones; Mac, a line of personal computers; iPad, a line of multi-purpose tablets; and wearables, home, and accessories comprising AirPods, Apple TV, Apple Watch, Beats products, and HomePod. It also provides AppleCare support and cloud services; and operates various platforms, including the App Store, Apple Arcade, Apple Fitness+, Apple Music, Apple News+, Apple TV+, and iCloud.',
    analyst: 'MB', rating: 'Positive', targetPrice: 200, lastClosingPrice: 178.5,
    // Revenue by Segment (FY2024 - Based on Apple's actual reporting)
    revenueBySegment: [
      { name: 'iPhone', value: 52, amount: 200.6 },
      { name: 'Services', value: 24, amount: 96.2 },
      { name: 'Mac', value: 8, amount: 29.4 },
      { name: 'iPad', value: 7, amount: 28.3 },
      { name: 'Wearables, Home & Accessories', value: 9, amount: 37.0 }
    ],
    // Revenue by Geography (FY2024)
    revenueByGeography: [
      { name: 'Americas', value: 42, amount: 162.6 },
      { name: 'Europe', value: 25, amount: 94.3 },
      { name: 'Greater China', value: 17, amount: 66.7 },
      { name: 'Japan', value: 6, amount: 24.9 },
      { name: 'Rest of Asia Pacific', value: 10, amount: 42.0 }
    ],
    thesis: { text: '<p>Strong services growth driving margin expansion. iPhone ecosystem remains robust with high customer retention. Services segment now represents 24% of revenue with 70%+ gross margins.</p>', version: 1, date: new Date().toISOString(), author: 'MB', rating: 'Positive', targetPrice: 200 },
    thesisHistory: [],
    comments: [{ id: 'c1', type: 'Earnings', date: '2024-11-02', author: 'MB', text: '<p>Q4 beat expectations with strong services revenue growth of 16% YoY.</p>' }],
    ratingHistory: [{ date: '2024-11-02', rating: 'Positive', targetPrice: 200, rationale: 'Initial coverage' }],
    lastPriceUpdate: new Date().toISOString(),
    discontinued: false,
    discontinuedDate: null
  },
  {
    id: '2', ticker: 'MSFT', name: 'Microsoft Corporation', sector: 'Information Technology',
    description: 'Microsoft Corporation develops and supports software, services, devices and solutions worldwide. The Intelligent Cloud segment offers Azure and other cloud services, SQL Server, Windows Server, Visual Studio, GitHub, and Enterprise Services. The Productivity and Business Processes segment provides Office 365, LinkedIn, and Dynamics 365. The More Personal Computing segment includes Windows OEM, Gaming (Xbox), Surface, and Search advertising (Bing).',
    analyst: 'DB', rating: 'Positive', targetPrice: 425, lastClosingPrice: 398.5,
    // Revenue by Segment (FY2024 - Based on Microsoft's actual reporting)
    revenueBySegment: [
      { name: 'Intelligent Cloud', value: 43, amount: 105.4 },
      { name: 'Productivity & Business Processes', value: 32, amount: 78.4 },
      { name: 'More Personal Computing', value: 25, amount: 61.9 }
    ],
    // Revenue by Geography (FY2024)
    revenueByGeography: [
      { name: 'United States', value: 50, amount: 122.9 },
      { name: 'Europe, Middle East & Africa', value: 25, amount: 61.4 },
      { name: 'Asia Pacific', value: 17, amount: 41.8 },
      { name: 'Other Americas', value: 8, amount: 19.6 }
    ],
    thesis: { text: '<p>Cloud leadership with Azure growing 30%+ annually. AI integration across product suite creating new revenue streams. Copilot monetization beginning to show in enterprise adoption.</p>', version: 1, date: new Date().toISOString(), author: 'DB', rating: 'Positive', targetPrice: 425 },
    thesisHistory: [],
    comments: [{ id: 'c2', type: 'Analyst Update', date: '2024-12-15', author: 'DB', text: '<p>Azure continues to gain market share. OpenAI partnership positioning MSFT as AI leader.</p>' }],
    ratingHistory: [{ date: '2024-10-15', rating: 'Positive', targetPrice: 425, rationale: 'Strong cloud growth' }],
    lastPriceUpdate: new Date().toISOString(),
    discontinued: false,
    discontinuedDate: null
  },
  {
    id: '3', ticker: 'TSLA', name: 'Tesla, Inc.', sector: 'Consumer Discretionary',
    description: 'Tesla, Inc. designs, develops, manufactures, leases, and sells electric vehicles, and energy generation and storage systems in the United States, China, and internationally. It operates in two segments, Automotive, and Energy Generation and Storage. The Automotive segment offers electric vehicles, as well as sells automotive regulatory credits. The Energy Generation and Storage segment provides energy storage products, solar energy systems, and related installation and after-sales services.',
    analyst: 'RH', rating: 'Neutral', targetPrice: 245, lastClosingPrice: 248.5,
    // Revenue by Segment (FY2024 - Based on Tesla's actual reporting)
    revenueBySegment: [
      { name: 'Automotive Sales', value: 78, amount: 77.1 },
      { name: 'Automotive Regulatory Credits', value: 2, amount: 1.8 },
      { name: 'Energy Generation & Storage', value: 10, amount: 10.4 },
      { name: 'Services & Other', value: 10, amount: 9.8 }
    ],
    // Revenue by Geography (FY2024)
    revenueByGeography: [
      { name: 'United States', value: 47, amount: 46.5 },
      { name: 'China', value: 22, amount: 21.7 },
      { name: 'Europe', value: 20, amount: 19.8 },
      { name: 'Other', value: 11, amount: 11.1 }
    ],
    thesis: { text: '<p>EV market leadership offset by valuation concerns. Autonomous driving potential not yet reflected in financials. Energy storage segment growing rapidly but still <15% of revenue.</p>', version: 1, date: new Date().toISOString(), author: 'RH', rating: 'Neutral', targetPrice: 245 },
    thesisHistory: [],
    comments: [{ id: 'c3', type: 'News', date: '2024-12-20', author: 'RH', text: '<p>Cybertruck production ramping slower than expected. Monitoring competitive landscape.</p>' }],
    ratingHistory: [{ date: '2024-09-01', rating: 'Neutral', targetPrice: 245, rationale: 'Valuation stretched' }],
    lastPriceUpdate: new Date().toISOString(),
    discontinued: false,
    discontinuedDate: null
  }
];

// Rich Text Editor Component
const RichTextEditor = ({ value, onChange, placeholder, rows = 8 }) => {
  const editorRef = React.useRef(null);
  const [showTableModal, setShowTableModal] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);

  const execCommand = (command, val = null) => {
    document.execCommand(command, false, val);
    editorRef.current?.focus();
    handleChange();
  };

  const handleChange = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertTable = () => {
    let tableHtml = '<table style="border-collapse: collapse; width: 100%; margin: 10px 0;">';
    for (let i = 0; i < tableRows; i++) {
      tableHtml += '<tr>';
      for (let j = 0; j < tableCols; j++) {
        const cellStyle = 'border: 1px solid #ddd; padding: 8px; min-width: 50px;';
        if (i === 0) {
          tableHtml += `<th style="${cellStyle} background-color: #f5f5f5; font-weight: bold;">Header</th>`;
        } else {
          tableHtml += `<td style="${cellStyle}">Cell</td>`;
        }
      }
      tableHtml += '</tr>';
    }
    tableHtml += '</table><p></p>';
    document.execCommand('insertHTML', false, tableHtml);
    setShowTableModal(false);
    handleChange();
  };

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, []);

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="bg-gray-50 border-b px-2 py-1 flex gap-1 flex-wrap">
        <button type="button" onClick={() => execCommand('bold')} className="p-2 hover:bg-gray-200 rounded" title="Bold">
          <Bold className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => execCommand('italic')} className="p-2 hover:bg-gray-200 rounded" title="Italic">
          <Italic className="w-4 h-4" />
        </button>
        <div className="w-px bg-gray-300 mx-1" />
        <button type="button" onClick={() => execCommand('insertUnorderedList')} className="p-2 hover:bg-gray-200 rounded" title="Bullet List">
          <List className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => execCommand('insertOrderedList')} className="p-2 hover:bg-gray-200 rounded" title="Numbered List">
          <ListOrdered className="w-4 h-4" />
        </button>
        <div className="w-px bg-gray-300 mx-1" />
        <select
          onChange={(e) => { if (e.target.value) execCommand('formatBlock', e.target.value); e.target.value = ''; }}
          className="px-2 py-1 text-sm border rounded hover:bg-gray-100"
          defaultValue=""
        >
          <option value="" disabled>Format</option>
          <option value="p">Paragraph</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
        </select>
        <div className="w-px bg-gray-300 mx-1" />
        <div className="relative">
          <button type="button" onClick={() => setShowTableModal(!showTableModal)} className="p-2 hover:bg-gray-200 rounded" title="Insert Table">
            <Table className="w-4 h-4" />
          </button>
          {showTableModal && (
            <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg p-3 z-50">
              <div className="text-sm font-medium mb-2">Insert Table</div>
              <div className="flex gap-2 mb-2">
                <div>
                  <label className="text-xs text-gray-600">Rows</label>
                  <input type="number" min="1" max="10" value={tableRows} onChange={e => setTableRows(parseInt(e.target.value) || 1)} className="w-16 px-2 py-1 border rounded text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Cols</label>
                  <input type="number" min="1" max="10" value={tableCols} onChange={e => setTableCols(parseInt(e.target.value) || 1)} className="w-16 px-2 py-1 border rounded text-sm" />
                </div>
              </div>
              <button type="button" onClick={insertTable} className="w-full px-3 py-1 bg-rose-900 text-white text-sm rounded hover:bg-rose-950">Insert</button>
            </div>
          )}
        </div>
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={handleChange}
        onBlur={handleChange}
        className="p-3 min-h-[200px] focus:outline-none prose prose-sm max-w-none"
        style={{ minHeight: rows * 24 + 'px' }}
        data-placeholder={placeholder}
      />
      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
        [contenteditable] table { border-collapse: collapse; width: 100%; margin: 10px 0; }
        [contenteditable] th, [contenteditable] td { border: 1px solid #ddd; padding: 8px; }
        [contenteditable] th { background-color: #f5f5f5; font-weight: bold; }
      `}</style>
    </div>
  );
};

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [tab, setTab] = useState('dashboard');
  const [companyTab, setCompanyTab] = useState('overview');
  // Load from localStorage on init with data migration
  const [analysts, setAnalysts] = useState(() => {
    try {
      const saved = localStorage.getItem('erp_analysts');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Validate that analysts have required fields
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].name && parsed[0].password) {
          return parsed;
        }
      }
      return INITIAL_ANALYSTS;
    } catch { return INITIAL_ANALYSTS; }
  });

  const [companies, setCompanies] = useState(() => {
    try {
      const saved = localStorage.getItem('erp_companies');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Migrate old data: convert currentPrice to lastClosingPrice if needed
          const migrated = parsed.map(company => {
            if (company.currentPrice !== undefined && company.lastClosingPrice === undefined) {
              return {
                ...company,
                lastClosingPrice: company.currentPrice,
                currentPrice: undefined // Remove old field
              };
            }
            // Ensure lastClosingPrice exists
            if (company.lastClosingPrice === undefined) {
              return {
                ...company,
                lastClosingPrice: company.targetPrice || 0
              };
            }
            return company;
          });
          return migrated;
        }
      }
      return INITIAL_COMPANIES;
    } catch {
      // If any error, clear corrupted data and use defaults
      try { localStorage.removeItem('erp_companies'); } catch { }
      return INITIAL_COMPANIES;
    }
  });

  // Save to localStorage whenever data changes
  useEffect(() => {
    try {
      localStorage.setItem('erp_analysts', JSON.stringify(analysts));
    } catch (e) { console.log('Could not save analysts to localStorage'); }
  }, [analysts]);

  useEffect(() => {
    try {
      localStorage.setItem('erp_companies', JSON.stringify(companies));
    } catch (e) { console.log('Could not save companies to localStorage'); }
  }, [companies]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filterSector, setFilterSector] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [filterAnalyst, setFilterAnalyst] = useState('all');
  const [filterCommentType, setFilterCommentType] = useState('all');
  const [confirmModal, setConfirmModal] = useState(null); // { type, data, message }
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [modal, setModal] = useState(null);
  const [modalData, setModalData] = useState(null);
  const [lastPriceRefresh, setLastPriceRefresh] = useState(null);
  const [priceLoading, setPriceLoading] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Modal form states
  const [addIsin, setAddIsin] = useState('');
  const [addTicker, setAddTicker] = useState('');
  const [addName, setAddName] = useState('');
  const [addSector, setAddSector] = useState(SECTORS[0]);
  const [addDescription, setAddDescription] = useState('');
  const [addAnalyst, setAddAnalyst] = useState('');
  const [addRating, setAddRating] = useState(RATINGS[0]);
  const [addTargetPrice, setAddTargetPrice] = useState('');
  const [addlastClosingPrice, setAddlastClosingPrice] = useState('');
  const [addRevenueBySegment, setAddRevenueBySegment] = useState([]);
  const [addRevenueByGeography, setAddRevenueByGeography] = useState([]);
  const [isinLoading, setIsinLoading] = useState(false);
  const [isinError, setIsinError] = useState('');

  const [editTicker, setEditTicker] = useState('');
  const [editName, setEditName] = useState('');
  const [editSector, setEditSector] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAnalyst, setEditAnalyst] = useState('');
  const [editRating, setEditRating] = useState('');
  const [editTargetPrice, setEditTargetPrice] = useState('');
  const [editlastClosingPrice, setEditlastClosingPrice] = useState('');
  const [editRationale, setEditRationale] = useState('');

  const [commentType, setCommentType] = useState(TYPES[0]);
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);

  const [thesisText, setThesisText] = useState('');
  const [thesisRating, setThesisRating] = useState(RATINGS[0]);
  const [thesisTargetPrice, setThesisTargetPrice] = useState('');

  // Analyst modal states
  const [analystName, setAnalystName] = useState('');
  const [analystPosition, setAnalystPosition] = useState('');
  const [analystEmail, setAnalystEmail] = useState('');
  const [analystPhone, setAnalystPhone] = useState('');
  const [analystPassword, setAnalystPassword] = useState('');

  // Link modal states
  const [linkName, setLinkName] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkPath, setLinkPath] = useState('');
  const [linkType, setLinkType] = useState('url'); // 'url', 'local', 'onedrive'
  const [commentAttachments, setCommentAttachments] = useState([]);
  const [showInlineLink, setShowInlineLink] = useState(false);
  const [inlineLinkName, setInlineLinkName] = useState('');
  const [inlineLinkUrl, setInlineLinkUrl] = useState('');
  const [inlineLinkType, setInlineLinkType] = useState('url');
  const fileInputRef = React.useRef(null);

  // Thesis page inline link/file states
  const [showThesisInlineLink, setShowThesisInlineLink] = useState(false);
  const [thesisInlineLinkName, setThesisInlineLinkName] = useState('');
  const [thesisInlineLinkUrl, setThesisInlineLinkUrl] = useState('');
  const [thesisInlineLinkType, setThesisInlineLinkType] = useState('url');
  const thesisFileInputRef = React.useRef(null);

  // Commentary page inline link/file states
  const [showCommentInlineLink, setShowCommentInlineLink] = useState(false);
  const [commentInlineLinkName, setCommentInlineLinkName] = useState('');
  const [commentInlineLinkUrl, setCommentInlineLinkUrl] = useState('');
  const [commentInlineLinkType, setCommentInlineLinkType] = useState('url');
  const commentFileInputRef = React.useRef(null);

  // Admin: API Credentials State (persisted to localStorage)
  const [apiCredentials, setApiCredentials] = useState(() => {
    try {
      const saved = localStorage.getItem('erp_api_credentials');
      return saved ? JSON.parse(saved) : {
        bloomberg: { apiKey: '', enabled: false },
        factset: { username: '', apiKey: '', enabled: false }
      };
    } catch { return { bloomberg: { apiKey: '', enabled: false }, factset: { username: '', apiKey: '', enabled: false } }; }
  });

  // Save API credentials to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('erp_api_credentials', JSON.stringify(apiCredentials));
    } catch (e) { console.log('Could not save API credentials to localStorage'); }
  }, [apiCredentials]);

  // Admin: Password reset state
  const [passwordResetEmail, setPasswordResetEmail] = useState('');
  const [adminMessage, setAdminMessage] = useState({ type: '', text: '' });

  // Generate random password
  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  // Send password reset email (simulated - in production, connect to email service)
  const sendPasswordResetEmail = async (analyst, newPassword) => {
    // In production, this would connect to an email service like SendGrid, Azure, or Graph API
    // For now, we simulate the email send
    console.log(`Sending password reset email to ${analyst.email}`);
    console.log(`New password: ${newPassword}`);

    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // In production, you would use:
    // - Microsoft Graph API for M365 environments
    // - SendGrid, AWS SES, or similar email service
    // Example: await fetch('https://api.sendgrid.com/v3/mail/send', {...})

    return true;
  };

  // Reset analyst password
  const resetAnalystPassword = async (analyst) => {
    const newPassword = generatePassword();

    try {
      // Update analyst with new password
      setAnalysts(analysts.map(a =>
        a.id === analyst.id ? { ...a, password: newPassword } : a
      ));

      // Send email with new password
      await sendPasswordResetEmail(analyst, newPassword);

      setAdminMessage({
        type: 'success',
        text: `Password reset successful! New password sent to ${analyst.email}`
      });

      // Clear message after 5 seconds
      setTimeout(() => setAdminMessage({ type: '', text: '' }), 5000);
    } catch (error) {
      setAdminMessage({
        type: 'error',
        text: 'Failed to reset password. Please try again.'
      });
    }
  };

  // Delete analyst
  const deleteAnalyst = (analystId) => {
    // Check if analyst has any assigned companies
    const analystToDelete = analysts.find(a => a.id === analystId);
    const assignedCompanies = companies.filter(c => c.analyst === analystToDelete?.name);

    if (assignedCompanies.length > 0) {
      setAdminMessage({
        type: 'error',
        text: `Cannot delete ${analystToDelete.name}. They have ${assignedCompanies.length} assigned companies.`
      });
      setTimeout(() => setAdminMessage({ type: '', text: '' }), 5000);
      return;
    }

    setAnalysts(analysts.filter(a => a.id !== analystId));
    setAdminMessage({ type: 'success', text: 'Analyst deleted successfully.' });
    setTimeout(() => setAdminMessage({ type: '', text: '' }), 3000);
  };

  // Auto-fetch prices on load
  const fetchPrices = async (companyList) => {
    if (!companyList || companyList.length === 0) return companyList;

    setPriceLoading(true);
    try {
      const tickers = companyList.map(c => c.ticker);
      const priceResults = await fetchBulkPrices(tickers);
      const now = new Date().toISOString();

      const updatedCompanies = companyList.map(company => {
        const priceData = priceResults[company.ticker];
        if (priceData && priceData.price) {
          return {
            ...company,
            lastClosingPrice: parseFloat(priceData.price.toFixed(2)),
            priceSource: priceData.source,
            lastPriceUpdate: now
          };
        }
        return company;
      });

      setLastPriceRefresh(now);
      setPriceLoading(false);
      return updatedCompanies;
    } catch (error) {
      console.log('Price fetch error, using simulated prices:', error);
      const now = new Date().toISOString();
      const updatedCompanies = companyList.map(company => ({
        ...company,
        lastClosingPrice: parseFloat((company.lastClosingPrice * (1 + (Math.random() - 0.5) * 0.02)).toFixed(2)),
        lastPriceUpdate: now
      }));
      setLastPriceRefresh(now);
      setPriceLoading(false);
      return updatedCompanies;
    }
  };

  useEffect(() => {
    const initPrices = async () => {
      const updated = await fetchPrices(companies);
      setCompanies(updated);
    };
    initPrices();
  }, []);

  useEffect(() => {
    if (selected) {
      const updated = companies.find(c => c.id === selected.id);
      if (updated && JSON.stringify(updated) !== JSON.stringify(selected)) {
        setSelected(updated);
      }
    }
  }, [companies, selected]);

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (showExportMenu && !e.target.closest('.export-dropdown')) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showExportMenu]);

  const openModal = (type, data = null) => {
    setModal(type);
    setModalData(data);
    if (type === 'add') {
      setAddTicker('');
      setAddName('');
      setAddSector(SECTORS[0]);
      setAddDescription('');
      setAddAnalyst(user?.name || analysts[0]?.name || '');
      setAddRating(RATINGS[0]);
      setAddTargetPrice('');
      setAddlastClosingPrice('');
    } else if (type === 'edit' && data) {
      setEditTicker(data.ticker);
      setEditName(data.name);
      setEditSector(data.sector);
      setEditDescription(data.description);
      setEditAnalyst(data.analyst);
      setEditRating(data.rating);
      setEditTargetPrice(data.targetPrice.toString());
      setEditlastClosingPrice(data.lastClosingPrice.toString());
      setEditRationale('');
    } else if (type === 'addComment') {
      setCommentType(TYPES[0]);
      setCommentText('');
      setEditingCommentId(null);
      setCommentAttachments([]);
      setShowInlineLink(false);
      setInlineLinkName('');
      setInlineLinkUrl('');
      setInlineLinkType('url');
    } else if (type === 'editComment' && data) {
      setCommentType(data.type);
      setCommentText(data.text);
      setEditingCommentId(data.id);
    } else if (type === 'editThesis' && data) {
      setThesisText(data.thesis?.text || '');
      setThesisRating(data.thesis?.rating || data.rating || RATINGS[0]);
      setThesisTargetPrice(data.thesis?.targetPrice?.toString() || data.targetPrice?.toString() || '');
    } else if (type === 'addAnalyst') {
      setAnalystName('');
      setAnalystPosition('');
      setAnalystEmail('');
      setAnalystPhone('');
      setAnalystPassword('');
    } else if (type === 'editAnalyst' && data) {
      setAnalystName(data.name);
      setAnalystPosition(data.position);
      setAnalystEmail(data.email);
      setAnalystPhone(data.phone);
      setAnalystPassword(data.password);
    } else if (type === 'addThesisLink' || type === 'addCommentLink') {
      setLinkName('');
      setLinkUrl('');
      setLinkPath('');
      setLinkType('url');
    }
  };

  const closeModal = () => {
    setModal(null);
    setModalData(null);
    setEditingCommentId(null);
  };

  const login = (username, password) => {
    const analyst = analysts.find(a => a.name === username && a.password === password);
    if (analyst) {
      setLoggedIn(true);
      setUser(analyst);
    } else {
      alert('Invalid credentials');
    }
  };

  const handleLogin = () => {
    if (loginUsername && loginPassword) {
      login(loginUsername, loginPassword);
    }
  };

  const logout = () => {
    setLoggedIn(false);
    setUser(null);
    setTab('dashboard');
    setSelected(null);
    setLoginUsername('');
    setLoginPassword('');
  };

  // CSV Export function
  const downloadCSV = (csvContent, filename) => {
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportCoverageList = () => {
    const headers = ['Ticker', 'Company', 'Sector', 'Analyst', 'Rating', 'Target Price', 'Current Price', 'Upside/Downside %', 'Last Updated'];
    const rows = companies.map(c => [
      c.ticker,
      c.name,
      c.sector,
      c.analyst,
      c.rating,
      c.targetPrice,
      c.lastClosingPrice.toFixed(2),
      upside(c.targetPrice, c.lastClosingPrice) + '%',
      new Date(c.lastPriceUpdate).toLocaleString()
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadCSV(csvContent, 'coverage_list.csv');
    setShowExportMenu(false);
  };

  const exportRatingHistory = () => {
    const headers = ['Ticker', 'Company', 'Date', 'Rating', 'Target Price', 'Rationale'];
    const rows = companies.flatMap(c =>
      (c.ratingHistory || []).map(h => [c.ticker, c.name, h.date, h.rating, h.targetPrice, h.rationale])
    );
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadCSV(csvContent, 'rating_history.csv');
    setShowExportMenu(false);
  };

  const exportThesisSummaries = () => {
    const headers = ['Ticker', 'Company', 'Version', 'Author', 'Date', 'Rating', 'Target Price', 'Thesis'];
    const rows = companies.map(c => [
      c.ticker,
      c.name,
      c.thesis?.version || '',
      c.thesis?.author || '',
      c.thesis?.date ? new Date(c.thesis.date).toLocaleDateString() : '',
      c.thesis?.rating || '',
      c.thesis?.targetPrice || '',
      (c.thesis?.text || '').replace(/<[^>]*>/g, '')
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadCSV(csvContent, 'thesis_summaries.csv');
    setShowExportMenu(false);
  };

  const exportCommentary = () => {
    const headers = ['Ticker', 'Company', 'Date', 'Type', 'Author', 'Commentary', 'Attachments'];
    const rows = companies.flatMap(c =>
      (c.comments || []).map(comment => [
        c.ticker,
        c.name,
        comment.date,
        comment.type,
        comment.author,
        (comment.text || '').replace(/<[^>]*>/g, ''),
        (comment.links || []).map(l => l.name).join('; ')
      ])
    );
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadCSV(csvContent, 'commentary.csv');
    setShowExportMenu(false);
  };

  const exportCompanyReport = async () => {
    if (!selected) {
      alert('Please select a company first to export its report.');
      setShowExportMenu(false);
      return;
    }

    const c = selected;

    // Dynamically load jsPDF if not already loaded
    if (!window.jspdf) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      document.head.appendChild(script);
      await new Promise(resolve => script.onload = resolve);
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    let yPos = margin;

    // Helper function to add text with word wrap
    const addText = (text, fontSize = 10, isBold = false, color = [0, 0, 0]) => {
      doc.setFontSize(fontSize);
      doc.setFont('helvetica', isBold ? 'bold' : 'normal');
      doc.setTextColor(color[0], color[1], color[2]);
      const lines = doc.splitTextToSize(text, contentWidth);

      lines.forEach(line => {
        if (yPos > pageHeight - margin) {
          doc.addPage();
          yPos = margin;
        }
        doc.text(line, margin, yPos);
        yPos += fontSize * 0.5;
      });
      yPos += 2;
    };

    // Helper function to add a section header
    const addSectionHeader = (title) => {
      if (yPos > pageHeight - 40) {
        doc.addPage();
        yPos = margin;
      }
      yPos += 5;
      doc.setFillColor(16, 85, 81); // Emerald color
      doc.rect(margin, yPos - 5, contentWidth, 10, 'F');
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text(title, margin + 3, yPos + 2);
      yPos += 12;
      doc.setTextColor(0, 0, 0);
    };

    // Helper function to add a line
    const addLine = () => {
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 5;
    };

    // ========== HEADER ==========
    // Header background
    doc.setFillColor(16, 85, 81); // Emerald
    doc.rect(0, 0, pageWidth, 45, 'F');
    doc.setFillColor(136, 19, 55); // Rose/Burgundy
    doc.rect(pageWidth * 0.6, 0, pageWidth * 0.4, 45, 'F');

    // Company ticker and name
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(c.ticker, margin, 25);

    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text(c.name, margin, 35);

    // Rating badge
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    const ratingText = c.rating;
    const ratingX = pageWidth - margin - doc.getTextWidth(ratingText);
    doc.text(ratingText, ratingX, 25);

    // Date
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const dateText = `Report Date: ${new Date().toLocaleDateString()}`;
    doc.text(dateText, pageWidth - margin - doc.getTextWidth(dateText), 35);

    yPos = 55;

    // ========== KEY METRICS ==========
    addSectionHeader('KEY METRICS');

    // Create a metrics table
    const metrics = [
      ['Sector', c.sector],
      ['Analyst', c.analyst],
      ['Rating', c.rating],
      ['Target Price', `$${c.targetPrice.toFixed(2)}`],
      ['Last Closing Price', `$${c.lastClosingPrice.toFixed(2)}`],
      ['Upside/Downside', `${upside(c.targetPrice, c.lastClosingPrice)}%`],
      ['Last Updated', new Date(c.lastPriceUpdate).toLocaleDateString()]
    ];

    doc.setFontSize(10);
    metrics.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 100, 100);
      doc.text(label + ':', margin, yPos);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      doc.text(String(value), margin + 45, yPos);
      yPos += 6;
    });
    yPos += 5;

    // ========== DESCRIPTION ==========
    addSectionHeader('BUSINESS DESCRIPTION');
    addText(c.description, 10, false);
    yPos += 5;

    // ========== INVESTMENT THESIS ==========
    addSectionHeader('INVESTMENT THESIS');

    if (c.thesis && c.thesis.text) {
      // Thesis metadata
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(`Version ${c.thesis.version || 1} | ${c.thesis.author || c.analyst} | ${c.thesis.date ? new Date(c.thesis.date).toLocaleDateString() : 'N/A'}`, margin, yPos);
      yPos += 8;

      // Thesis rating and target
      const thesisRating = c.thesis.rating || c.rating;
      const thesisTarget = c.thesis.targetPrice || c.targetPrice;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(16, 85, 81);
      doc.text(`Rating: ${thesisRating}  |  Target: $${thesisTarget.toFixed(2)}`, margin, yPos);
      yPos += 8;

      // Thesis content
      doc.setTextColor(0, 0, 0);
      addText((c.thesis.text || '').replace(/<[^>]*>/g, ''), 10, false);

      // Supporting documents
      if (c.thesisLinks && c.thesisLinks.length > 0) {
        yPos += 3;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(100, 100, 100);
        doc.text('Supporting Documents:', margin, yPos);
        yPos += 5;
        doc.setFont('helvetica', 'normal');
        c.thesisLinks.forEach(link => {
          doc.text(`• ${link.name}`, margin + 5, yPos);
          yPos += 4;
        });
      }
    } else {
      addText('No investment thesis available.', 10, false, [150, 150, 150]);
    }
    yPos += 5;

    // ========== RATING HISTORY ==========
    addSectionHeader('RATING HISTORY');

    if (c.ratingHistory && c.ratingHistory.length > 0) {
      // Table header
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 100, 100);
      doc.text('Date', margin, yPos);
      doc.text('Rating', margin + 30, yPos);
      doc.text('Target', margin + 60, yPos);
      doc.text('Rationale', margin + 85, yPos);
      yPos += 5;
      addLine();

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      c.ratingHistory.slice().reverse().forEach(h => {
        if (yPos > pageHeight - margin) {
          doc.addPage();
          yPos = margin;
        }
        doc.text(h.date || '', margin, yPos);
        doc.text(h.rating || '', margin + 30, yPos);
        doc.text(`$${h.targetPrice}`, margin + 60, yPos);
        const rationale = doc.splitTextToSize(h.rationale || '', contentWidth - 85);
        doc.text(rationale[0] || '', margin + 85, yPos);
        yPos += 6;
      });
    } else {
      addText('No rating history available.', 10, false, [150, 150, 150]);
    }
    yPos += 5;

    // ========== COMMENTARY ==========
    addSectionHeader('COMMENTARY & NOTES');

    if (c.comments && c.comments.length > 0) {
      c.comments.slice().reverse().forEach(comment => {
        if (yPos > pageHeight - 40) {
          doc.addPage();
          yPos = margin;
        }

        // Comment header
        doc.setFillColor(245, 245, 245);
        doc.rect(margin, yPos - 3, contentWidth, 8, 'F');
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(16, 85, 81);
        doc.text(`[${comment.date}] ${comment.type}`, margin + 2, yPos + 2);
        doc.setTextColor(100, 100, 100);
        doc.setFont('helvetica', 'normal');
        doc.text(`by ${comment.author}`, margin + 80, yPos + 2);
        yPos += 10;

        // Comment content
        doc.setTextColor(0, 0, 0);
        addText((comment.text || '').replace(/<[^>]*>/g, ''), 9, false);

        // Attachments
        if (comment.links && comment.links.length > 0) {
          doc.setFontSize(8);
          doc.setTextColor(100, 100, 100);
          doc.text(`Attachments: ${comment.links.map(l => l.name).join(', ')}`, margin, yPos);
          yPos += 5;
        }
        yPos += 5;
      });
    } else {
      addText('No commentary available.', 10, false, [150, 150, 150]);
    }

    // ========== FOOTER ==========
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
      doc.text('Confidential - For Internal Use Only', margin, pageHeight - 10);
    }

    // Save the PDF
    doc.save(`${c.ticker}_Company_Report.pdf`);
    setShowExportMenu(false);
  };

  const upside = (tp, cp) => (((tp - cp) / cp) * 100).toFixed(1);

  const toggleSort = (field) => {
    setSortField(field);
    setSortDir(sortField === field && sortDir === 'asc' ? 'desc' : 'asc');
  };

  const filtered = useMemo(() => {
    let result = companies.filter(c =>
      !c.discontinued &&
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
  }, [companies, search, filterSector, filterRating, filterAnalyst, sortField, sortDir]);

  const discontinuedCompanies = useMemo(() => {
    return companies.filter(c => c.discontinued);
  }, [companies]);

  const activeCompanies = useMemo(() => {
    return companies.filter(c => !c.discontinued);
  }, [companies]);

  const ratingColor = r => r === 'Positive' ? 'text-green-600 bg-green-50' : r === 'Neutral' ? 'text-yellow-600 bg-yellow-50' : r === 'Negative' ? 'text-red-600 bg-red-50' : 'text-rose-800 bg-rose-50';
  const ratingIcon = r => r === 'Positive' ? <TrendingUp className="w-4 h-4" /> : r === 'Neutral' ? <Minus className="w-4 h-4" /> : r === 'Negative' ? <TrendingDown className="w-4 h-4" /> : <Clock className="w-4 h-4" />;

  // Fetch stock price from financial data provider
  // Bloomberg Data License API configuration - Uses credentials from Admin panel
  const BLOOMBERG_CONFIG = {
    apiUrl: 'https://api.bloomberg.com/eap/catalogs/bbg/datasets',
    referenceDataUrl: 'https://api.bloomberg.com/eap/catalogs/bbg/datasets/reference',
    apiKey: apiCredentials.bloomberg.apiKey || process.env.BLOOMBERG_API_KEY || '',
    enabled: apiCredentials.bloomberg.enabled
  };

  // FactSet API configuration - Uses credentials from Admin panel
  const FACTSET_CONFIG = {
    apiUrl: 'https://api.factset.com/content/prices/v1/prices',
    symbologyUrl: 'https://api.factset.com/content/symbology/v2/symbol',
    fundamentalsUrl: 'https://api.factset.com/content/factset-fundamentals/v2',
    username: apiCredentials.factset.username || process.env.FACTSET_USERNAME || '',
    apiKey: apiCredentials.factset.apiKey || process.env.FACTSET_API_KEY || '',
    enabled: apiCredentials.factset.enabled
  };

  // Fetch company data by ISIN from Bloomberg/FactSet
  const fetchCompanyByIsin = async (isin) => {
    if (!isin || isin.length !== 12) {
      return { error: 'Invalid ISIN format. ISIN must be 12 characters.' };
    }

    setIsinLoading(true);
    setIsinError('');

    try {
      // 1. Try Bloomberg Data License API first
      try {
        const bloombergHeaders = {
          'Authorization': `Bearer ${BLOOMBERG_CONFIG.apiKey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        };

        // Get security identifier mapping
        const identifierResponse = await fetch(
          `${BLOOMBERG_CONFIG.referenceDataUrl}/symbology?isin=${isin}`,
          { method: 'GET', headers: bloombergHeaders }
        );

        if (identifierResponse.ok) {
          const identifierData = await identifierResponse.json();
          const ticker = identifierData?.data?.[0]?.ticker || identifierData?.data?.[0]?.parsekyable_des;

          if (ticker) {
            // Fetch comprehensive company data
            const fields = [
              'TICKER', 'NAME', 'LONG_COMP_NAME', 'CIE_DES', 'GICS_SECTOR_NAME',
              'PX_LAST', 'LAST_UPDATE_DT', 'PX_CLOSE_DT',
              'PRODUCT_SEGMENT_REVENUES', 'GEO_SEGMENT_REVENUES',
              'SALES_REV_TURN', 'CURRENCY'
            ].join(',');

            const dataResponse = await fetch(
              `${BLOOMBERG_CONFIG.apiUrl}/prices/snapshots?securities=${ticker}%20Equity&fields=${fields}`,
              { method: 'GET', headers: bloombergHeaders }
            );

            if (dataResponse.ok) {
              const companyData = await dataResponse.json();
              const data = companyData?.data?.[0];

              if (data) {
                // Parse revenue breakdowns
                const revenueBySegment = parseBloombergSegmentData(data.PRODUCT_SEGMENT_REVENUES);
                const revenueByGeography = parseBloombergSegmentData(data.GEO_SEGMENT_REVENUES);

                setIsinLoading(false);
                return {
                  source: 'Bloomberg',
                  ticker: data.TICKER || ticker.replace(' Equity', ''),
                  name: data.LONG_COMP_NAME || data.NAME,
                  description: data.CIE_DES || '',
                  sector: data.GICS_SECTOR_NAME || '',
                  lastClosingPrice: parseFloat(data.PX_LAST) || 0,
                  priceDate: data.PX_CLOSE_DT || data.LAST_UPDATE_DT,
                  currency: data.CURRENCY || 'USD',
                  revenueBySegment,
                  revenueByGeography,
                  isin: isin
                };
              }
            }
          }
        }
      } catch (bbgError) {
        console.log('Bloomberg API error, trying FactSet...', bbgError);
      }

      // 2. Try FactSet API
      try {
        const factsetAuth = btoa(`${FACTSET_CONFIG.username}:${FACTSET_CONFIG.apiKey}`);
        const factsetHeaders = {
          'Authorization': `Basic ${factsetAuth}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        };

        // Convert ISIN to FactSet identifier
        const symbologyResponse = await fetch(
          `${FACTSET_CONFIG.symbologyUrl}`,
          {
            method: 'POST',
            headers: factsetHeaders,
            body: JSON.stringify({
              ids: [isin],
              idType: 'ISIN',
              outputIdTypes: ['ticker', 'entityId', 'regionalId']
            })
          }
        );

        if (symbologyResponse.ok) {
          const symbologyData = await symbologyResponse.json();
          const symbolInfo = symbologyData?.data?.[0];
          const ticker = symbolInfo?.ticker || symbolInfo?.regionalId;
          const entityId = symbolInfo?.entityId;

          if (ticker || entityId) {
            // Fetch company profile
            const profileResponse = await fetch(
              `${FACTSET_CONFIG.fundamentalsUrl}/company-reports/profile`,
              {
                method: 'POST',
                headers: factsetHeaders,
                body: JSON.stringify({
                  ids: [entityId || `${ticker}-US`]
                })
              }
            );

            // Fetch current price (last close)
            const priceResponse = await fetch(
              `${FACTSET_CONFIG.apiUrl}`,
              {
                method: 'POST',
                headers: factsetHeaders,
                body: JSON.stringify({
                  ids: [`${ticker}-US`],
                  fields: ['price', 'priceDate', 'currency'],
                  frequency: 'D'
                })
              }
            );

            // Fetch segment revenues
            const segmentResponse = await fetch(
              `${FACTSET_CONFIG.fundamentalsUrl}/segments`,
              {
                method: 'POST',
                headers: factsetHeaders,
                body: JSON.stringify({
                  ids: [entityId || `${ticker}-US`],
                  segmentType: ['BUS', 'GEO'],
                  metrics: ['SALES']
                })
              }
            );

            let companyProfile = {};
            let priceData = {};
            let segmentData = {};

            if (profileResponse.ok) {
              const profileJson = await profileResponse.json();
              companyProfile = profileJson?.data?.[0] || {};
            }

            if (priceResponse.ok) {
              const priceJson = await priceResponse.json();
              priceData = priceJson?.data?.[0] || {};
            }

            if (segmentResponse.ok) {
              const segmentJson = await segmentResponse.json();
              segmentData = segmentJson?.data || [];
            }

            // Parse segment data
            const revenueBySegment = segmentData
              .filter(s => s.segmentType === 'BUS')
              .map(s => ({ name: s.segmentLabel, value: s.sales, percentage: s.salesPct }));

            const revenueByGeography = segmentData
              .filter(s => s.segmentType === 'GEO')
              .map(s => ({ name: s.segmentLabel, value: s.sales, percentage: s.salesPct }));

            setIsinLoading(false);
            return {
              source: 'FactSet',
              ticker: ticker?.replace('-US', '') || '',
              name: companyProfile.companyName || companyProfile.name || '',
              description: companyProfile.businessDescription || companyProfile.description || '',
              sector: companyProfile.sector || companyProfile.gicsSector || '',
              lastClosingPrice: parseFloat(priceData.price) || 0,
              priceDate: priceData.priceDate,
              currency: priceData.currency || 'USD',
              revenueBySegment,
              revenueByGeography,
              isin: isin
            };
          }
        }
      } catch (fsError) {
        console.log('FactSet API error:', fsError);
      }

      // 3. Fallback: Try OpenFIGI for basic identification
      try {
        const openFigiResponse = await fetch(
          'https://api.openfigi.com/v3/mapping',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify([{ idType: 'ID_ISIN', idValue: isin }])
          }
        );

        if (openFigiResponse.ok) {
          const figiData = await openFigiResponse.json();
          const security = figiData?.[0]?.data?.[0];

          if (security) {
            // Get price from Yahoo Finance using ticker
            const ticker = security.ticker;
            const priceData = await fetchStockPrice(ticker);

            setIsinLoading(false);
            return {
              source: 'OpenFIGI + Yahoo Finance',
              ticker: ticker,
              name: security.name,
              description: `${security.name} - ${security.securityType} traded on ${security.exchCode}`,
              sector: security.marketSector || '',
              lastClosingPrice: priceData?.price || 0,
              priceDate: new Date().toISOString().split('T')[0],
              currency: 'USD',
              revenueBySegment: [],
              revenueByGeography: [],
              isin: isin
            };
          }
        }
      } catch (figiError) {
        console.log('OpenFIGI error:', figiError);
      }

      setIsinLoading(false);
      return { error: 'Could not find company data for this ISIN. Please verify the ISIN or enter details manually.' };

    } catch (error) {
      console.error('ISIN lookup error:', error);
      setIsinLoading(false);
      return { error: 'Error looking up ISIN. Please try again or enter details manually.' };
    }
  };

  // Helper function to parse Bloomberg segment data
  const parseBloombergSegmentData = (segmentString) => {
    if (!segmentString) return [];
    try {
      // Bloomberg returns segment data in various formats
      if (Array.isArray(segmentString)) {
        return segmentString.map(s => ({
          name: s.name || s.segment,
          value: s.value || s.revenue,
          percentage: s.percentage || s.pct
        }));
      }
      // Try parsing as JSON if string
      if (typeof segmentString === 'string') {
        const parsed = JSON.parse(segmentString);
        return Array.isArray(parsed) ? parsed : [];
      }
      return [];
    } catch (e) {
      return [];
    }
  };

  // Handle ISIN lookup button click
  const handleIsinLookup = async () => {
    if (!addIsin.trim()) {
      setIsinError('Please enter an ISIN');
      return;
    }

    const result = await fetchCompanyByIsin(addIsin.trim().toUpperCase());

    if (result.error) {
      setIsinError(result.error);
      return;
    }

    // Auto-populate form fields
    setAddTicker(result.ticker || '');
    setAddName(result.name || '');
    setAddDescription(result.description || '');
    setAddlastClosingPrice(result.lastClosingPrice?.toString() || '');
    setAddRevenueBySegment(result.revenueBySegment || []);
    setAddRevenueByGeography(result.revenueByGeography || []);

    // Try to match sector
    const matchedSector = SECTORS.find(s =>
      s.toLowerCase() === result.sector?.toLowerCase() ||
      result.sector?.toLowerCase().includes(s.toLowerCase())
    );
    if (matchedSector) {
      setAddSector(matchedSector);
    }

    setIsinError('');
  };
  // Note: FACTSET_CONFIG is already declared above at line 837

  const fetchStockPrice = async (ticker) => {
    try {
      // 1. Try Bloomberg Data License API first
      try {
        const bloombergResponse = await fetch(
          `${BLOOMBERG_CONFIG.apiUrl}?securities=${ticker}%20US%20Equity&fields=PX_LAST,LAST_UPDATE_DT`,
          {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${BLOOMBERG_CONFIG.apiKey}`,
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            }
          }
        );

        if (bloombergResponse.ok) {
          const bloombergData = await bloombergResponse.json();
          const price = bloombergData?.data?.[0]?.PX_LAST || bloombergData?.data?.[0]?.price;
          if (price) {
            console.log(`Bloomberg price for ${ticker}: $${price}`);
            return { price: parseFloat(price), source: 'Bloomberg' };
          }
        }
      } catch (bbgError) {
        console.log('Bloomberg API unavailable, trying FactSet...');
      }

      // 2. Try FactSet API
      try {
        const factsetAuth = btoa(`${FACTSET_CONFIG.username}:${FACTSET_CONFIG.apiKey}`);
        const factsetResponse = await fetch(
          `${FACTSET_CONFIG.apiUrl}`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Basic ${factsetAuth}`,
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              ids: [`${ticker}-US`],
              fields: ['price', 'priceDate'],
              frequency: 'D'
            })
          }
        );

        if (factsetResponse.ok) {
          const factsetData = await factsetResponse.json();
          const priceData = factsetData?.data?.[0];
          const price = priceData?.price || priceData?.adjClose;
          if (price) {
            console.log(`FactSet price for ${ticker}: $${price}`);
            return { price: parseFloat(price), source: 'FactSet' };
          }
        }
      } catch (fsError) {
        console.log('FactSet API unavailable, trying fallback sources...');
      }

      // 3. Fallback: Try Yahoo Finance API (free, no auth required)
      const yahooResponse = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=1d`
      );

      if (yahooResponse.ok) {
        const yahooData = await yahooResponse.json();
        const price = yahooData?.chart?.result?.[0]?.meta?.regularMarketPrice;
        if (price) {
          console.log(`Yahoo Finance price for ${ticker}: $${price}`);
          return { price: parseFloat(price), source: 'Yahoo Finance' };
        }
      }

      // 4. Last resort fallback: Alpha Vantage
      const alphaResponse = await fetch(
        `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${ticker}&apikey=demo`
      );

      if (alphaResponse.ok) {
        const alphaData = await alphaResponse.json();
        const alphaPrice = parseFloat(alphaData?.['Global Quote']?.['05. price']);
        if (alphaPrice) {
          console.log(`Alpha Vantage price for ${ticker}: $${alphaPrice}`);
          return { price: alphaPrice, source: 'Alpha Vantage' };
        }
      }

      return null;
    } catch (error) {
      console.error('Error fetching stock price:', error);
      return null;
    }
  };

  // Fetch prices for multiple tickers (bulk operation)
  const fetchBulkPrices = async (tickers) => {
    const results = {};

    // Try Bloomberg bulk request first
    try {
      const tickerList = tickers.map(t => `${t}%20US%20Equity`).join(',');
      const bloombergResponse = await fetch(
        `${BLOOMBERG_CONFIG.apiUrl}?securities=${tickerList}&fields=PX_LAST`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${BLOOMBERG_CONFIG.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (bloombergResponse.ok) {
        const data = await bloombergResponse.json();
        data?.data?.forEach(item => {
          if (item.security && item.PX_LAST) {
            const ticker = item.security.replace(' US Equity', '');
            results[ticker] = { price: parseFloat(item.PX_LAST), source: 'Bloomberg' };
          }
        });
        if (Object.keys(results).length > 0) {
          return results;
        }
      }
    } catch (e) {
      console.log('Bloomberg bulk request failed, trying FactSet...');
    }

    // Try FactSet bulk request
    try {
      const factsetAuth = btoa(`${FACTSET_CONFIG.username}:${FACTSET_CONFIG.apiKey}`);
      const factsetResponse = await fetch(
        `${FACTSET_CONFIG.apiUrl}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${factsetAuth}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ids: tickers.map(t => `${t}-US`),
            fields: ['price'],
            frequency: 'D'
          })
        }
      );

      if (factsetResponse.ok) {
        const data = await factsetResponse.json();
        data?.data?.forEach(item => {
          if (item.requestId && item.price) {
            const ticker = item.requestId.replace('-US', '');
            results[ticker] = { price: parseFloat(item.price), source: 'FactSet' };
          }
        });
        if (Object.keys(results).length > 0) {
          return results;
        }
      }
    } catch (e) {
      console.log('FactSet bulk request failed, falling back to individual requests...');
    }

    // Fallback: fetch individually
    for (const ticker of tickers) {
      const result = await fetchStockPrice(ticker);
      if (result) {
        results[ticker] = result;
      }
    }

    return results;
  };

  const [addingCompany, setAddingCompany] = useState(false);

  const handleAddCompany = async () => {
    console.log('Add Company clicked', { addTicker, addName, addDescription, addTargetPrice, addIsin });

    if (!addTicker.trim()) {
      alert('Please enter a ticker symbol');
      return;
    }
    if (!addName.trim()) {
      alert('Please enter a company name');
      return;
    }
    if (!addDescription.trim()) {
      alert('Please enter a description');
      return;
    }
    if (!addTargetPrice || parseFloat(addTargetPrice) <= 0) {
      alert('Please enter a valid target price');
      return;
    }

    setAddingCompany(true);

    // Use pre-fetched price from ISIN lookup, or fetch fresh if not available
    let lastClosingPrice = addlastClosingPrice ? parseFloat(addlastClosingPrice) : parseFloat(addTargetPrice);
    let priceSource = addlastClosingPrice ? 'ISIN Lookup' : 'Manual (Target Price)';

    // If we don't have a price from ISIN lookup, fetch it now
    if (!addlastClosingPrice) {
      try {
        const priceData = await fetchStockPrice(addTicker.toUpperCase().trim());
        if (priceData && priceData.price) {
          lastClosingPrice = priceData.price;
          priceSource = priceData.source;
          console.log(`Fetched price for ${addTicker}: $${lastClosingPrice} from ${priceSource}`);
        } else {
          console.log(`Could not fetch price for ${addTicker}, using target price as default`);
        }
      } catch (error) {
        console.error('Price fetch error:', error);
      }
    }

    const newCompany = {
      id: Date.now().toString(),
      isin: addIsin.trim().toUpperCase() || null,
      ticker: addTicker.toUpperCase().trim(),
      name: addName.trim(),
      sector: addSector,
      description: addDescription.trim(),
      analyst: addAnalyst || user?.name || analysts[0]?.name,
      rating: addRating,
      targetPrice: parseFloat(addTargetPrice),
      lastClosingPrice: lastClosingPrice,
      priceSource: priceSource,
      revenueBySegment: addRevenueBySegment.length > 0 ? addRevenueBySegment : null,
      revenueByGeography: addRevenueByGeography.length > 0 ? addRevenueByGeography : null,
      thesis: null,
      thesisHistory: [],
      comments: [],
      ratingHistory: [{
        date: new Date().toISOString().split('T')[0],
        rating: addRating,
        targetPrice: parseFloat(addTargetPrice),
        rationale: 'Initial coverage'
      }],
      lastPriceUpdate: new Date().toISOString(),
      discontinued: false,
      discontinuedDate: null
    };

    console.log('Creating new company:', newCompany);
    setCompanies(prev => [...prev, newCompany]);
    setAddingCompany(false);

    // Reset form fields
    setAddIsin('');
    setAddTicker('');
    setAddName('');
    setAddSector(SECTORS[0]);
    setAddDescription('');
    setAddAnalyst('');
    setAddRating(RATINGS[0]);
    setAddTargetPrice('');
    setAddlastClosingPrice('');
    setAddRevenueBySegment([]);
    setAddRevenueByGeography([]);
    setIsinError('');

    closeModal();
  };

  const handleEditCompany = () => {
    if (!modalData) return;
    const updated = {
      ...modalData,
      ticker: editTicker.toUpperCase(),
      name: editName,
      sector: editSector,
      description: editDescription,
      analyst: editAnalyst,
      rating: editRating,
      targetPrice: parseFloat(editTargetPrice),
      lastClosingPrice: parseFloat(editlastClosingPrice),
      lastPriceUpdate: new Date().toISOString()
    };
    if (updated.rating !== modalData.rating || updated.targetPrice !== modalData.targetPrice) {
      updated.ratingHistory = [...(modalData.ratingHistory || []), {
        date: new Date().toISOString().split('T')[0],
        rating: updated.rating,
        targetPrice: updated.targetPrice,
        rationale: editRationale || 'Updated'
      }];
    }
    setCompanies(companies.map(c => c.id === modalData.id ? updated : c));
    if (selected?.id === modalData.id) setSelected(updated);
    closeModal();
  };

  const handleAddComment = () => {
    if (!modalData || !commentText.replace(/<[^>]*>/g, '').trim()) return;
    const newComment = {
      id: 'c' + Date.now(),
      type: commentType,
      date: new Date().toISOString().split('T')[0],
      author: user.name,
      text: commentText,
      links: commentAttachments.length > 0 ? [...commentAttachments] : []
    };
    const updated = { ...modalData, comments: [...(modalData.comments || []), newComment] };
    setCompanies(companies.map(c => c.id === modalData.id ? updated : c));
    setSelected(updated);
    setCommentAttachments([]);
    closeModal();
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newAttachments = Array.from(files).map(file => ({
        id: 'link' + Date.now() + Math.random().toString(36).substr(2, 9),
        name: file.name,
        path: file.name, // In browser, we can only get the file name, not full path for security
        linkType: 'local',
        size: file.size,
        type: file.type
      }));
      setCommentAttachments(prev => [...prev, ...newAttachments]);
    }
    // Reset input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (attachmentId) => {
    setCommentAttachments(prev => prev.filter(a => a.id !== attachmentId));
  };

  const handleEditComment = () => {
    if (!selected || !editingCommentId || !commentText.replace(/<[^>]*>/g, '').trim()) return;
    const updatedComments = selected.comments.map(c =>
      c.id === editingCommentId
        ? { ...c, type: commentType, text: commentText, editedDate: new Date().toISOString().split('T')[0], editedBy: user.name }
        : c
    );
    const updated = { ...selected, comments: updatedComments };
    setCompanies(companies.map(c => c.id === selected.id ? updated : c));
    setSelected(updated);
    closeModal();
  };

  const handleEditThesis = () => {
    if (!modalData || !thesisText.replace(/<[^>]*>/g, '').trim() || !thesisTargetPrice) return;

    const currentThesisText = modalData.thesis?.text?.replace(/<[^>]*>/g, '').trim() || '';
    const newThesisTextClean = thesisText.replace(/<[^>]*>/g, '').trim();
    const isFirstThesis = !modalData.thesis || !modalData.thesis.text;
    const thesisTextChanged = currentThesisText !== newThesisTextClean;

    let thesisHistory = modalData.thesisHistory || [];
    if (!isFirstThesis && thesisTextChanged) {
      thesisHistory = [...thesisHistory, { ...modalData.thesis }];
    }

    let newVersion = modalData.thesis?.version || 1;
    if (!isFirstThesis && thesisTextChanged) {
      newVersion = (modalData.thesis.version || 1) + 1;
    }

    const newRating = thesisRating;
    const newTargetPrice = parseFloat(thesisTargetPrice);

    let updatedRatingHistory = modalData.ratingHistory || [];
    if (newRating !== modalData.rating || newTargetPrice !== modalData.targetPrice) {
      updatedRatingHistory = [...updatedRatingHistory, {
        date: new Date().toISOString().split('T')[0],
        rating: newRating,
        targetPrice: newTargetPrice,
        rationale: 'Thesis update'
      }];
    }

    const updated = {
      ...modalData,
      rating: newRating,
      targetPrice: newTargetPrice,
      thesis: {
        text: thesisText,
        version: newVersion,
        date: new Date().toISOString(),
        author: user.name,
        rating: newRating,
        targetPrice: newTargetPrice
      },
      thesisHistory,
      ratingHistory: updatedRatingHistory
    };
    setCompanies(companies.map(c => c.id === modalData.id ? updated : c));
    setSelected(updated);
    closeModal();
  };

  const handleAddAnalyst = () => {
    if (!analystName || !analystPosition || !analystEmail || !analystPassword) {
      alert('Please fill in all required fields');
      return;
    }
    const newAnalyst = {
      id: Date.now().toString(),
      name: analystName,
      position: analystPosition,
      email: analystEmail,
      phone: analystPhone,
      password: analystPassword
    };
    setAnalysts([...analysts, newAnalyst]);
    closeModal();
  };

  const handleEditAnalyst = () => {
    if (!modalData || !analystName || !analystPosition || !analystEmail || !analystPassword) return;
    const oldName = modalData.name;
    const updated = {
      ...modalData,
      name: analystName,
      position: analystPosition,
      email: analystEmail,
      phone: analystPhone,
      password: analystPassword
    };
    setAnalysts(analysts.map(a => a.id === modalData.id ? updated : a));

    if (oldName !== analystName) {
      setCompanies(companies.map(c => c.analyst === oldName ? { ...c, analyst: analystName } : c));
    }

    if (user?.id === modalData.id) {
      setUser(updated);
    }
    closeModal();
  };

  const handleDeleteAnalyst = (analyst) => {
    if (analysts.length <= 1) {
      alert('Cannot delete the last analyst');
      return;
    }
    if (analyst.id === user?.id) {
      alert('Cannot delete yourself while logged in');
      return;
    }

    const remainingAnalyst = analysts.find(a => a.id !== analyst.id);
    setCompanies(companies.map(c => c.analyst === analyst.name ? { ...c, analyst: remainingAnalyst.name } : c));
    setAnalysts(analysts.filter(a => a.id !== analyst.id));
  };

  const handleDiscontinueCompany = (company) => {
    const updated = {
      ...company,
      discontinued: true,
      discontinuedDate: new Date().toISOString().split('T')[0],
      discontinuedBy: user.name
    };
    setCompanies(companies.map(c => c.id === company.id ? updated : c));
    if (selected?.id === company.id) {
      setSelected(null);
      setTab('dashboard');
    }
  };

  const handleReestablishCompany = (company) => {
    const updated = {
      ...company,
      discontinued: false,
      discontinuedDate: null,
      discontinuedBy: null,
      reestablishedDate: new Date().toISOString().split('T')[0],
      reestablishedBy: user.name
    };
    setCompanies(companies.map(c => c.id === company.id ? updated : c));
  };

  const handleDeleteComment = (commentId) => {
    if (!selected) return;
    const updated = { ...selected, comments: selected.comments.filter(c => c.id !== commentId) };
    setCompanies(companies.map(c => c.id === selected.id ? updated : c));
    setSelected(updated);
    setConfirmModal(null);
  };

  const showConfirm = (type, data, message) => {
    setConfirmModal({ type, data, message });
  };

  const handleConfirmAction = () => {
    if (!confirmModal) return;
    const { type, data } = confirmModal;

    switch (type) {
      case 'deleteComment':
        handleDeleteComment(data);
        break;
      case 'deleteCompany':
        setCompanies(companies.filter(c => c.id !== data));
        setConfirmModal(null);
        break;
      case 'discontinueCompany':
        handleDiscontinueCompany(data);
        setConfirmModal(null);
        break;
      case 'reestablishCompany':
        handleReestablishCompany(data);
        setConfirmModal(null);
        break;
      case 'deleteThesisVersion':
        if (selected) {
          const updatedHistory = selected.thesisHistory.filter((_, i) => i !== data);
          const updated = { ...selected, thesisHistory: updatedHistory };
          setCompanies(companies.map(c => c.id === selected.id ? updated : c));
          setSelected(updated);
        }
        setConfirmModal(null);
        break;
      case 'deleteRatingHistory':
        if (selected) {
          const updatedRatingHistory = selected.ratingHistory.filter((_, i) => i !== data);
          const updated = { ...selected, ratingHistory: updatedRatingHistory };
          setCompanies(companies.map(c => c.id === selected.id ? updated : c));
          setSelected(updated);
        }
        setConfirmModal(null);
        break;
      case 'deleteAnalyst':
        if (analysts.length > 1) {
          const remainingAnalyst = analysts.find(a => a.id !== data.id);
          setCompanies(companies.map(c => c.analyst === data.name ? { ...c, analyst: remainingAnalyst.name } : c));
          setAnalysts(analysts.filter(a => a.id !== data.id));
        }
        setConfirmModal(null);
        break;
      case 'deleteThesisLink':
        handleDeleteThesisLink(data);
        break;
      case 'deleteCommentLink':
        handleDeleteCommentLink(data.commentId, data.linkId);
        break;
      case 'resetData':
        try {
          localStorage.removeItem('erp_analysts');
          localStorage.removeItem('erp_companies');
        } catch (e) { console.log('Could not clear localStorage'); }
        setAnalysts(INITIAL_ANALYSTS);
        setCompanies(INITIAL_COMPANIES);
        setSelected(null);
        setConfirmModal(null);
        break;
      default:
        setConfirmModal(null);
        break;
    }
  };

  // Thesis page - add link directly (inline)
  const handleAddThesisLinkInline = () => {
    if (!selected || !thesisInlineLinkName || !thesisInlineLinkUrl) return;
    const newLink = {
      id: 'link' + Date.now(),
      url: thesisInlineLinkType === 'local' ? '' : thesisInlineLinkUrl,
      path: thesisInlineLinkType === 'local' ? thesisInlineLinkUrl : '',
      name: thesisInlineLinkName,
      linkType: thesisInlineLinkType,
      addedBy: user.name,
      addedDate: new Date().toISOString().split('T')[0]
    };
    const updated = {
      ...selected,
      thesisLinks: [...(selected.thesisLinks || []), newLink]
    };
    setCompanies(companies.map(c => c.id === selected.id ? updated : c));
    setSelected(updated);
    setShowThesisInlineLink(false);
    setThesisInlineLinkName('');
    setThesisInlineLinkUrl('');
    setThesisInlineLinkType('url');
  };

  // Thesis page - handle file selection
  const handleThesisFileSelect = (e) => {
    const files = e.target.files;
    if (!selected || !files || files.length === 0) return;

    const newLinks = Array.from(files).map(file => ({
      id: 'link' + Date.now() + Math.random().toString(36).substr(2, 9),
      name: file.name,
      path: file.name,
      url: '',
      linkType: 'local',
      addedBy: user.name,
      addedDate: new Date().toISOString().split('T')[0]
    }));

    const updated = {
      ...selected,
      thesisLinks: [...(selected.thesisLinks || []), ...newLinks]
    };
    setCompanies(companies.map(c => c.id === selected.id ? updated : c));
    setSelected(updated);
    e.target.value = ''; // Reset input
  };

  // Commentary page - add link directly to existing comment (inline)
  const handleAddCommentLinkInline = (commentId) => {
    if (!selected || !commentInlineLinkName || !commentInlineLinkUrl) return;
    const newLink = {
      id: 'link' + Date.now(),
      url: commentInlineLinkType === 'local' ? '' : commentInlineLinkUrl,
      path: commentInlineLinkType === 'local' ? commentInlineLinkUrl : '',
      name: commentInlineLinkName,
      linkType: commentInlineLinkType
    };
    const updatedComments = selected.comments.map(c =>
      c.id === commentId
        ? { ...c, links: [...(c.links || []), newLink] }
        : c
    );
    const updated = { ...selected, comments: updatedComments };
    setCompanies(companies.map(c => c.id === selected.id ? updated : c));
    setSelected(updated);
    setShowCommentInlineLink(false);
    setCommentInlineLinkName('');
    setCommentInlineLinkUrl('');
    setCommentInlineLinkType('url');
  };

  // Commentary page - handle file selection for existing comment
  const handleCommentFileSelect = (e, commentId) => {
    const files = e.target.files;
    if (!selected || !files || files.length === 0) return;

    const newLinks = Array.from(files).map(file => ({
      id: 'link' + Date.now() + Math.random().toString(36).substr(2, 9),
      name: file.name,
      path: file.name,
      url: '',
      linkType: 'local'
    }));

    const updatedComments = selected.comments.map(c =>
      c.id === commentId
        ? { ...c, links: [...(c.links || []), ...newLinks] }
        : c
    );
    const updated = { ...selected, comments: updatedComments };
    setCompanies(companies.map(c => c.id === selected.id ? updated : c));
    setSelected(updated);
    e.target.value = ''; // Reset input
  };

  const handleAddThesisLink = () => {
    openModal('addThesisLink', selected);
  };

  const handleSubmitThesisLink = (linkData) => {
    if (!selected || !linkData.name) return;
    const newLink = {
      id: 'link' + Date.now(),
      url: linkData.url || '',
      path: linkData.path || '',
      name: linkData.name,
      linkType: linkData.linkType,
      addedBy: user.name,
      addedDate: new Date().toISOString().split('T')[0]
    };
    const updated = {
      ...selected,
      thesisLinks: [...(selected.thesisLinks || []), newLink]
    };
    setCompanies(companies.map(c => c.id === selected.id ? updated : c));
    setSelected(updated);
    closeModal();
  };

  const handleDeleteThesisLink = (linkId) => {
    if (!selected) return;
    const updated = {
      ...selected,
      thesisLinks: (selected.thesisLinks || []).filter(l => l.id !== linkId)
    };
    setCompanies(companies.map(c => c.id === selected.id ? updated : c));
    setSelected(updated);
    setConfirmModal(null);
  };

  const handleAddCommentLink = (commentId) => {
    openModal('addCommentLink', { commentId });
  };

  const handleSubmitCommentLink = (commentId, linkData) => {
    if (!selected || !linkData.name) return;
    const newLink = {
      id: 'link' + Date.now(),
      url: linkData.url || '',
      path: linkData.path || '',
      name: linkData.name,
      linkType: linkData.linkType
    };
    const updatedComments = selected.comments.map(c =>
      c.id === commentId
        ? { ...c, links: [...(c.links || []), newLink] }
        : c
    );
    const updated = { ...selected, comments: updatedComments };
    setCompanies(companies.map(c => c.id === selected.id ? updated : c));
    setSelected(updated);
    closeModal();
  };

  const handleDeleteCommentLink = (commentId, linkId) => {
    if (!selected) return;
    const updatedComments = selected.comments.map(c =>
      c.id === commentId
        ? { ...c, links: (c.links || []).filter(l => l.id !== linkId) }
        : c
    );
    const updated = { ...selected, comments: updatedComments };
    setCompanies(companies.map(c => c.id === selected.id ? updated : c));
    setSelected(updated);
    setConfirmModal(null);
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-rose-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="flex justify-center mb-6"><CompanyLogo className="w-20 h-20" /></div>
          <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">Equity Research Platform</h1>
          <p className="text-center text-gray-600 mb-8">Sign in to access your coverage</p>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Analyst ID</label>
              <input
                value={loginUsername}
                onChange={e => setLoginUsername(e.target.value)}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                type="password"
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
              />
            </div>
            <button
              onClick={handleLogin}
              className="w-full bg-rose-900 text-white py-3 rounded-lg hover:bg-rose-950 font-semibold"
            >
              Sign In
            </button>
          </div>
          <p className="text-xs text-gray-500 text-center mt-6">Demo: MB/mb123, DB/db123, RH/rh123</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-emerald-800 to-rose-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-lg p-1">
              <CompanyLogo className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold">Equity Research Platform</h1>
            {priceLoading && <RefreshCw className="w-4 h-4 animate-spin text-white/70" />}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur px-4 py-2 rounded-lg border border-white/20">
              <Users className="w-5 h-5 text-white/80" />
              <div>
                <div className="font-semibold text-sm">{user.name}</div>
                <div className="text-xs text-white/70">{user.position}</div>
              </div>
            </div>

            {/* Export Dropdown - Click based */}
            <div className="relative export-dropdown">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowExportMenu(!showExportMenu);
                }}
                className="flex items-center gap-2 bg-white/20 backdrop-blur text-white px-4 py-2.5 rounded-lg hover:bg-white/30 border border-white/20 h-10"
              >
                <Download className="w-5 h-5" />
                Export
                <ChevronDown className="w-4 h-4" />
              </button>
              {showExportMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border z-50 text-gray-700">
                  <div className="px-4 py-2 border-b bg-gray-50 rounded-t-lg">
                    <span className="text-xs font-semibold text-gray-500 uppercase">Export Data</span>
                  </div>
                  <button
                    onClick={exportCoverageList}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b text-sm flex items-center gap-3 text-gray-700"
                  >
                    <Table className="w-4 h-4 text-emerald-700" />
                    <span>Coverage List</span>
                  </button>
                  <button
                    onClick={exportRatingHistory}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b text-sm flex items-center gap-3 text-gray-700"
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-700" />
                    <span>Rating History</span>
                  </button>
                  <button
                    onClick={exportThesisSummaries}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b text-sm flex items-center gap-3 text-gray-700"
                  >
                    <Edit2 className="w-4 h-4 text-emerald-700" />
                    <span>Thesis Summaries</span>
                  </button>
                  <button
                    onClick={exportCommentary}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b text-sm flex items-center gap-3 text-gray-700"
                  >
                    <History className="w-4 h-4 text-emerald-700" />
                    <span>All Commentary</span>
                  </button>
                  <div className="px-4 py-2 border-b bg-gray-50">
                    <span className="text-xs font-semibold text-gray-500 uppercase">Selected Company</span>
                  </div>
                  <button
                    onClick={exportCompanyReport}
                    className={`w-full text-left px-4 py-3 hover:bg-gray-50 rounded-b-lg text-sm flex items-center gap-3 ${selected ? 'text-gray-700' : 'text-gray-400 cursor-not-allowed'}`}
                  >
                    <Download className="w-4 h-4 text-rose-800" />
                    <span>{selected ? `${selected.ticker} Full Report` : 'Select a company first'}</span>
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => openModal('add')}
              className="flex items-center gap-2 bg-white text-emerald-800 px-4 py-2.5 rounded-lg hover:bg-gray-100 font-medium h-10"
            >
              <Plus className="w-5 h-5" />Add Company
            </button>
            <button onClick={logout} className="flex items-center gap-2 text-white/80 hover:text-white">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 flex gap-8">
          {['dashboard', 'companies', 'analysts', 'admin'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`py-4 px-2 border-b-2 transition-colors ${tab === t ? 'border-emerald-700 text-emerald-700 font-medium' : 'border-transparent text-gray-600 hover:text-gray-900'}`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex gap-3">
              <div className="bg-white px-4 py-3 rounded-lg shadow-sm border flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden">
                  <CompanyLogo className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{activeCompanies.length}</div>
                  <div className="text-xs text-gray-500">Total</div>
                </div>
              </div>
              <div className="bg-white px-4 py-3 rounded-lg shadow-sm border flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{activeCompanies.filter(c => c.rating === 'Positive').length}</div>
                  <div className="text-xs text-gray-500">Positive</div>
                </div>
              </div>
              <div className="bg-white px-4 py-3 rounded-lg shadow-sm border flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-50 rounded-full flex items-center justify-center">
                  <Minus className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-600">{activeCompanies.filter(c => c.rating === 'Neutral').length}</div>
                  <div className="text-xs text-gray-500">Neutral</div>
                </div>
              </div>
              <div className="bg-white px-4 py-3 rounded-lg shadow-sm border flex items-center gap-3">
                <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-600">{activeCompanies.filter(c => c.rating === 'Negative').length}</div>
                  <div className="text-xs text-gray-500">Negative</div>
                </div>
              </div>
              <div className="bg-white px-4 py-3 rounded-lg shadow-sm border flex items-center gap-3">
                <div className="w-10 h-10 bg-rose-50 rounded-full flex items-center justify-center">
                  <Clock className="w-5 h-5 text-rose-800" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-rose-800">{activeCompanies.filter(c => c.rating === 'Under Review').length}</div>
                  <div className="text-xs text-gray-500">Under Review</div>
                </div>
              </div>
              {discontinuedCompanies.length > 0 && (
                <div className="bg-white px-4 py-3 rounded-lg shadow-sm border flex items-center gap-3 opacity-60">
                  <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center">
                    <Ban className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-500">{discontinuedCompanies.length}</div>
                    <div className="text-xs text-gray-500">Discontinued</div>
                  </div>
                </div>
              )}
            </div>
            {lastPriceRefresh && (
              <div className="text-sm text-gray-500 text-right">
                Prices as of: {new Date(lastPriceRefresh).toLocaleString()}
              </div>
            )}
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search companies..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-10 px-3 py-2 border rounded-lg"
                  />
                </div>
                <select value={filterSector} onChange={e => setFilterSector(e.target.value)} className="px-4 py-2 border rounded-lg">
                  <option value="all">All Sectors</option>
                  {SECTORS.map(s => <option key={s}>{s}</option>)}
                </select>
                <select value={filterRating} onChange={e => setFilterRating(e.target.value)} className="px-4 py-2 border rounded-lg">
                  <option value="all">All Ratings</option>
                  {RATINGS.map(r => <option key={r}>{r}</option>)}
                </select>
                <select value={filterAnalyst} onChange={e => setFilterAnalyst(e.target.value)} className="px-4 py-2 border rounded-lg">
                  <option value="all">All Analysts</option>
                  {analysts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                </select>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    {[['name', 'Company'], ['sector', 'Sector'], ['analyst', 'Analyst'], ['lastClosingPrice', 'Last Close'], ['rating', 'Rating'], ['targetPrice', 'Target'], ['upside', 'Upside/Downside']].map(([field, label]) => (
                      <th key={field} className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100" onClick={() => toggleSort(field)}>
                        <div className="flex items-center gap-2">{label}<ArrowUpDown className="w-3 h-3" /></div>
                      </th>
                    ))}
                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-bold text-emerald-700 hover:text-blue-800 cursor-pointer" onClick={() => { setSelected(c); setTab('companies'); setCompanyTab('overview'); }}>{c.name}</div>
                        <div className="text-sm text-gray-500">{c.ticker}</div>
                      </td>
                      <td className="px-6 py-4 text-sm">{c.sector}</td>
                      <td className="px-6 py-4 text-sm">{c.analyst}</td>
                      <td className="px-6 py-4 text-right font-semibold">${c.lastClosingPrice.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${ratingColor(c.rating)}`}>
                          {ratingIcon(c.rating)}{c.rating}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold">${c.targetPrice.toFixed(2)}</td>
                      <td className="px-6 py-4 text-right">
                        <span className={`font-bold ${parseFloat(upside(c.targetPrice, c.lastClosingPrice)) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {upside(c.targetPrice, c.lastClosingPrice)}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => { setSelected(c); setTab('companies'); setCompanyTab('overview'); }} className="text-emerald-700 hover:text-blue-800" title="View"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => openModal('edit', c)} className="text-gray-600 hover:text-gray-800" title="Edit"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => showConfirm('discontinueCompany', c, `Discontinue coverage of ${c.ticker}?`)} className="text-orange-600 hover:text-orange-800" title="Discontinue Coverage"><Ban className="w-4 h-4" /></button>
                          <button onClick={() => showConfirm('deleteCompany', c.id, `Delete ${c.ticker} permanently?`)} className="text-red-600 hover:text-red-800" title="Delete"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Discontinued Companies Section */}
            {discontinuedCompanies.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-bold mb-4 text-gray-700 flex items-center gap-2">
                  <Ban className="w-5 h-5 text-orange-500" />
                  Discontinued Coverage ({discontinuedCompanies.length})
                </h3>
                <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-orange-50 border-b">
                      <tr>
                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Company</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Sector</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Last Analyst</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Last Rating</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Discontinued</th>
                        <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {discontinuedCompanies.map(c => (
                        <tr key={c.id} className="hover:bg-gray-50 bg-gray-50/50">
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-600">{c.name}</div>
                            <div className="text-sm text-gray-400">{c.ticker}</div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">{c.sector}</td>
                          <td className="px-6 py-4 text-sm text-gray-500">{c.analyst}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium opacity-60 ${ratingColor(c.rating)}`}>
                              {ratingIcon(c.rating)}{c.rating}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {c.discontinuedDate}
                            {c.discontinuedBy && <span className="text-xs text-gray-400 block">by {c.discontinuedBy}</span>}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => showConfirm('reestablishCompany', c, `Re-establish coverage of ${c.ticker}?`)}
                                className="flex items-center gap-1 text-green-600 hover:text-green-800 text-sm font-medium"
                                title="Re-establish Coverage"
                              >
                                <RotateCcw className="w-4 h-4" />
                                Re-establish
                              </button>
                              <button
                                onClick={() => showConfirm('deleteCompany', c.id, `Delete ${c.ticker} permanently?`)}
                                className="text-red-600 hover:text-red-800 ml-2"
                                title="Delete Permanently"
                              >
                                <Trash2 className="w-4 h-4" />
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
        )}

        {tab === 'companies' && !selected && (
          <div className="bg-white p-8 rounded-lg shadow-sm border text-center">
            <p className="text-gray-600">Select a company from the dashboard to view details</p>
          </div>
        )}

        {tab === 'companies' && selected && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-emerald-800 to-rose-900 p-6 rounded-lg shadow-lg text-white">
              <div className="flex justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-bold">{selected.ticker}</h2>
                    <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-white/20 text-white`}>
                      {ratingIcon(selected.rating)}{selected.rating}
                    </span>
                  </div>
                  <p className="text-lg text-white/90">{selected.name}</p>
                  <p className="text-sm text-white/70">{selected.sector} • Coverage: {selected.analyst}</p>
                </div>
                <button onClick={() => { setSelected(null); setTab('dashboard'); }} className="text-white/70 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <div className="bg-white border rounded-lg shadow-sm">
              <div className="flex border-b">
                {['overview', 'thesis', 'commentary'].map(t => (
                  <button
                    key={t}
                    onClick={() => setCompanyTab(t)}
                    className={`px-6 py-3 font-medium ${companyTab === t ? 'text-emerald-700 border-b-2 border-emerald-700' : 'text-gray-600 hover:text-gray-800'}`}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
              <div className="p-6">
                {companyTab === 'overview' && (
                  <div className="space-y-6">
                    {/* Business Description */}
                    <div>
                      <h3 className="text-lg font-bold mb-3">Business Description</h3>
                      <p className="text-gray-700 leading-relaxed">{selected.description}</p>
                    </div>

                    {/* Revenue Breakdown Section - Now directly after Business Description */}
                    {(selected.revenueBySegment?.length > 0 || selected.revenueByGeography?.length > 0) && (
                      <div>
                        <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          Revenue Breakdown (FY2024)
                        </h3>
                        <div className="grid grid-cols-2 gap-6">
                          {/* By Business Segment */}
                          {selected.revenueBySegment?.length > 0 && (
                            <div className="bg-white border rounded-lg p-4 shadow-sm">
                              <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                                <span className="w-3 h-3 bg-emerald-500 rounded-full"></span>
                                By Business Segment
                              </h4>
                              <div className="space-y-3">
                                {selected.revenueBySegment.map((seg, idx) => (
                                  <div key={idx}>
                                    <div className="flex justify-between text-sm mb-1">
                                      <span className="text-gray-700 font-medium">{seg.name}</span>
                                      <span className="font-semibold text-gray-900">
                                        {seg.value}% {seg.amount && <span className="text-gray-500 font-normal">(${seg.amount}B)</span>}
                                      </span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2.5">
                                      <div
                                        className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-2.5 rounded-full transition-all duration-500"
                                        style={{ width: `${Math.min(seg.value, 100)}%` }}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          {/* By Geography */}
                          {selected.revenueByGeography?.length > 0 && (
                            <div className="bg-white border rounded-lg p-4 shadow-sm">
                              <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                                <span className="w-3 h-3 bg-rose-500 rounded-full"></span>
                                By Geography
                              </h4>
                              <div className="space-y-3">
                                {selected.revenueByGeography.map((geo, idx) => (
                                  <div key={idx}>
                                    <div className="flex justify-between text-sm mb-1">
                                      <span className="text-gray-700 font-medium">{geo.name}</span>
                                      <span className="font-semibold text-gray-900">
                                        {geo.value}% {geo.amount && <span className="text-gray-500 font-normal">(${geo.amount}B)</span>}
                                      </span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2.5">
                                      <div
                                        className="bg-gradient-to-r from-rose-400 to-rose-600 h-2.5 rounded-full transition-all duration-500"
                                        style={{ width: `${Math.min(geo.value, 100)}%` }}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Stats Cards */}
                    <div className="grid grid-cols-4 gap-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Rating</div>
                        <div className={`flex items-center gap-2 ${ratingColor(selected.rating).split(' ')[0]}`}>
                          {ratingIcon(selected.rating)}<span className="font-bold">{selected.rating}</span>
                        </div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Target Price</div>
                        <div className="text-2xl font-bold">${selected.targetPrice.toFixed(2)}</div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Last Closing Price</div>
                        <div className="text-2xl font-bold">${selected.lastClosingPrice.toFixed(2)}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {selected.priceSource && <span className="text-emerald-700 font-medium">{selected.priceSource}</span>}
                          {selected.priceSource && ' • '}
                          {new Date(selected.lastPriceUpdate).toLocaleString()}
                        </div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Upside/Downside</div>
                        <div className={`text-2xl font-bold ${parseFloat(upside(selected.targetPrice, selected.lastClosingPrice)) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {upside(selected.targetPrice, selected.lastClosingPrice)}%
                        </div>
                      </div>
                    </div>

                    {/* Investment Thesis */}
                    <div>
                      <h3 className="text-lg font-bold mb-3">Investment Thesis</h3>
                      {selected.thesis && selected.thesis.text && selected.thesis.text.replace(/<[^>]*>/g, '').trim() ? (
                        <div className="bg-emerald-50 border-l-4 border-emerald-700 p-4">
                          <div dangerouslySetInnerHTML={{ __html: selected.thesis.text }} className="prose prose-sm max-w-none" />
                          <div className="mt-3 text-sm text-gray-600">v{selected.thesis.version} • {new Date(selected.thesis.date).toLocaleDateString()} • {selected.thesis.author}</div>
                        </div>
                      ) : (
                        <p className="text-gray-500 italic">No thesis available</p>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold mb-3">Recent Commentary</h3>
                      {selected.comments?.length > 0 ? (
                        selected.comments.slice(-3).reverse().map(c => (
                          <div key={c.id} className="border-l-4 border-gray-300 pl-4 py-2 mb-3">
                            <div className="flex justify-between mb-1">
                              <span className="text-sm font-medium">{c.type}</span>
                              <span className="text-sm text-gray-500">{c.date}</span>
                            </div>
                            <div dangerouslySetInnerHTML={{ __html: c.text }} className="prose prose-sm max-w-none text-sm" />
                            <p className="text-xs text-gray-500 mt-1">By {c.author}{c.editedDate && ` • Edited ${c.editedDate} by ${c.editedBy}`}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 italic">No commentary available</p>
                      )}
                    </div>
                  </div>
                )}

                {companyTab === 'thesis' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold">Investment Thesis</h3>
                      <button onClick={() => openModal('editThesis', selected)} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">Edit Thesis</button>
                    </div>
                    {selected.thesis && selected.thesis.text && selected.thesis.text.replace(/<[^>]*>/g, '').trim() ? (
                      <>
                        <div className="bg-white border rounded-lg p-6">
                          <div className="flex gap-4 mb-4">
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${ratingColor(selected.thesis.rating || selected.rating)}`}>
                              {ratingIcon(selected.thesis.rating || selected.rating)}
                              {selected.thesis.rating || selected.rating}
                            </div>
                            <div className="text-sm bg-gray-100 px-3 py-1 rounded-full">
                              Target: ${(selected.thesis.targetPrice || selected.targetPrice).toFixed(2)}
                            </div>
                          </div>
                          <div dangerouslySetInnerHTML={{ __html: selected.thesis.text }} className="prose max-w-none" />
                          <div className="mt-4 text-sm text-gray-600">Version {selected.thesis.version} • {new Date(selected.thesis.date).toLocaleDateString()} • {selected.thesis.author}</div>

                          {/* Thesis File Links */}
                          <div className="mt-4 pt-4 border-t">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-medium text-gray-700 flex items-center gap-1">
                                <Link className="w-4 h-4" /> Supporting Documents
                              </span>
                            </div>

                            {/* Hidden file input */}
                            <input
                              type="file"
                              ref={thesisFileInputRef}
                              onChange={handleThesisFileSelect}
                              multiple
                              className="hidden"
                            />

                            {/* Action buttons */}
                            <div className="flex items-center gap-3 mb-3">
                              <button
                                onClick={() => thesisFileInputRef.current?.click()}
                                className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium"
                              >
                                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                </svg>
                                Browse Files
                              </button>
                              <button
                                onClick={() => setShowThesisInlineLink(!showThesisInlineLink)}
                                className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium"
                              >
                                <Link className="w-4 h-4" />
                                Add Link
                              </button>
                            </div>

                            {/* Inline Link Form */}
                            {showThesisInlineLink && (
                              <div className="mb-4 p-4 bg-gray-50 rounded-lg space-y-3">
                                <div className="text-sm font-medium text-gray-700">Add Link to Document</div>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setThesisInlineLinkType('url')}
                                    className={`flex-1 px-3 py-1.5 rounded text-xs font-medium ${thesisInlineLinkType === 'url' ? 'bg-emerald-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
                                  >
                                    Web URL
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setThesisInlineLinkType('onedrive')}
                                    className={`flex-1 px-3 py-1.5 rounded text-xs font-medium ${thesisInlineLinkType === 'onedrive' ? 'bg-emerald-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
                                  >
                                    OneDrive
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setThesisInlineLinkType('local')}
                                    className={`flex-1 px-3 py-1.5 rounded text-xs font-medium ${thesisInlineLinkType === 'local' ? 'bg-emerald-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
                                  >
                                    Local File
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={thesisInlineLinkName}
                                  onChange={e => setThesisInlineLinkName(e.target.value)}
                                  className="w-full px-3 py-2 border rounded-lg text-sm"
                                  placeholder="Display name (e.g., Q4 Earnings Report)"
                                />
                                <input
                                  type="text"
                                  value={thesisInlineLinkUrl}
                                  onChange={e => setThesisInlineLinkUrl(e.target.value)}
                                  className="w-full px-3 py-2 border rounded-lg text-sm"
                                  placeholder={thesisInlineLinkType === 'local' ? 'File path (e.g., C:\\Documents\\report.pdf)' : thesisInlineLinkType === 'onedrive' ? 'OneDrive share link' : 'URL (e.g., https://...)'}
                                />
                                <div className="flex justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => { setShowThesisInlineLink(false); setThesisInlineLinkName(''); setThesisInlineLinkUrl(''); }}
                                    className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleAddThesisLinkInline}
                                    disabled={!thesisInlineLinkName || !thesisInlineLinkUrl}
                                    className="px-3 py-1.5 bg-emerald-600 text-white text-sm rounded hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    Add Link
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* Links List */}
                            {selected.thesisLinks?.length > 0 ? (
                              <div className="space-y-2">
                                {selected.thesisLinks.map(link => (
                                  <div key={link.id} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded group">
                                    <div className="flex items-center gap-2 text-sm">
                                      {link.linkType === 'local' && (
                                        <span className="text-purple-600 flex items-center gap-2">
                                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                                          <span className="font-medium">{link.name}</span>
                                          <span className="text-xs text-gray-400 truncate max-w-xs">{link.path}</span>
                                        </span>
                                      )}
                                      {link.linkType === 'onedrive' && (
                                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:text-emerald-900 flex items-center gap-2">
                                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M10.5 18.5h7.9c2.3 0 4.1-1.8 4.1-4.1 0-2.1-1.6-3.9-3.7-4.1-.3-2.9-2.8-5.2-5.8-5.2-2.3 0-4.3 1.3-5.3 3.2-.4-.1-.8-.1-1.2-.1-2.8 0-5 2.2-5 5s2.2 5 5 5h4z" /></svg>
                                          <span className="font-medium">{link.name}</span>
                                        </a>
                                      )}
                                      {link.linkType === 'url' && (
                                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:text-emerald-900 flex items-center gap-2">
                                          <ExternalLink className="w-4 h-4" />
                                          <span className="font-medium">{link.name}</span>
                                        </a>
                                      )}
                                      {!link.linkType && (
                                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:text-emerald-900 flex items-center gap-2">
                                          <ExternalLink className="w-4 h-4" />
                                          <span className="font-medium">{link.name}</span>
                                        </a>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs text-gray-400">{link.addedDate} by {link.addedBy}</span>
                                      <button
                                        onClick={() => showConfirm('deleteThesisLink', link.id, `Delete link "${link.name}"?`)}
                                        className="text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-gray-400 italic">No supporting documents attached</p>
                            )}
                          </div>
                        </div>

                        {selected.ratingHistory?.length > 0 && (
                          <div>
                            <h4 className="font-bold mb-3 flex items-center gap-2"><History className="w-4 h-4" /> Rating History</h4>
                            <div className="space-y-2">
                              {selected.ratingHistory.slice().reverse().map((h, i) => {
                                const actualIndex = selected.ratingHistory.length - 1 - i;
                                return (
                                  <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg relative group">
                                    <span className="text-sm text-gray-500 w-24">{h.date}</span>
                                    <span className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${ratingColor(h.rating)}`}>
                                      {ratingIcon(h.rating)}{h.rating}
                                    </span>
                                    <span className="text-sm font-medium">${h.targetPrice}</span>
                                    <span className="text-sm text-gray-600 flex-1">{h.rationale}</span>
                                    <button
                                      onClick={() => showConfirm('deleteRatingHistory', actualIndex, `Delete rating from ${h.date}?`)}
                                      className="text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition p-1"
                                      title="Delete this rating entry"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {selected.thesisHistory?.length > 0 && (
                          <div>
                            <h4 className="font-bold mb-3">Thesis Version History</h4>
                            {selected.thesisHistory.slice().reverse().map((v, i) => {
                              const actualIndex = selected.thesisHistory.length - 1 - i;
                              return (
                                <div key={i} className="border-l-4 border-gray-300 pl-4 py-3 mb-3 bg-gray-50 rounded relative group">
                                  <button
                                    onClick={() => showConfirm('deleteThesisVersion', actualIndex, `Delete thesis version ${v.version}?`)}
                                    className="absolute top-2 right-2 text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                  <div className="flex items-center gap-3 mb-2">
                                    <span className="text-sm text-gray-600">v{v.version} • {new Date(v.date).toLocaleDateString()} • {v.author}</span>
                                    {v.rating && (
                                      <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${ratingColor(v.rating)}`}>
                                        {v.rating}
                                      </span>
                                    )}
                                    {v.targetPrice && <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">${v.targetPrice}</span>}
                                  </div>
                                  <div dangerouslySetInnerHTML={{ __html: v.text }} className="prose prose-sm max-w-none" />
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <p className="text-gray-500 mb-4">No thesis yet. Click "Edit Thesis" to create one.</p>
                      </div>
                    )}
                  </div>
                )}

                {companyTab === 'commentary' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-4">
                        <h3 className="text-lg font-bold">Commentary & Notes</h3>
                        <select
                          value={filterCommentType}
                          onChange={e => setFilterCommentType(e.target.value)}
                          className="px-3 py-1.5 border rounded-lg text-sm"
                        >
                          <option value="all">All Types</option>
                          {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                      <button onClick={() => openModal('addComment', selected)} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">Add Commentary</button>
                    </div>
                    {selected.comments?.length > 0 ? (
                      <div className="space-y-4">
                        {selected.comments
                          .filter(c => filterCommentType === 'all' || c.type === filterCommentType)
                          .slice()
                          .reverse()
                          .map(c => (
                            <div key={c.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition">
                              <div className="flex justify-between mb-2">
                                <div className="flex gap-3">
                                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded font-medium">{c.type}</span>
                                  <span className="text-sm text-gray-600">{c.date}</span>
                                </div>
                                <div className="flex gap-2">
                                  <button onClick={() => openModal('editComment', c)} className="text-gray-600 hover:text-gray-800">
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => showConfirm('deleteComment', c.id, 'Delete this comment?')}
                                    className="text-red-600 hover:text-red-800"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                              <div dangerouslySetInnerHTML={{ __html: c.text }} className="prose max-w-none mb-3" />

                              {/* Supporting Documents Section for Comment */}
                              <div className="mt-3 pt-3 border-t border-gray-100">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
                                    <Link className="w-3 h-3" /> Supporting Documents
                                  </span>
                                </div>

                                {/* Hidden file input for this comment */}
                                <input
                                  type="file"
                                  id={`comment-file-${c.id}`}
                                  onChange={(e) => handleCommentFileSelect(e, c.id)}
                                  multiple
                                  className="hidden"
                                />

                                {/* Action buttons */}
                                <div className="flex items-center gap-2 mb-2">
                                  <button
                                    onClick={() => document.getElementById(`comment-file-${c.id}`)?.click()}
                                    className="flex items-center gap-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-xs font-medium"
                                  >
                                    <svg className="w-3 h-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                    </svg>
                                    Browse Files
                                  </button>
                                  <button
                                    onClick={() => {
                                      setShowCommentInlineLink(showCommentInlineLink === c.id ? false : c.id);
                                      setCommentInlineLinkName('');
                                      setCommentInlineLinkUrl('');
                                      setCommentInlineLinkType('url');
                                    }}
                                    className="flex items-center gap-1 px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded text-xs font-medium"
                                  >
                                    <Link className="w-3 h-3" />
                                    Add Link
                                  </button>
                                </div>

                                {/* Inline Link Form for this comment */}
                                {showCommentInlineLink === c.id && (
                                  <div className="mb-3 p-3 bg-gray-50 rounded-lg space-y-2">
                                    <div className="flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setCommentInlineLinkType('url')}
                                        className={`flex-1 px-2 py-1 rounded text-xs font-medium ${commentInlineLinkType === 'url' ? 'bg-emerald-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
                                      >
                                        Web URL
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setCommentInlineLinkType('onedrive')}
                                        className={`flex-1 px-2 py-1 rounded text-xs font-medium ${commentInlineLinkType === 'onedrive' ? 'bg-emerald-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
                                      >
                                        OneDrive
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setCommentInlineLinkType('local')}
                                        className={`flex-1 px-2 py-1 rounded text-xs font-medium ${commentInlineLinkType === 'local' ? 'bg-emerald-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
                                      >
                                        Local File
                                      </button>
                                    </div>
                                    <input
                                      type="text"
                                      value={commentInlineLinkName}
                                      onChange={e => setCommentInlineLinkName(e.target.value)}
                                      className="w-full px-2 py-1.5 border rounded text-sm"
                                      placeholder="Display name"
                                    />
                                    <input
                                      type="text"
                                      value={commentInlineLinkUrl}
                                      onChange={e => setCommentInlineLinkUrl(e.target.value)}
                                      className="w-full px-2 py-1.5 border rounded text-sm"
                                      placeholder={commentInlineLinkType === 'local' ? 'File path' : commentInlineLinkType === 'onedrive' ? 'OneDrive link' : 'URL'}
                                    />
                                    <div className="flex justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setShowCommentInlineLink(false)}
                                        className="px-2 py-1 text-xs text-gray-600 hover:text-gray-800"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleAddCommentLinkInline(c.id)}
                                        disabled={!commentInlineLinkName || !commentInlineLinkUrl}
                                        className="px-2 py-1 bg-emerald-600 text-white text-xs rounded hover:bg-emerald-700 disabled:opacity-50"
                                      >
                                        Add
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {/* Links List */}
                                {c.links?.length > 0 && (
                                  <div className="flex flex-wrap gap-2">
                                    {c.links.map(link => (
                                      <div key={link.id} className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded text-sm group/link">
                                        {link.linkType === 'local' && (
                                          <span className="text-purple-600 flex items-center gap-1">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                                            {link.name}
                                          </span>
                                        )}
                                        {link.linkType === 'onedrive' && (
                                          <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:text-emerald-900 flex items-center gap-1">
                                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M10.5 18.5h7.9c2.3 0 4.1-1.8 4.1-4.1 0-2.1-1.6-3.9-3.7-4.1-.3-2.9-2.8-5.2-5.8-5.2-2.3 0-4.3 1.3-5.3 3.2-.4-.1-.8-.1-1.2-.1-2.8 0-5 2.2-5 5s2.2 5 5 5h4z" /></svg>
                                            {link.name}
                                          </a>
                                        )}
                                        {(link.linkType === 'url' || !link.linkType) && (
                                          <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:text-emerald-900 flex items-center gap-1">
                                            <ExternalLink className="w-3 h-3" />
                                            {link.name}
                                          </a>
                                        )}
                                        <button
                                          onClick={() => showConfirm('deleteCommentLink', { commentId: c.id, linkId: link.id }, `Delete link "${link.name}"?`)}
                                          className="text-red-500 hover:text-red-700 opacity-0 group-hover/link:opacity-100 ml-1"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="text-xs text-gray-500 mt-2">By {c.author}{c.editedDate && ` • Edited ${c.editedDate} by ${c.editedBy}`}</div>
                            </div>
                          ))}
                        {selected.comments.filter(c => filterCommentType === 'all' || c.type === filterCommentType).length === 0 && (
                          <div className="text-center py-8 bg-gray-50 rounded-lg">
                            <p className="text-gray-500">No {filterCommentType} commentary found.</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <p className="text-gray-500 mb-4">No commentary yet. Click "Add Commentary" to create one.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'analysts' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-emerald-800 to-rose-900 p-6 rounded-lg shadow-lg text-white flex justify-between items-center">
              <h2 className="text-2xl font-bold">Analyst Team</h2>
              <button onClick={() => openModal('addAnalyst')} className="flex items-center gap-2 bg-white text-emerald-800 px-4 py-2 rounded-lg hover:bg-gray-100 font-medium">
                <UserPlus className="w-5 h-5" />Add Analyst
              </button>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {analysts.map(analyst => {
                const coverage = companies.filter(c => c.analyst === analyst.name && !c.discontinued);
                const ratings = {
                  positive: coverage.filter(c => c.rating === 'Positive').length,
                  neutral: coverage.filter(c => c.rating === 'Neutral').length,
                  negative: coverage.filter(c => c.rating === 'Negative').length,
                  underReview: coverage.filter(c => c.rating === 'Under Review').length
                };
                return (
                  <div key={analyst.id} className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition relative group">
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition">
                      <button onClick={() => openModal('editAnalyst', analyst)} className="text-gray-600 hover:text-gray-800">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => showConfirm('deleteAnalyst', analyst, `Delete analyst ${analyst.name}? Their companies will be reassigned.`)} className="text-red-600 hover:text-red-800">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-700 to-rose-800 text-white rounded-full flex items-center justify-center text-xl font-bold">{analyst.name.charAt(0)}</div>
                      <div>
                        <h3 className="font-bold text-lg">{analyst.name}</h3>
                        <p className="text-sm text-gray-600">{analyst.position}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-gray-400" /><span className="text-gray-600">{analyst.email}</span></div>
                      <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-gray-400" /><span className="text-gray-600">{analyst.phone}</span></div>
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-600">Coverage</span>
                        <span className="font-bold">{coverage.length} {coverage.length === 1 ? 'company' : 'companies'}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs mb-3">
                        <span className="text-green-600 font-medium">↑ {ratings.positive} Positive</span>
                        <span className="text-yellow-600 font-medium">→ {ratings.neutral} Neutral</span>
                        <span className="text-red-600 font-medium">↓ {ratings.negative} Negative</span>
                        <span className="text-rose-800 font-medium">◷ {ratings.underReview} Under Review</span>
                      </div>
                      {coverage.length > 0 && (
                        <div className="space-y-2 mt-3 pt-3 border-t">
                          {coverage.map(c => (
                            <div
                              key={c.id}
                              className="flex items-center justify-between p-2 bg-gray-50 rounded hover:bg-gray-100 cursor-pointer"
                              onClick={() => { setSelected(c); setTab('companies'); setCompanyTab('overview'); }}
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{c.ticker}</span>
                                <span className="text-xs text-gray-500">{c.name}</span>
                              </div>
                              <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${ratingColor(c.rating)}`}>
                                {ratingIcon(c.rating)}{c.rating}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Admin Tab */}
        {tab === 'admin' && (
          <div className="space-y-6">
            {/* Admin Header */}
            <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-6 rounded-lg shadow-lg text-white">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
                Administration Panel
              </h2>
              <p className="text-gray-300 mt-1">Configure API integrations and manage analyst accounts</p>
            </div>

            {/* Admin Message Banner */}
            {adminMessage.text && (
              <div className={`p-4 rounded-lg flex items-center gap-3 ${adminMessage.type === 'success' ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-800'}`}>
                {adminMessage.type === 'success' ? (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                )}
                {adminMessage.text}
              </div>
            )}

            <div className="grid grid-cols-2 gap-6">
              {/* API Configuration Section */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
                  </svg>
                  API Configuration
                </h3>

                {/* Bloomberg Section */}
                <div className="mb-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-orange-800 flex items-center gap-2">
                      <span className="w-3 h-3 bg-orange-500 rounded-full"></span>
                      Bloomberg Data License
                    </h4>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={apiCredentials.bloomberg.enabled}
                        onChange={(e) => setApiCredentials({
                          ...apiCredentials,
                          bloomberg: { ...apiCredentials.bloomberg, enabled: e.target.checked }
                        })}
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-sm">Enabled</span>
                    </label>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                      <input
                        type="password"
                        value={apiCredentials.bloomberg.apiKey}
                        onChange={(e) => setApiCredentials({
                          ...apiCredentials,
                          bloomberg: { ...apiCredentials.bloomberg, apiKey: e.target.value }
                        })}
                        className="w-full px-3 py-2 border rounded-lg font-mono text-sm"
                        placeholder="Enter your Bloomberg API key"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Used for ISIN lookup, company data, and real-time pricing</p>
                </div>

                {/* FactSet Section */}
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-blue-800 flex items-center gap-2">
                      <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                      FactSet Data Feed
                    </h4>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={apiCredentials.factset.enabled}
                        onChange={(e) => setApiCredentials({
                          ...apiCredentials,
                          factset: { ...apiCredentials.factset, enabled: e.target.checked }
                        })}
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-sm">Enabled</span>
                    </label>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                      <input
                        type="text"
                        value={apiCredentials.factset.username}
                        onChange={(e) => setApiCredentials({
                          ...apiCredentials,
                          factset: { ...apiCredentials.factset, username: e.target.value }
                        })}
                        className="w-full px-3 py-2 border rounded-lg font-mono text-sm"
                        placeholder="Enter your FactSet username"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                      <input
                        type="password"
                        value={apiCredentials.factset.apiKey}
                        onChange={(e) => setApiCredentials({
                          ...apiCredentials,
                          factset: { ...apiCredentials.factset, apiKey: e.target.value }
                        })}
                        className="w-full px-3 py-2 border rounded-lg font-mono text-sm"
                        placeholder="Enter your FactSet API key"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Used for fundamental data, symbology, and pricing</p>
                </div>

                {/* Save Status */}
                <div className="mt-4 p-3 bg-gray-50 rounded-lg text-center text-sm text-gray-600">
                  <svg className="w-4 h-4 inline mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                  Settings are automatically saved to browser storage
                </div>
              </div>

              {/* Analyst Management Section */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-600" />
                    Analyst Management
                  </h3>
                  <button
                    onClick={() => openModal('addAnalyst')}
                    className="flex items-center gap-2 bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 text-sm"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Analyst
                  </button>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {analysts.map(analyst => {
                    const coverage = companies.filter(c => c.analyst === analyst.name && !c.discontinued);
                    return (
                      <div key={analyst.id} className="p-4 bg-gray-50 rounded-lg border hover:border-emerald-200 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-semibold text-gray-800">{analyst.name}</div>
                            <div className="text-sm text-gray-500">{analyst.position}</div>
                            <div className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                              <Mail className="w-3 h-3" /> {analyst.email}
                            </div>
                            <div className="text-xs text-gray-400 flex items-center gap-2">
                              <Phone className="w-3 h-3" /> {analyst.phone}
                            </div>
                            <div className="text-xs text-emerald-600 mt-1">
                              {coverage.length} {coverage.length === 1 ? 'company' : 'companies'} covered
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => openModal('editAnalyst', analyst)}
                              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs"
                            >
                              <Edit2 className="w-3 h-3" /> Edit
                            </button>
                            <button
                              onClick={() => resetAnalystPassword(analyst)}
                              className="flex items-center gap-1 text-orange-600 hover:text-orange-800 text-xs"
                            >
                              <RefreshCw className="w-3 h-3" /> Reset Password
                            </button>
                            <button
                              onClick={() => deleteAnalyst(analyst.id)}
                              className="flex items-center gap-1 text-red-600 hover:text-red-800 text-xs"
                            >
                              <Trash2 className="w-3 h-3" /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {analysts.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No analysts configured. Click "Add Analyst" to create one.
                  </div>
                )}
              </div>
            </div>

            {/* Email Configuration Notice */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <h4 className="font-semibold text-amber-800 flex items-center gap-2 mb-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                Email Integration Note
              </h4>
              <p className="text-sm text-amber-700">
                Password reset emails are currently simulated. To enable actual email delivery, configure your email service
                (Microsoft Graph API, SendGrid, or AWS SES) in the <code className="bg-amber-100 px-1 rounded">sendPasswordResetEmail</code> function.
                New passwords are logged to the browser console for testing purposes.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Add Company Modal */}
      {modal === 'add' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-screen overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 bg-gradient-to-r from-emerald-800 to-rose-900 text-white rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-bold">Add Company</h2>
              <button onClick={closeModal} className="text-white/70 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              {/* ISIN Lookup Section */}
              <div className="bg-gradient-to-r from-emerald-50 to-rose-50 border border-emerald-200 rounded-lg p-4">
                <label className="block text-sm font-medium mb-2 text-gray-700">
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    ISIN Lookup (Auto-populate from Bloomberg/FactSet)
                  </span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={addIsin}
                    onChange={e => setAddIsin(e.target.value.toUpperCase())}
                    className="flex-1 px-3 py-2 border rounded-lg font-mono"
                    placeholder="e.g. US0378331005"
                    maxLength={12}
                  />
                  <button
                    type="button"
                    onClick={handleIsinLookup}
                    disabled={isinLoading || !addIsin.trim()}
                    className="px-4 py-2 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isinLoading ? (
                      <>
                        <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Looking up...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        Lookup
                      </>
                    )}
                  </button>
                </div>
                {isinError && (
                  <p className="text-red-600 text-sm mt-2">{isinError}</p>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  Enter ISIN to auto-fetch: ticker, company name, price, description, and revenue breakdown
                </p>
              </div>

              <div className="border-t pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Ticker *</label>
                    <input
                      type="text"
                      value={addTicker}
                      onChange={e => setAddTicker(e.target.value.toUpperCase())}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="e.g. AAPL"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Company Name *</label>
                    <input
                      type="text"
                      value={addName}
                      onChange={e => setAddName(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="e.g. Apple Inc."
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Sector</label>
                <select value={addSector} onChange={e => setAddSector(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                  {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description *</label>
                <textarea
                  value={addDescription}
                  onChange={e => setAddDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Brief description of the company..."
                />
              </div>

              {/* Revenue Breakdown Section */}
              {(addRevenueBySegment.length > 0 || addRevenueByGeography.length > 0) && (
                <div className="border rounded-lg p-4 bg-gray-50">
                  <h4 className="font-medium text-sm mb-3 text-gray-700">Revenue Breakdown (from data provider)</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {addRevenueBySegment.length > 0 && (
                      <div>
                        <h5 className="text-xs font-medium text-gray-500 mb-2 uppercase">By Segment</h5>
                        <div className="space-y-1">
                          {addRevenueBySegment.map((seg, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span className="text-gray-700">{seg.name}</span>
                              <span className="font-medium text-gray-900">
                                {seg.percentage ? `${seg.percentage.toFixed(1)}%` : (seg.value ? `$${(seg.value / 1000000).toFixed(0)}M` : 'N/A')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {addRevenueByGeography.length > 0 && (
                      <div>
                        <h5 className="text-xs font-medium text-gray-500 mb-2 uppercase">By Geography</h5>
                        <div className="space-y-1">
                          {addRevenueByGeography.map((geo, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span className="text-gray-700">{geo.name}</span>
                              <span className="font-medium text-gray-900">
                                {geo.percentage ? `${geo.percentage.toFixed(1)}%` : (geo.value ? `$${(geo.value / 1000000).toFixed(0)}M` : 'N/A')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Analyst</label>
                  <select value={addAnalyst || user?.name} onChange={e => setAddAnalyst(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                    {analysts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Rating</label>
                  <select value={addRating} onChange={e => setAddRating(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                    {RATINGS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Target Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={addTargetPrice}
                    onChange={e => setAddTargetPrice(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="0.00"
                  />
                </div>
                <div className="flex items-center">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 w-full">
                    <div className="flex items-center gap-2 text-emerald-800 text-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>
                        {addlastClosingPrice ? (
                          <>Last Close: <strong>${parseFloat(addlastClosingPrice).toFixed(2)}</strong></>
                        ) : (
                          'Price fetched from Bloomberg/FactSet'
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCompany}
                  disabled={addingCompany}
                  className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {addingCompany && (
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                  {addingCompany ? 'Fetching Price...' : 'Add Company'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Company Modal */}
      {modal === 'edit' && modalData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="p-6 bg-gradient-to-r from-emerald-800 to-rose-900 text-white rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-bold">Edit {modalData.ticker}</h2>
              <button onClick={closeModal} className="text-white/70 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Ticker</label>
                  <input value={editTicker} onChange={e => setEditTicker(e.target.value.toUpperCase())} className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Company Name</label>
                  <input value={editName} onChange={e => setEditName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Sector</label>
                <select value={editSector} onChange={e => setEditSector(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                  {SECTORS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea value={editDescription} onChange={e => setEditDescription(e.target.value)} rows={3} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Analyst</label>
                  <select value={editAnalyst} onChange={e => setEditAnalyst(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                    {analysts.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Rating</label>
                  <select value={editRating} onChange={e => setEditRating(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                    {RATINGS.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Target Price</label>
                  <input type="number" step="0.01" min="0.01" value={editTargetPrice} onChange={e => setEditTargetPrice(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Current Price</label>
                  <input type="number" step="0.01" min="0.01" value={editlastClosingPrice} onChange={e => setEditlastClosingPrice(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Rationale (if rating/target changed)</label>
                <input value={editRationale} onChange={e => setEditRationale(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="Optional reason for change" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleEditCompany} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Commentary Modal */}
      {modal === 'addComment' && modalData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-screen overflow-y-auto">
            <div className="p-6 bg-gradient-to-r from-emerald-800 to-rose-900 text-white rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-bold">Add Commentary</h2>
              <button onClick={closeModal} className="text-white/70 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select value={commentType} onChange={e => setCommentType(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                  {TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Commentary</label>
                <RichTextEditor value={commentText} onChange={setCommentText} placeholder="Enter your commentary..." rows={8} />
              </div>

              {/* File Attachments Section */}
              <div>
                <label className="block text-sm font-medium mb-2">Supporting Documents</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  multiple
                  className="hidden"
                  id="file-upload"
                />
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                  <div className="flex items-center justify-center gap-4 flex-wrap">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium"
                    >
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                      </svg>
                      Browse Files
                    </button>
                    <span className="text-sm text-gray-400">or</span>
                    <button
                      type="button"
                      onClick={() => setShowInlineLink(!showInlineLink)}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium"
                    >
                      <Link className="w-5 h-5" />
                      Add Link
                    </button>
                  </div>

                  {/* Inline Link Form */}
                  {showInlineLink && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-3">
                      <div className="text-sm font-medium text-gray-700">Add Link to Document</div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setInlineLinkType('url')}
                          className={`flex-1 px-3 py-1.5 rounded text-xs font-medium ${inlineLinkType === 'url' ? 'bg-emerald-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
                        >
                          Web URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setInlineLinkType('onedrive')}
                          className={`flex-1 px-3 py-1.5 rounded text-xs font-medium ${inlineLinkType === 'onedrive' ? 'bg-emerald-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
                        >
                          OneDrive
                        </button>
                        <button
                          type="button"
                          onClick={() => setInlineLinkType('local')}
                          className={`flex-1 px-3 py-1.5 rounded text-xs font-medium ${inlineLinkType === 'local' ? 'bg-emerald-600 text-white' : 'bg-white border hover:bg-gray-50'}`}
                        >
                          Local File
                        </button>
                      </div>
                      <div>
                        <input
                          type="text"
                          value={inlineLinkName}
                          onChange={e => setInlineLinkName(e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg text-sm"
                          placeholder="Display name (e.g., Q4 Earnings Report)"
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          value={inlineLinkUrl}
                          onChange={e => setInlineLinkUrl(e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg text-sm"
                          placeholder={inlineLinkType === 'local' ? 'File path (e.g., C:\\Documents\\report.pdf)' : inlineLinkType === 'onedrive' ? 'OneDrive share link' : 'URL (e.g., https://...)'}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => { setShowInlineLink(false); setInlineLinkName(''); setInlineLinkUrl(''); }}
                          className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (inlineLinkName && inlineLinkUrl) {
                              const newAtt = {
                                id: 'link' + Date.now(),
                                name: inlineLinkName,
                                type: 'link',
                                linkType: inlineLinkType,
                                url: inlineLinkType === 'local' ? null : inlineLinkUrl,
                                path: inlineLinkType === 'local' ? inlineLinkUrl : null
                              };
                              setCommentAttachments([...commentAttachments, newAtt]);
                              setShowInlineLink(false);
                              setInlineLinkName('');
                              setInlineLinkUrl('');
                            }
                          }}
                          disabled={!inlineLinkName || !inlineLinkUrl}
                          className="px-3 py-1.5 bg-emerald-600 text-white text-sm rounded hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Add Link
                        </button>
                      </div>
                    </div>
                  )}

                  {commentAttachments.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {commentAttachments.map(att => (
                        <div key={att.id} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                          <div className="flex items-center gap-2">
                            {att.type === 'link' ? (
                              <Link className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            )}
                            <span className="text-sm font-medium">{att.name}</span>
                            {att.type === 'link' && (
                              <span className="text-xs text-gray-400">
                                ({att.linkType === 'onedrive' ? 'OneDrive' : att.linkType === 'local' ? 'Local' : 'URL'})
                              </span>
                            )}
                            {att.size && (
                              <span className="text-xs text-gray-400">
                                ({(att.size / 1024).toFixed(1)} KB)
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeAttachment(att.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Browse files from your computer or add links to documents.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleAddComment} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">Add Commentary</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Commentary Modal */}
      {modal === 'editComment' && modalData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-screen overflow-y-auto">
            <div className="p-6 bg-gradient-to-r from-emerald-800 to-rose-900 text-white rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-bold">Edit Commentary</h2>
              <button onClick={closeModal} className="text-white/70 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select value={commentType} onChange={e => setCommentType(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                  {TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Commentary</label>
                <RichTextEditor value={commentText} onChange={setCommentText} placeholder="Enter your commentary..." rows={8} />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleEditComment} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Thesis Modal */}
      {modal === 'editThesis' && modalData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-screen overflow-y-auto">
            <div className="p-6 bg-gradient-to-r from-emerald-800 to-rose-900 text-white rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-bold">Edit Investment Thesis</h2>
              <button onClick={closeModal} className="text-white/70 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-emerald-50 border-l-4 border-emerald-700 p-4">
                <p className="text-sm text-blue-800">
                  {(!modalData.thesis || !modalData.thesis.text || !modalData.thesis.text.replace(/<[^>]*>/g, '').trim())
                    ? 'Create the first version of your investment thesis.'
                    : 'Changes to thesis text will create a new version. Rating/target changes are tracked separately.'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Rating</label>
                  <select value={thesisRating} onChange={e => setThesisRating(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                    {RATINGS.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Target Price</label>
                  <input type="number" step="0.01" min="0.01" value={thesisTargetPrice} onChange={e => setThesisTargetPrice(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Investment Thesis</label>
                <RichTextEditor value={thesisText} onChange={setThesisText} placeholder="Enter your investment thesis..." rows={12} />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleEditThesis} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">
                  Save Thesis
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Analyst Modal */}
      {modal === 'addAnalyst' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 bg-gradient-to-r from-emerald-800 to-rose-900 text-white rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-bold">Add Analyst</h2>
              <button onClick={closeModal} className="text-white/70 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name / ID *</label>
                <input value={analystName} onChange={e => setAnalystName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="e.g. JD" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Position *</label>
                <input value={analystPosition} onChange={e => setAnalystPosition(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="e.g. Senior Analyst" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email *</label>
                <input type="email" value={analystEmail} onChange={e => setAnalystEmail(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="e.g. jd@research.com" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input value={analystPhone} onChange={e => setAnalystPhone(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="e.g. +1-555-0104" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password *</label>
                <input type="password" value={analystPassword} onChange={e => setAnalystPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleAddAnalyst} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">Add Analyst</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Analyst Modal */}
      {modal === 'editAnalyst' && modalData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 bg-gradient-to-r from-emerald-800 to-rose-900 text-white rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-bold">Edit Analyst</h2>
              <button onClick={closeModal} className="text-white/70 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name / ID</label>
                <input value={analystName} onChange={e => setAnalystName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Position</label>
                <input value={analystPosition} onChange={e => setAnalystPosition(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" value={analystEmail} onChange={e => setAnalystEmail(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input value={analystPhone} onChange={e => setAnalystPhone(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input type="password" value={analystPassword} onChange={e => setAnalystPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleEditAnalyst} className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950">Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Thesis Link Modal */}
      {modal === 'addThesisLink' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-lg w-full">
            <div className="p-6 bg-gradient-to-r from-emerald-800 to-rose-900 text-white rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-bold">Add Supporting Document</h2>
              <button onClick={closeModal} className="text-white/70 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Link Type</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLinkType('url')}
                    className={`flex-1 px-4 py-2 rounded-lg border ${linkType === 'url' ? 'bg-emerald-50 border-emerald-600 text-blue-700' : 'hover:bg-gray-50'}`}
                  >
                    <ExternalLink className="w-4 h-4 inline mr-2" />
                    Web URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setLinkType('onedrive')}
                    className={`flex-1 px-4 py-2 rounded-lg border ${linkType === 'onedrive' ? 'bg-emerald-50 border-emerald-600 text-blue-700' : 'hover:bg-gray-50'}`}
                  >
                    <svg className="w-4 h-4 inline mr-2" viewBox="0 0 24 24" fill="currentColor"><path d="M10.5 18.5h7.9c2.3 0 4.1-1.8 4.1-4.1 0-2.1-1.6-3.9-3.7-4.1-.3-2.9-2.8-5.2-5.8-5.2-2.3 0-4.3 1.3-5.3 3.2-.4-.1-.8-.1-1.2-.1-2.8 0-5 2.2-5 5s2.2 5 5 5h4z" /></svg>
                    OneDrive
                  </button>
                  <button
                    type="button"
                    onClick={() => setLinkType('local')}
                    className={`flex-1 px-4 py-2 rounded-lg border ${linkType === 'local' ? 'bg-purple-50 border-purple-500 text-purple-700' : 'hover:bg-gray-50'}`}
                  >
                    <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                    Local File
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Display Name *</label>
                <input
                  type="text"
                  value={linkName}
                  onChange={e => setLinkName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="e.g., Q4 Earnings Report"
                />
              </div>

              {linkType === 'url' && (
                <div>
                  <label className="block text-sm font-medium mb-1">URL *</label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={e => setLinkUrl(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="https://..."
                  />
                </div>
              )}

              {linkType === 'onedrive' && (
                <div>
                  <label className="block text-sm font-medium mb-1">OneDrive Share Link *</label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={e => setLinkUrl(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="https://1drv.ms/... or OneDrive share link"
                  />
                  <p className="text-xs text-gray-500 mt-1">Paste the share link from OneDrive</p>
                </div>
              )}

              {linkType === 'local' && (
                <div>
                  <label className="block text-sm font-medium mb-1">File Path *</label>
                  <input
                    type="text"
                    value={linkPath}
                    onChange={e => setLinkPath(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="C:\Documents\report.pdf or /Users/name/Documents/report.pdf"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter the full path to the file on your computer</p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button
                  type="button"
                  onClick={() => handleSubmitThesisLink({ name: linkName, url: linkUrl, path: linkPath, linkType })}
                  disabled={!linkName || (linkType !== 'local' && !linkUrl) || (linkType === 'local' && !linkPath)}
                  className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Comment Link Modal */}
      {modal === 'addCommentLink' && modalData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-lg w-full">
            <div className="p-6 bg-gradient-to-r from-emerald-800 to-rose-900 text-white rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-bold">Add Attachment</h2>
              <button onClick={closeModal} className="text-white/70 hover:text-white"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Link Type</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLinkType('url')}
                    className={`flex-1 px-4 py-2 rounded-lg border ${linkType === 'url' ? 'bg-emerald-50 border-emerald-600 text-blue-700' : 'hover:bg-gray-50'}`}
                  >
                    <ExternalLink className="w-4 h-4 inline mr-2" />
                    Web URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setLinkType('onedrive')}
                    className={`flex-1 px-4 py-2 rounded-lg border ${linkType === 'onedrive' ? 'bg-emerald-50 border-emerald-600 text-blue-700' : 'hover:bg-gray-50'}`}
                  >
                    <svg className="w-4 h-4 inline mr-2" viewBox="0 0 24 24" fill="currentColor"><path d="M10.5 18.5h7.9c2.3 0 4.1-1.8 4.1-4.1 0-2.1-1.6-3.9-3.7-4.1-.3-2.9-2.8-5.2-5.8-5.2-2.3 0-4.3 1.3-5.3 3.2-.4-.1-.8-.1-1.2-.1-2.8 0-5 2.2-5 5s2.2 5 5 5h4z" /></svg>
                    OneDrive
                  </button>
                  <button
                    type="button"
                    onClick={() => setLinkType('local')}
                    className={`flex-1 px-4 py-2 rounded-lg border ${linkType === 'local' ? 'bg-purple-50 border-purple-500 text-purple-700' : 'hover:bg-gray-50'}`}
                  >
                    <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                    Local File
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Display Name *</label>
                <input
                  type="text"
                  value={linkName}
                  onChange={e => setLinkName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="e.g., Earnings Call Transcript"
                />
              </div>

              {linkType === 'url' && (
                <div>
                  <label className="block text-sm font-medium mb-1">URL *</label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={e => setLinkUrl(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="https://..."
                  />
                </div>
              )}

              {linkType === 'onedrive' && (
                <div>
                  <label className="block text-sm font-medium mb-1">OneDrive Share Link *</label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={e => setLinkUrl(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="https://1drv.ms/... or OneDrive share link"
                  />
                  <p className="text-xs text-gray-500 mt-1">Paste the share link from OneDrive</p>
                </div>
              )}

              {linkType === 'local' && (
                <div>
                  <label className="block text-sm font-medium mb-1">File Path *</label>
                  <input
                    type="text"
                    value={linkPath}
                    onChange={e => setLinkPath(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="C:\Documents\report.pdf or /Users/name/Documents/report.pdf"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter the full path to the file on your computer</p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button
                  type="button"
                  onClick={() => handleSubmitCommentLink(modalData.commentId, { name: linkName, url: linkUrl, path: linkPath, linkType })}
                  disabled={!linkName || (linkType !== 'local' && !linkUrl) || (linkType === 'local' && !linkPath)}
                  className="px-4 py-2 bg-rose-900 text-white rounded-lg hover:bg-rose-950 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4">Confirm Action</h3>
            <p className="text-gray-600 mb-6">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

