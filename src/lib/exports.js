import { format, parseISO } from 'date-fns';
import { sanitizeHtml } from './sanitize.js';
import { formatCurrency } from './format.js';
import { COVERAGE_CATEGORY_LABELS, REVIEW_STATUS_DETAIL_LABELS } from '../constants/index.js';

export function downloadCSV(csvContent, filename) {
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
}

function escapeCSV(cell) {
  return `"${String(cell ?? '').replace(/"/g, '""')}"`;
}

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, '');
}

function formatDate(isoString) {
  if (!isoString) return '';
  try {
    return format(parseISO(isoString), 'MM/dd/yyyy');
  } catch {
    return isoString;
  }
}

export function upside(tp, cp) {
  if (!cp || cp === 0) return '0.0';
  return (((tp - cp) / cp) * 100).toFixed(1);
}

export function exportCoverageList(companies) {
  const headers = ['Ticker', 'Company', 'Sector', 'Analyst', 'Rating', 'Currency', 'Target Price', 'Current Price', 'Upside/Downside %', 'Coverage Category', 'Review Status', 'Last Updated'];
  const rows = companies.map(c => [
    c.ticker, c.name, c.sector, c.analyst, c.rating,
    c.currency || 'USD',
    c.targetPrice, c.lastClosingPrice.toFixed(2),
    upside(c.targetPrice, c.lastClosingPrice) + '%',
    COVERAGE_CATEGORY_LABELS[c.coverageCategory] || 'Portfolio',
    c.reviewStatus ? (REVIEW_STATUS_DETAIL_LABELS[c.reviewStatus] || '') : '',
    formatDate(c.lastPriceUpdate)
  ]);
  const csv = [headers, ...rows].map(r => r.map(escapeCSV).join(',')).join('\n');
  downloadCSV(csv, 'coverage_list.csv');
}

export function exportPortfolioList(companies) {
  const portfolio = companies.filter(c => !c.discontinued && (c.coverageCategory || 'portfolio') === 'portfolio');
  const headers = ['Ticker', 'Company', 'Sector', 'Analyst', 'Rating', 'Currency', 'Target Price', 'Current Price', 'Upside/Downside %', 'Last Updated'];
  const rows = portfolio.map(c => [
    c.ticker, c.name, c.sector, c.analyst, c.rating,
    c.currency || 'USD',
    c.targetPrice, c.lastClosingPrice.toFixed(2),
    upside(c.targetPrice, c.lastClosingPrice) + '%',
    formatDate(c.lastPriceUpdate)
  ]);
  const csv = [headers, ...rows].map(r => r.map(escapeCSV).join(',')).join('\n');
  downloadCSV(csv, 'portfolio_coverage.csv');
}

export function exportShortlistList(companies) {
  const shortlist = companies.filter(c => !c.discontinued && c.coverageCategory === 'shortlist');
  const headers = ['Ticker', 'Company', 'Sector', 'Analyst', 'Review Status', 'Currency', 'Current Price', 'Last Updated'];
  const rows = shortlist.map(c => [
    c.ticker, c.name, c.sector, c.analyst,
    c.reviewStatus ? (REVIEW_STATUS_DETAIL_LABELS[c.reviewStatus] || '') : '',
    c.currency || 'USD',
    c.lastClosingPrice.toFixed(2),
    formatDate(c.lastPriceUpdate)
  ]);
  const csv = [headers, ...rows].map(r => r.map(escapeCSV).join(',')).join('\n');
  downloadCSV(csv, 'research_shortlist.csv');
}

export function exportRatingHistory(companies) {
  const headers = ['Ticker', 'Company', 'Currency', 'Date', 'Rating', 'Target Price', 'Rationale'];
  const rows = companies.flatMap(c =>
    (c.ratingHistory || []).map(h => [c.ticker, c.name, c.currency || 'USD', h.date, h.rating, h.targetPrice, h.rationale])
  );
  const csv = [headers, ...rows].map(r => r.map(escapeCSV).join(',')).join('\n');
  downloadCSV(csv, 'rating_history.csv');
}

export function exportThesisSummaries(companies) {
  const headers = ['Ticker', 'Company', 'Currency', 'Version', 'Author', 'Date', 'Rating', 'Target Price', 'Thesis'];
  const rows = companies.map(c => [
    c.ticker, c.name, c.currency || 'USD', c.thesis?.version || '', c.thesis?.author || '',
    c.thesis?.date ? formatDate(c.thesis.date) : '',
    c.thesis?.rating || '', c.thesis?.targetPrice || '',
    stripHtml(c.thesis?.text || '')
  ]);
  const csv = [headers, ...rows].map(r => r.map(escapeCSV).join(',')).join('\n');
  downloadCSV(csv, 'thesis_summaries.csv');
}

