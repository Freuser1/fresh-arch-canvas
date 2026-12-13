// Hämtar kurshistorik för de låsta innehaven och skriver statiska JSON-filer till
// public/nyhetsbrev/kurser/<period>.json, som nyhetsbrev.html läser.
//
// GitHub Pages kan inte köra en server, så det här ersätter AI Studio-appens /api/stocks.
// Körs av GitHub Actions före varje bygge (och varje vardagskväll via schemat i deploy.yml).
// Lokalt: `npm run kurser`.
//
// Misslyckas hämtningen byggs sajten ändå; graferna visar då "kursdata saknas tillfälligt".
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '../public/nyhetsbrev/kurser');

// Samma id:n som LOCKED_HOLDINGS i src/nyhetsbrev/data.js.
const HOLDINGS = [
  { id: 'KO', symbol: 'KO', currency: 'USD' },
  { id: 'SWED-A', symbol: 'SWED-A.ST', currency: 'SEK' },
  { id: 'PM', symbol: 'PM', currency: 'USD' },
  { id: 'INVE-B', symbol: 'INVE-B.ST', currency: 'SEK' },
  { id: 'AVANZA-EM', symbol: '0P0001H4TL.ST', currency: 'SEK' },
  { id: 'GOOGL', symbol: 'GOOGL', currency: 'USD' },
  { id: 'HM-B', symbol: 'HM-B.ST', currency: 'SEK' },
];

const RANGES = { '1mo': '1d', '3mo': '1d', '6mo': '1d', '1y': '1wk' };

const round2 = (n) => Math.round(n * 100) / 100;

async function fetchChart(item, range) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(item.symbol)}` +
    `?range=${range}&interval=${RANGES[range]}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36', Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const result = data?.chart?.result?.[0];
  if (!result) throw new Error('tomt svar');

  const ts = result.timestamp || [];
  const closes = result.indicators?.quote?.[0]?.close || [];
  const points = [];
  ts.forEach((t, i) => {
    const c = closes[i];
    if (typeof c === 'number' && Number.isFinite(c)) points.push({ t: t * 1000, c: round2(c) });
  });

  const meta = result.meta || {};
  const last = points.length ? points[points.length - 1].c : null;
  const price = Number.isFinite(meta.regularMarketPrice) ? round2(meta.regularMarketPrice) : last;
  const prevDay = points.length >= 2 ? points[points.length - 2].c : (meta.previousClose ?? null);
  const first = points.length ? points[0].c : (meta.chartPreviousClose ?? null);
  const pct = (a, b) => (a != null && b != null && b > 0 ? round2(((a - b) / b) * 100) : null);
  const cs = points.map((p) => p.c);

  return {
    id: item.id,
    currency: meta.currency || item.currency,
    price,
    dayChangePct: pct(price, prevDay),
    periodChangePct: pct(price, first),
    high: cs.length ? Math.max(...cs) : null,
    low: cs.length ? Math.min(...cs) : null,
    points,
    available: points.length > 1 && price != null,
  };
}

mkdirSync(outDir, { recursive: true });
let ok = 0;
let failed = 0;

for (const range of Object.keys(RANGES)) {
  const holdings = [];
  for (const item of HOLDINGS) {
    try {
      holdings.push(await fetchChart(item, range));
      ok++;
    } catch (err) {
      failed++;
      console.warn(`[kurser] ${item.symbol} ${range}: ${err.message}`);
      holdings.push({ id: item.id, currency: item.currency, price: null, points: [], available: false });
    }
  }
  writeFileSync(resolve(outDir, `${range}.json`), JSON.stringify({ range, fetchedAt: new Date().toISOString(), holdings }));
}

console.log(`[kurser] klart: ${ok} hämtade, ${failed} misslyckade -> public/nyhetsbrev/kurser/`);
