// Price-source priority: Bloomberg → FactSet → Alpha Vantage
// Yahoo Finance has been removed.

export async function fetchStockPrice(ticker, config = {}) {
  const { bloombergConfig = {}, factsetConfig = {}, alphaVantageConfig = {} } = config;

  try {
    // 1. Try Bloomberg Data License API first
    if (bloombergConfig.enabled && bloombergConfig.apiKey) {
      try {
        const response = await fetch(
          `https://api.bloomberg.com/eap/catalogs/bbg/datasets?securities=${ticker}%20US%20Equity&fields=PX_LAST,LAST_UPDATE_DT`,
          {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${bloombergConfig.apiKey}`,
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            }
          }
        );
        if (response.ok) {
          const data = await response.json();
          const price = data?.data?.[0]?.PX_LAST || data?.data?.[0]?.price;
          if (price) {
            return { price: parseFloat(price), source: 'Bloomberg' };
          }
        }
      } catch (err) {
        console.log('Bloomberg API unavailable, trying FactSet...');
      }
    }

    // 2. Try FactSet API
    if (factsetConfig.enabled && factsetConfig.username && factsetConfig.apiKey) {
      try {
        const auth = btoa(`${factsetConfig.username}:${factsetConfig.apiKey}`);
        const response = await fetch(
          'https://api.factset.com/content/prices/v1/prices',
          {
            method: 'POST',
            headers: {
              'Authorization': `Basic ${auth}`,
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
        if (response.ok) {
          const data = await response.json();
          const priceData = data?.data?.[0];
          const price = priceData?.price || priceData?.adjClose;
          if (price) {
            return { price: parseFloat(price), source: 'FactSet' };
          }
        }
      } catch (err) {
        console.log('FactSet API unavailable, trying Alpha Vantage...');
      }
    }

    // 3. Alpha Vantage (only if key is configured)
    if (alphaVantageConfig.enabled && alphaVantageConfig.apiKey) {
      try {
        const response = await fetch(
          `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${ticker}&apikey=${alphaVantageConfig.apiKey}`
        );
        if (response.ok) {
          const data = await response.json();
          const price = parseFloat(data?.['Global Quote']?.['05. price']);
          if (price) {
            return { price, source: 'Alpha Vantage' };
          }
        }
      } catch (err) {
        console.log('Alpha Vantage API unavailable');
      }
    }

    return null;
  } catch (error) {
    console.error('Error fetching stock price:', error);
    return null;
  }
}

export async function fetchBulkPrices(tickers, config = {}) {
  const { bloombergConfig = {}, factsetConfig = {}, alphaVantageConfig = {} } = config;
  const results = {};

  // Try Bloomberg bulk request first
  if (bloombergConfig.enabled && bloombergConfig.apiKey) {
    try {
      const tickerList = tickers.map(t => `${t}%20US%20Equity`).join(',');
      const response = await fetch(
        `https://api.bloomberg.com/eap/catalogs/bbg/datasets?securities=${tickerList}&fields=PX_LAST`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${bloombergConfig.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      if (response.ok) {
        const data = await response.json();
        data?.data?.forEach(item => {
          if (item.security && item.PX_LAST) {
            const ticker = item.security.replace(' US Equity', '');
            results[ticker] = { price: parseFloat(item.PX_LAST), source: 'Bloomberg' };
          }
        });
        if (Object.keys(results).length > 0) return results;
      }
    } catch {
      console.log('Bloomberg bulk request failed, trying FactSet...');
    }
  }

  // Try FactSet bulk request
  if (factsetConfig.enabled && factsetConfig.username && factsetConfig.apiKey) {
    try {
      const auth = btoa(`${factsetConfig.username}:${factsetConfig.apiKey}`);
      const response = await fetch(
        'https://api.factset.com/content/prices/v1/prices',
        {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ids: tickers.map(t => `${t}-US`),
            fields: ['price'],
            frequency: 'D'
          })
        }
      );
      if (response.ok) {
        const data = await response.json();
        data?.data?.forEach(item => {
          if (item.requestId && item.price) {
            const ticker = item.requestId.replace('-US', '');
            results[ticker] = { price: parseFloat(item.price), source: 'FactSet' };
          }
        });
        if (Object.keys(results).length > 0) return results;
      }
    } catch {
      console.log('FactSet bulk request failed, falling back to individual requests...');
    }
  }

  // Fallback: fetch individually
  for (const ticker of tickers) {
    try {
      const result = await fetchStockPrice(ticker, config);
      if (result) {
        results[ticker] = result;
      }
    } catch {
      // Skip individual failures
    }
  }

  return results;
}
