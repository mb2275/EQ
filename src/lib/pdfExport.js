import { upside } from './exports.js';

/**
 * Generate an Investment Note PDF from the note form data.
 * Ports the original monolithic implementation using html2canvas + jsPDF loaded from CDN.
 */
export async function generateInvestmentNotePDF({
  company, noteDescription, noteGrowthDrivers, noteHighlights,
  noteRisks, noteValuation, noteRecommendation, noteFinancials,
  noteFinancialsTitle, noteResearchTeam, noteReportDate, noteFont, noteFontSize
}) {
  // Load html2canvas + jsPDF from CDN if not already loaded
  if (!window.html2canvas) {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    document.head.appendChild(s);
    await new Promise(r => { s.onload = r; s.onerror = () => r(); });
  }
  if (!window.jspdf) {
    const s2 = document.createElement('script');
    s2.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    document.head.appendChild(s2);
    await new Promise(r => { s2.onload = r; s2.onerror = () => r(); });
  }

  // QAIC Design System — Institutional palette
  const Q = {
    navy: '#002960', navyDark: '#001a3d',
    maroon: '#7D0042', green: '#1F5D3A', gold: '#EDB40F',
    blue: '#0055C7', blueLight: '#5D8BFF', bluePale: '#D8DFEC',
    charcoal: '#353535', grey700: '#474747', grey600: '#5a5a5a',
    grey500: '#808080', grey400: '#909090', grey300: '#b0b0b0',
    grey200: '#D8DFEC', grey100: '#EFF2F8', grey50: '#F7F9FC',
    white: '#FFFFFF', border: '#DCE2EC', borderDark: '#C4CCDA'
  };

  const font = `"${noteFont}", Arial, "Helvetica Neue", Helvetica, sans-serif`;
  const fs = parseInt(noteFontSize);
  const reportDateStr = new Date(noteReportDate + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const teamStr = noteResearchTeam.length > 0 ? noteResearchTeam.join(', ') : company.analyst;
  const upsideVal = upside(company.targetPrice, company.lastClosingPrice);
  const upsideNum = parseFloat(upsideVal);
  const ratingColor = company.rating === 'Positive' ? Q.green : company.rating === 'Negative' ? Q.maroon : Q.navy;
  const mx = 36; // grid margin in px

  // Institutional section builder
  const buildSection = (title, html) => {
    const hasContent = html && html.replace(/<[^>]*>/g, '').trim();
    const content = hasContent
      ? `<div class="sec-body" style="font-size:${fs}pt;line-height:1.6;color:${Q.charcoal};font-family:${font}">${html}</div>`
      : `<p style="margin:0;font-size:${fs}pt;color:${Q.grey400};font-style:italic;font-family:${font}">No content provided.</p>`;
    return `
      <div class="note-section" style="margin:0 0 16px 0;page-break-inside:avoid">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;padding-bottom:5px;border-bottom:1.5px solid ${Q.navy}">
          <div style="font-size:${fs + 0.5}pt;font-weight:700;color:${Q.navy};text-transform:uppercase;letter-spacing:0.1em;font-family:${font}">${title}</div>
        </div>
        <div style="padding:2px 0 0 0">${content}</div>
      </div>`;
  };

  const noteHtml = `
  <div id="note-render" style="width:794px;font-family:${font};background:${Q.white};color:${Q.charcoal};padding:0;margin:0;line-height:1.5">

    <!-- HEADER — institutional navy banner -->
    <div data-no-size-override style="background:linear-gradient(135deg, ${Q.navy} 0%, ${Q.navyDark} 100%);padding:20px ${mx}px 18px;position:relative">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          <div style="font-size:${fs + 4}pt;font-weight:800;color:${Q.white};letter-spacing:0.02em;font-family:${font};line-height:1.2">Qatari Algerian Investment Company</div>
          <div style="font-size:${Math.max(fs - 3, 7)}pt;color:rgba(255,255,255,0.45);text-transform:uppercase;letter-spacing:0.2em;font-family:${font};margin-top:3px">Strictly Private & Confidential</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:${fs + 1}pt;font-weight:700;color:${Q.gold};letter-spacing:0.12em;text-transform:uppercase;font-family:${font}">Investment Note</div>
        </div>
      </div>
      <div style="margin-top:14px;border-top:1px solid rgba(255,255,255,0.15);padding-top:12px">
        <div style="font-size:${fs + 10}pt;font-weight:700;color:${Q.white};line-height:1.1;letter-spacing:-0.01em;font-family:${font}">${company.name}</div>
        <div style="display:flex;align-items:baseline;gap:12px;margin-top:6px">
          <span style="font-size:${fs}pt;color:rgba(255,255,255,0.65);font-family:${font}">${company.ticker}</span>
          <span style="font-size:${fs - 1}pt;color:rgba(255,255,255,0.4);font-family:${font}">|</span>
          <span style="font-size:${fs}pt;color:rgba(255,255,255,0.65);font-family:${font}">${company.sector}</span>
          <span style="font-size:${fs - 1}pt;color:rgba(255,255,255,0.4);font-family:${font}">|</span>
          <span style="font-size:${fs - 1}pt;color:rgba(255,255,255,0.5);font-family:${font}">${reportDateStr}</span>
        </div>
      </div>
    </div>

    <!-- METRICS STRIP — compact institutional grid -->
    <div data-no-size-override style="display:flex;background:${Q.grey50};border-bottom:2px solid ${Q.navy}">
      ${[
        { label: 'Rating', value: company.rating, color: ratingColor },
        { label: 'Target Price', value: '$' + company.targetPrice.toFixed(2), color: Q.blue },
        { label: 'Last Close', value: '$' + company.lastClosingPrice.toFixed(2), color: Q.charcoal },
        { label: 'Upside/Downside', value: upsideVal + '%', color: upsideNum > 0 ? Q.green : Q.maroon }
      ].map((m, idx, arr) => `
        <div style="flex:1;padding:10px 12px;${idx < arr.length - 1 ? 'border-right:1px solid ' + Q.border + ';' : ''}text-align:center">
          <div style="font-size:${Math.max(fs - 2, 7)}pt;color:${Q.grey500};text-transform:uppercase;letter-spacing:0.08em;font-weight:600;font-family:${font};margin-bottom:3px">${m.label}</div>
          <div style="font-size:${fs + 2}pt;font-weight:700;color:${m.color};font-family:${font}">${m.value}</div>
        </div>
      `).join('')}
    </div>

    <!-- RESEARCH TEAM BAR -->
    <div data-no-size-override style="padding:5px ${mx}px;border-bottom:1px solid ${Q.border};display:flex;align-items:center;gap:8px;background:${Q.white}">
      <span style="font-size:${Math.max(fs - 2, 7)}pt;color:${Q.grey500};text-transform:uppercase;letter-spacing:0.15em;font-weight:600;font-family:${font}">Research Team</span>
      <span style="font-size:${fs - 1}pt;color:${Q.navy};font-weight:700;font-family:${font}">${teamStr}</span>
    </div>

    <!-- BODY — strict ${mx}px grid margins -->
    <div style="padding:16px ${mx}px 20px">
      ${buildSection('Business Description', noteDescription)}
      ${buildSection('Key Growth Drivers', noteGrowthDrivers)}
      ${buildSection('Highlights', noteHighlights)}
      ${buildSection('Risks', noteRisks)}
      ${buildSection('Valuation', noteValuation)}
      ${buildSection('Recommendation', noteRecommendation)}
      ${noteFinancials && noteFinancials.replace(/<[^>]*>/g, '').trim() ? buildSection(noteFinancialsTitle || 'Financials & Charts', noteFinancials) : ''}
    </div>

    <!-- FOOTER -->
    <div data-no-size-override style="border-top:2px solid ${Q.navy};padding:6px ${mx}px;display:flex;justify-content:space-between;align-items:center;background:${Q.grey50}">
      <div>
        <div style="font-size:${Math.max(fs - 3, 7)}pt;color:${Q.grey500};text-transform:uppercase;letter-spacing:0.15em;font-family:${font}">Qatari Algerian Investment Company — Strictly Private & Confidential</div>
        <div style="font-size:${Math.max(fs - 2, 7)}pt;color:${Q.grey400};margin-top:1px;font-family:${font}">Analyst: ${company.analyst} | ${reportDateStr}</div>
      </div>
    </div>
  </div>`;

  // Render to hidden container
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;left:-9999px;top:0;z-index:-1;';
  container.innerHTML = noteHtml;
  document.body.appendChild(container);
  const el = container.querySelector('#note-render');

  // Force user-selected font on ALL body elements
  el.querySelectorAll('*').forEach(child => {
    child.style.fontFamily = font;
    if (!child.closest('[data-no-size-override]')) {
      if (!child.style.textTransform && child.tagName !== 'TH') {
        child.style.fontSize = fs + 'pt';
      }
    }
  });

  // Style tables — institutional look
  el.querySelectorAll('table').forEach(tbl => {
    tbl.style.cssText = `border-collapse:collapse;width:100%;margin:10px 0;font-size:${fs}pt;font-family:${font};`;
    tbl.querySelectorAll('th').forEach(th => {
      th.style.cssText = `text-align:left;font-size:${Math.max(fs - 1, 8)}pt;font-weight:700;color:${Q.navy};letter-spacing:0.06em;text-transform:uppercase;padding:7px 10px;border-bottom:2px solid ${Q.navy};background:${Q.grey50};font-family:${font};`;
    });
    tbl.querySelectorAll('td').forEach(td => {
      td.style.cssText = `padding:6px 10px;border-bottom:1px solid ${Q.border};font-size:${fs}pt;color:${Q.charcoal};font-family:${font};line-height:1.5;`;
    });
  });
  // Style lists — clean bullets
  el.querySelectorAll('ul').forEach(l => { l.style.cssText = `list-style:disc;margin:4px 0 8px;padding-left:20px;font-family:${font};font-size:${fs}pt;`; });
  el.querySelectorAll('ol').forEach(l => { l.style.cssText = `margin:4px 0 8px;padding-left:20px;font-family:${font};font-size:${fs}pt;`; });
  el.querySelectorAll('li').forEach(li => { li.style.cssText = `font-size:${fs}pt;line-height:1.6;color:${Q.charcoal};margin-bottom:3px;font-family:${font};`; });
  el.querySelectorAll('strong,b').forEach(b => { b.style.cssText = `color:${Q.navy};font-family:${font};font-size:${fs}pt;`; });
  // Force on inline elements from rich text
  el.querySelectorAll('p,span,em,i,u').forEach(node => {
    if (!node.closest('[data-no-size-override]')) {
      node.style.fontFamily = font;
      node.style.fontSize = fs + 'pt';
      node.style.lineHeight = '1.6';
    }
  });

  await new Promise(r => setTimeout(r, 300));

  // Collect section AND table positions for smart page breaks
  const breakPoints = [];
  const noteTop = el.getBoundingClientRect().top;
  el.querySelectorAll('.note-section').forEach(sec => {
    const rect = sec.getBoundingClientRect();
    breakPoints.push({ y: rect.top - noteTop, h: rect.height, type: 'section' });
  });
  el.querySelectorAll('table').forEach(tbl => {
    const rect = tbl.getBoundingClientRect();
    breakPoints.push({ y: rect.top - noteTop, h: rect.height, type: 'table' });
  });

  const elWidth = el.offsetWidth;
  const canvas = await window.html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
  document.body.removeChild(container);

  // Canvas-slicing pagination with smart section breaks
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();
  const topPad = 10;
  const botPad = 10;
  const pxPerMm = canvas.width / pdfW;
  const scaleF = canvas.width / elWidth;

  const imgH = (canvas.height * pdfW) / canvas.width;
  const page1H = pdfH - botPad;
  const pageNH = pdfH - topPad - botPad;

  // Convert break points from element-px to mm
  const bpMm = breakPoints.map(bp => ({
    y: (bp.y * scaleF) / pxPerMm,
    h: (bp.h * scaleF) / pxPerMm,
    type: bp.type
  }));

  // Build slices with section-aware breaks
  const slices = [];
  let offset = 0;
  while (offset < imgH) {
    const isFirst = slices.length === 0;
    let maxH = isFirst ? page1H : pageNH;
    let cutAt = Math.min(offset + maxH, imgH);

    // Check if cut would split a section title from its content
    if (cutAt < imgH) {
      const keepZone = 40; // mm
      const keepZoneStart = cutAt - keepZone;
      for (const bp of bpMm) {
        if (bp.y > keepZoneStart && bp.y < cutAt && bp.y > offset + 50) {
          cutAt = bp.y - 1;
          break;
        }
        if (bp.type === 'table' && bp.y < cutAt && (bp.y + bp.h) > cutAt && bp.h < pageNH && bp.y > offset + 50) {
          cutAt = bp.y - 1;
          break;
        }
      }
    }

    const contentH = cutAt - offset;
    slices.push({ srcY: offset, h: contentH, destY: isFirst ? 0 : topPad });
    offset += contentH;
  }

  // Render each slice as a cropped canvas image
  for (let i = 0; i < slices.length; i++) {
    if (i > 0) pdf.addPage();
    const s = slices[i];
    const srcYpx = Math.round(s.srcY * pxPerMm);
    const srcHpx = Math.min(Math.round(s.h * pxPerMm), canvas.height - srcYpx);
    if (srcHpx <= 0) continue;

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = srcHpx;
    const sctx = sliceCanvas.getContext('2d');
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    sctx.drawImage(canvas, 0, srcYpx, canvas.width, srcHpx, 0, 0, canvas.width, srcHpx);

    const sliceData = sliceCanvas.toDataURL('image/jpeg', 0.95);
    const sliceHmm = (srcHpx / pxPerMm);
    pdf.addImage(sliceData, 'JPEG', 0, s.destY, pdfW, sliceHmm);

    // Institutional page footer
    pdf.setFontSize(6.5);
    pdf.setTextColor(144, 144, 144);
    pdf.text('QAIC — Strictly Private & Confidential', 10, pdfH - 4);
    pdf.text(`${company.ticker} | Investment Note`, pdfW / 2, pdfH - 4, { align: 'center' });
    pdf.text(`Page ${i + 1} of ${slices.length}`, pdfW - 10, pdfH - 4, { align: 'right' });
  }

  pdf.save(`${company.ticker}_Investment_Note.pdf`);
}
