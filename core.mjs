export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const MAG_LABELS = ['4,0–<4,5', '4,5–<5,0', '5,0–<5,5', '5,5–<6,0', '≥6,0'];
export const DEPTH_LABELS = ['Dangkal (<70 km)', 'Menengah (70–300 km)', 'Dalam (>300 km)'];
export function selectEvents(events, quarter = 'all', minMag = 4) {
  return events.filter(e => e.mag >= minMag && (quarter === 'all' || Math.floor(new Date(e.time).getUTCMonth() / 3) + 1 === Number(quarter)));
}
export function summarize(events, quarter = 'all') {
  const months = Array.from({ length: 12 }, () => 0);
  const magnitudes = [0, 0, 0, 0, 0], depths = [0, 0, 0];
  for (const e of events) {
    months[new Date(e.time).getUTCMonth()]++;
    magnitudes[e.mag < 4.5 ? 0 : e.mag < 5 ? 1 : e.mag < 5.5 ? 2 : e.mag < 6 ? 3 : 4]++;
    depths[e.depth < 70 ? 0 : e.depth <= 300 ? 1 : 2]++;
  }
  const indices = MONTHS.map((_, i) => i).filter(i => quarter === 'all' || Math.floor(i / 3) + 1 === Number(quarter));
  return {
    count: events.length, months: indices.map(i => months[i]), monthLabels: indices.map(i => MONTHS[i]),
    magnitudes, depths,
    maxMag: events.length ? Math.max(...events.map(e => e.mag)) : null,
    meanDepth: events.length ? events.reduce((n, e) => n + e.depth, 0) / events.length : null,
    shallowPct: events.length ? depths[0] / events.length * 100 : null,
    strongest: [...events].sort((a, b) => b.mag - a.mag || a.time.localeCompare(b.time)).slice(0, 8)
  };
}
export function toCSV(events) {
  // Kutip setiap sel dan netralkan formula spreadsheet pada nilai teks.
  const quote = v => `"${String(typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replaceAll('"', '""')}"`;
  const fields = ['id', 'time', 'latitude', 'longitude', 'depth', 'mag', 'magType', 'place'];
  return '\uFEFF' + [fields.join(','), ...events.map(e => fields.map(f => quote(e[f])).join(','))].join('\r\n');
}
