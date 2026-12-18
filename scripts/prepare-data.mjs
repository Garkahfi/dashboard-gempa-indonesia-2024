import { readFile, writeFile } from 'node:fs/promises';

// Parser CSV mempertahankan koma dan tanda kutip di nama lokasi.
export function parseCSV(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (c === ',' && !quoted) { row.push(cell); cell = ''; }
    else if ((c === '\n' || c === '\r') && !quoted) {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); if (row.some(Boolean)) rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (quoted) throw new Error('CSV memiliki tanda kutip yang tidak ditutup.');
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const headers = rows.shift();
  return rows.map(values => Object.fromEntries(headers.map((h, i) => [h, values[i]])));
}

const root = new URL('../', import.meta.url);
const source = parseCSV(await readFile(new URL('data/gempa_2024.csv', root), 'utf8'));
const events = source.map(r => ({
  id: r.id, time: r.time, latitude: Number(r.latitude), longitude: Number(r.longitude),
  depth: Number(r.depth), mag: Number(r.mag), magType: r.magType, place: r.place
}));
const seen = new Set();
for (const e of events) {
  if (seen.has(e.id) || !e.id || !Number.isFinite(Date.parse(e.time)) ||
    !e.time.startsWith('2024-') || !Number.isFinite(e.mag) || e.mag < 4 ||
    !Number.isFinite(e.depth) || e.depth < 0 || !Number.isFinite(e.latitude) ||
    !Number.isFinite(e.longitude) || e.latitude < -11 || e.latitude > 6 ||
    e.longitude < 95 || e.longitude > 141) throw new Error(`Data tidak valid: ${e.id}`);
  seen.add(e.id);
}
events.sort((a, b) => a.time.localeCompare(b.time));
const result = {
  metadata: {
    title: 'Gempa Indonesia & sekitarnya 2024', provider: 'USGS Earthquake Catalog',
    sourceUrl: 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv&starttime=2024-01-01&endtime=2025-01-01&minlatitude=-11&maxlatitude=6&minlongitude=95&maxlongitude=141&minmagnitude=4&eventtype=earthquake&orderby=time-asc&limit=20000',
    documentationUrl: 'https://earthquake.usgs.gov/fdsnws/event/1/',
    period: '[2024-01-01T00:00:00Z, 2025-01-01T00:00:00Z)', timezone: 'UTC',
    bounds: { minLatitude: -11, maxLatitude: 6, minLongitude: 95, maxLongitude: 141 },
    minMagnitude: 4, count: events.length,
    note: 'Snapshot CSV lokal dari tugas sebelumnya; tanggal unduh asli tidak tercatat. Katalog USGS dapat direvisi. Batas persegi panjang mencakup perairan dan wilayah negara tetangga.'
  }, events
};
await writeFile(new URL('data/gempa_2024.json', root), JSON.stringify(result));
console.log(`JSON berhasil dibuat: ${events.length} kejadian unik.`);
