export function parseBloombergSegmentData(segmentString) {
  if (!segmentString) return [];
  try {
    if (Array.isArray(segmentString)) {
      return segmentString.map(s => ({
        name: s.name || s.segment,
        value: s.value || s.revenue,
        percentage: s.percentage || s.pct
      }));
    }
    if (typeof segmentString === 'string') {
      const parsed = JSON.parse(segmentString);
      return Array.isArray(parsed) ? parsed : [];
    }
    return [];
  } catch {
    return [];
  }
}

export async function fetchCompanyByIsin(isin, config = {}) {
  const { bloombergConfig = {}, factsetConfig = {} } = config;
  if (!isin || isin.length !== 12) {
    return { error: 'Invalid ISIN format. ISIN must be 12 characters.' };
  }

  try {
    // 1. Bloomberg
    if (bloombergConfig.enabled && bloombergConfig.apiKey) {
      try {
        const headers = { 'Authorization': `Bearer ${bloombergConfig.apiKey}`, 'Content-Type': 'application/json', 'Accept': 'application/json' };
        const refUrl = bloombergConfig.referenceDataUrl || 'https://api.bloomberg.com/eap/catalogs/bbg/datasets/reference';
        const idRes = await fetch(`${refUrl}/symbology?isin=${isin}`, { method: 'GET', headers });
        if (idRes.ok) {
          const idData = await idRes.json();
          const ticker = idData?.data?.[0]?.ticker || idData?.data?.[0]?.parsekyable_des;
          if (ticker) {
            const fields = 'TICKER,NAME,LONG_COMP_NAME,CIE_DES,GICS_SECTOR_NAME,PX_LAST,LAST_UPDATE_DT,PX_CLOSE_DT,PRODUCT_SEGMENT_REVENUES,GEO_SEGMENT_REVENUES,SALES_REV_TURN,CURRENCY';
            const apiUrl = bloombergConfig.apiUrl || 'https://api.bloomberg.com/eap/catalogs/bbg/datasets';
            const dataRes = await fetch(`${apiUrl}/prices/snapshots?securities=${ticker}%20Equity&fields=${fields}`, { method: 'GET', headers });
            if (dataRes.ok) {
              const d = (await dataRes.json())?.data?.[0];
              if (d) {
                return {
                  source: 'Bloomberg', ticker: d.TICKER || ticker.replace(' Equity', ''),
                  name: d.LONG_COMP_NAME || d.NAME, description: d.CIE_DES || '',
                  sector: d.GICS_SECTOR_NAME || '', lastClosingPrice: parseFloat(d.PX_LAST) || 0,
                  priceDate: d.PX_CLOSE_DT || d.LAST_UPDATE_DT, currency: d.CURRENCY || 'USD',
                  revenueBySegment: parseBloombergSegmentData(d.PRODUCT_SEGMENT_REVENUES),
                  revenueByGeography: parseBloombergSegmentData(d.GEO_SEGMENT_REVENUES), isin
                };
              }
            }
          }
        }
      } catch (e) { console.log('Bloomberg ISIN error, trying FactSet...', e); }
    }

    // 2. FactSet
    if (factsetConfig.enabled && factsetConfig.username && factsetConfig.apiKey) {
      try {
        const auth = btoa(`${factsetConfig.username}:${factsetConfig.apiKey}`);
        const headers = { 'Authorization': `Basic ${auth}`, 'Content-Type': 'application/json', 'Accept': 'application/json' };
        const symUrl = factsetConfig.symbologyUrl || 'https://api.factset.com/content/symbology/v2/symbol';
        const symRes = await fetch(symUrl, { method: 'POST', headers, body: JSON.stringify({ ids: [isin], idType: 'ISIN', outputIdTypes: ['ticker', 'entityId', 'regionalId'] }) });
        if (symRes.ok) {
          const symData = await symRes.json();
          const info = symData?.data?.[0];
          const ticker = info?.ticker || info?.regionalId;
          const entityId = info?.entityId;
          if (ticker || entityId) {
            const fundsUrl = factsetConfig.fundamentalsUrl || 'https://api.factset.com/content/factset-fundamentals/v2';
            const priceUrl = factsetConfig.apiUrl || 'https://api.factset.com/content/prices/v1/prices';
            const [profRes, prcRes, segRes] = await Promise.all([
              fetch(`${fundsUrl}/company-reports/profile`, { method: 'POST', headers, body: JSON.stringify({ ids: [entityId || `${ticker}-US`] }) }),
              fetch(priceUrl, { method: 'POST', headers, body: JSON.stringify({ ids: [`${ticker}-US`], fields: ['price', 'priceDate', 'currency'], frequency: 'D' }) }),
              fetch(`${fundsUrl}/segments`, { method: 'POST', headers, body: JSON.stringify({ ids: [entityId || `${ticker}-US`], segmentType: ['BUS', 'GEO'], metrics: ['SALES'] }) })
            ]);
            let profile = {}, priceData = {}, segments = [];
            if (profRes.ok) profile = (await profRes.json())?.data?.[0] || {};
            if (prcRes.ok) priceData = (await prcRes.json())?.data?.[0] || {};
            if (segRes.ok) segments = (await segRes.json())?.data || [];
            return {
              source: 'FactSet', ticker: ticker?.replace('-US', '') || '',
              name: profile.companyName || profile.name || '', description: profile.businessDescription || profile.description || '',
              sector: profile.sector || profile.gicsSector || '', lastClosingPrice: parseFloat(priceData.price) || 0,
              priceDate: priceData.priceDate, currency: priceData.currency || 'USD',
              revenueBySegment: segments.filter(s => s.segmentType === 'BUS').map(s => ({ name: s.segmentLabel, value: s.sales, percentage: s.salesPct })),
              revenueByGeography: segments.filter(s => s.segmentType === 'GEO').map(s => ({ name: s.segmentLabel, value: s.sales, percentage: s.salesPct })),
              isin
            };
          }
        }
      } catch (e) { console.log('FactSet ISIN error:', e); }
    }

    // 3. OpenFIGI fallback (no Yahoo Finance)
    try {
      const res = await fetch('https://api.openfigi.com/v3/mapping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([{ idType: 'ID_ISIN', idValue: isin }]) });
      if (res.ok) {
        const sec = (await res.json())?.[0]?.data?.[0];
        if (sec) {
          return {
            source: 'OpenFIGI', ticker: sec.ticker, name: sec.name,
            description: `${sec.name} - ${sec.securityType} traded on ${sec.exchCode}`,
            sector: sec.marketSector || '', lastClosingPrice: 0,
            priceDate: new Date().toISOString().split('T')[0], currency: 'USD',
            revenueBySegment: [], revenueByGeography: [], isin
          };
        }
      }
    } catch (e) { console.log('OpenFIGI error:', e); }

    return { error: 'Could not find company data for this ISIN.' };
  } catch (error) {
    console.error('ISIN lookup error:', error);
    return { error: 'Error looking up ISIN. Please try again or enter details manually.' };
  }
}