export function exportCommentary(companies) {
  const headers = ['Ticker', 'Company', 'Date', 'Type', 'Author', 'Commentary', 'Attachments'];
  const rows = companies.flatMap(c =>
    (c.comments || []).map(comment => [
      c.ticker, c.name, comment.date, comment.type, comment.author,
      stripHtml(comment.text || ''),
      (comment.links || []).map(l => l.name).join('; ')
    ])
  );
  const csv = [headers, ...rows].map(r => r.map(escapeCSV).join(',')).join('\n');
  downloadCSV(csv, 'commentary.csv');
}

export async function exportCompanyReport(company) {
  if (!company) return;
  const c = company;
  const cur = c.currency || 'USD';

  // Dynamically load jsPDF
  if (!window.jspdf) {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    document.head.appendChild(script);
    await new Promise(resolve => { script.onload = resolve; });
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  let yPos = margin;

  const addText = (text, fontSize = 10, isBold = false, color = [0, 0, 0]) => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, contentWidth);
    lines.forEach(line => {
      if (yPos > pageHeight - margin) { doc.addPage(); yPos = margin; }
      doc.text(line, margin, yPos);
      yPos += fontSize * 0.5;
    });
    yPos += 2;
  };

  const addSection = (title) => {
    if (yPos > pageHeight - 40) { doc.addPage(); yPos = margin; }
    yPos += 5;
    doc.setFillColor(16, 85, 81);
    doc.rect(margin, yPos - 5, contentWidth, 10, 'F');
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(title, margin + 3, yPos + 2);
    yPos += 12;
    doc.setTextColor(0, 0, 0);
  };

  // Helper to render HTML content as image via html2canvas
  const renderHtmlToImage = async (htmlContent) => {
    try {
      const html2canvas = (await import('html2canvas')).default;
      const container = document.createElement('div');
      container.style.cssText = 'position:absolute;left:-9999px;top:0;width:600px;padding:16px;background:white;font-family:helvetica,arial,sans-serif;font-size:11px;line-height:1.4;';
      container.innerHTML = sanitizeHtml(htmlContent);
      document.body.appendChild(container);
      const canvas = await html2canvas(container, { scale: 2, useCORS: true });
      document.body.removeChild(container);
      return canvas.toDataURL('image/png');
    } catch (err) {
      console.warn('html2canvas failed, falling back to text:', err);
      return null;
    }
  };

  // Header — include currency code
  doc.setFillColor(16, 85, 81);
  doc.rect(0, 0, pageWidth, 45, 'F');
  doc.setFillColor(136, 19, 55);
  doc.rect(pageWidth * 0.6, 0, pageWidth * 0.4, 45, 'F');
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(c.ticker, margin, 25);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text(`${c.name} (${cur})`, margin, 35);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  const ratingX = pageWidth - margin - doc.getTextWidth(c.rating);
  doc.text(c.rating, ratingX, 25);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const dateText = `Report Date: ${format(new Date(), 'MM/dd/yyyy')}`;
  doc.text(dateText, pageWidth - margin - doc.getTextWidth(dateText), 35);
  yPos = 55;

  // Key Metrics — use formatCurrency
  addSection('KEY METRICS');
  const metrics = [
    ['Sector', c.sector], ['Analyst', c.analyst], ['Rating', c.rating],
    ['Target Price', formatCurrency(c.targetPrice, cur)],
    ['Last Closing Price', formatCurrency(c.lastClosingPrice, cur)],
    ['Upside/Downside', `${upside(c.targetPrice, c.lastClosingPrice)}%`],
    ['Last Updated', formatDate(c.lastPriceUpdate)]
  ];
  doc.setFontSize(10);
  metrics.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold'); doc.setTextColor(100, 100, 100);
    doc.text(label + ':', margin, yPos);
    doc.setFont('helvetica', 'normal'); doc.setTextColor(0, 0, 0);
    doc.text(String(value), margin + 45, yPos);
    yPos += 6;
  });
  yPos += 5;

  // Description
  addSection('BUSINESS DESCRIPTION');
  addText(c.description);
  yPos += 5;

  // Thesis with HTML rendering
  addSection('INVESTMENT THESIS');
  if (c.thesis?.text) {
    doc.setFontSize(9); doc.setTextColor(100, 100, 100);
    doc.text(`Version ${c.thesis.version || 1} | ${c.thesis.author || c.analyst} | ${c.thesis.date ? formatDate(c.thesis.date) : 'N/A'}`, margin, yPos);
    yPos += 8;
    doc.setFont('helvetica', 'bold'); doc.setTextColor(16, 85, 81);
    doc.text(`Rating: ${c.thesis.rating || c.rating}  |  Target: ${formatCurrency(c.thesis.targetPrice || c.targetPrice, cur)}`, margin, yPos);
    yPos += 8;
    doc.setTextColor(0, 0, 0);

    const thesisImg = await renderHtmlToImage(c.thesis.text);
    if (thesisImg) {
      const imgProps = doc.getImageProperties(thesisImg);
      const imgWidth = contentWidth;
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
      // Page break handling for long theses
      if (yPos + imgHeight > pageHeight - margin) { doc.addPage(); yPos = margin; }
      doc.addImage(thesisImg, 'PNG', margin, yPos, imgWidth, imgHeight);
      yPos += imgHeight + 5;
    } else {
      addText(stripHtml(c.thesis.text));
    }
  } else {
    addText('No investment thesis available.', 10, false, [150, 150, 150]);
  }
  yPos += 5;

  // Rating History
  addSection('RATING HISTORY');
  if (c.ratingHistory?.length > 0) {
    doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(100, 100, 100);
    doc.text('Date', margin, yPos); doc.text('Rating', margin + 30, yPos);
    doc.text('Target', margin + 60, yPos); doc.text('Rationale', margin + 85, yPos);
    yPos += 5;
    doc.setDrawColor(200, 200, 200); doc.line(margin, yPos, pageWidth - margin, yPos); yPos += 5;
    doc.setFont('helvetica', 'normal'); doc.setTextColor(0, 0, 0);
    c.ratingHistory.slice().reverse().forEach(h => {
      if (yPos > pageHeight - margin) { doc.addPage(); yPos = margin; }
      doc.text(h.date || '', margin, yPos);
      doc.text(h.rating || '', margin + 30, yPos);
      doc.text(formatCurrency(h.targetPrice, cur), margin + 60, yPos);
      const rat = doc.splitTextToSize(h.rationale || '', contentWidth - 85);
      doc.text(rat[0] || '', margin + 85, yPos);
      yPos += 6;
    });
  } else { addText('No rating history available.', 10, false, [150, 150, 150]); }
  yPos += 5;

  // Commentary with HTML rendering
  addSection('COMMENTARY & NOTES');
  if (c.comments?.length > 0) {
    for (const comment of c.comments.slice().reverse()) {
      if (yPos > pageHeight - 40) { doc.addPage(); yPos = margin; }
      doc.setFillColor(245, 245, 245);
      doc.rect(margin, yPos - 3, contentWidth, 8, 'F');
      doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(16, 85, 81);
      doc.text(`[${comment.date}] ${comment.type}`, margin + 2, yPos + 2);
      doc.setTextColor(100, 100, 100); doc.setFont('helvetica', 'normal');
      doc.text(`by ${comment.author}`, margin + 80, yPos + 2);
      yPos += 10;
      doc.setTextColor(0, 0, 0);

      const commentImg = await renderHtmlToImage(comment.text);
      if (commentImg) {
        const imgProps = doc.getImageProperties(commentImg);
        const imgW = contentWidth;
        const imgH = (imgProps.height * imgW) / imgProps.width;
        if (yPos + imgH > pageHeight - margin) { doc.addPage(); yPos = margin; }
        doc.addImage(commentImg, 'PNG', margin, yPos, imgW, imgH);
        yPos += imgH + 3;
      } else {
        addText(stripHtml(comment.text || ''), 9);
      }

      if (comment.links?.length > 0) {
        doc.setFontSize(8); doc.setTextColor(100, 100, 100);
        doc.text(`Attachments: ${comment.links.map(l => l.name).join(', ')}`, margin, yPos);
        yPos += 5;
      }
      yPos += 5;
    }
  } else { addText('No commentary available.', 10, false, [150, 150, 150]); }

  // Footer
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8); doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    doc.text('Confidential - For Internal Use Only', margin, pageHeight - 10);
  }

  doc.save(`${c.ticker}_Company_Report.pdf`);
}
