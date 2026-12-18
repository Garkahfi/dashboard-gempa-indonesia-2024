import { MONTHS, MAG_LABELS, DEPTH_LABELS, selectEvents, summarize, toCSV } from './core.mjs';
const $ = id => document.getElementById(id);
const number = (n, digits = 0) => n == null ? '—' : n.toLocaleString('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const charts = {};
let events = [], filtered = [];
const green = '#23765d', muted = '#738176', grid = '#edf0e9';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function baseOptions() {
  return {
    responsive: true, maintainAspectRatio: false, animation: reducedMotion ? false : { duration: 450 },
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#203b33', padding: 12, cornerRadius: 6, displayColors: false } },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { color: muted, font: { size: 10 }, maxRotation: 0, autoSkip: true }, title: { display: true, text: 'Bulan (UTC)', color: muted, font: { size: 10 } } },
      y: { beginAtZero: true, border: { display: false }, grid: { color: grid }, ticks: { color: muted, precision: 0, font: { size: 10 } }, title: { display: true, text: 'Jumlah kejadian', color: muted, font: { size: 10 } } }
    }
  };
}
function initCharts() {
  Chart.defaults.font.family = 'Arial, Helvetica, sans-serif';
  charts.trend = new Chart($('trend-chart'), { type: 'line', data: { labels: [], datasets: [{ label: 'Jumlah gempa', data: [], borderColor: green, backgroundColor: '#23765d12', fill: true, tension: .28, borderWidth: 2.5, pointRadius: 3.5, pointHoverRadius: 6, pointBackgroundColor: '#fff', pointBorderWidth: 2 }] }, options: { ...baseOptions(), interaction: { mode: 'index', intersect: false } } });
  const barOptions = baseOptions();
  barOptions.scales.x.title.text = 'Kelompok magnitudo (M)';
  charts.mag = new Chart($('mag-chart'), { type: 'bar', data: { labels: MAG_LABELS, datasets: [{ label: 'Jumlah gempa', data: [], backgroundColor: [green, '#629b7a', '#9bb991', '#e5b67d', '#c6774d'], borderRadius: 5, maxBarThickness: 60 }] }, options: barOptions });
  charts.depth = new Chart($('depth-chart'), { type: 'pie', data: { labels: DEPTH_LABELS, datasets: [{ data: [], backgroundColor: [green, '#e3a26b', '#85a7bd'], borderColor: '#fff', borderWidth: 4, hoverOffset: 7 }] }, options: {
    responsive: true, maintainAspectRatio: false, layout: { padding: 5 }, animation: reducedMotion ? false : { duration: 450 },
    plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 7, boxHeight: 7, padding: 15, color: muted, font: { size: 10 } }, onClick: () => {} }, tooltip: { backgroundColor: '#203b33', padding: 12, callbacks: { label: ctx => `${ctx.label}: ${number(ctx.raw)} (${number(ctx.raw / filtered.length * 100, 1)}%)` } } }
  } });
}
function cell(text) { const el = document.createElement('td'); el.textContent = text; return el; }
function renderTable(rows) {
  const body = $('events-body'); body.replaceChildren();
  if (!rows.length) { const tr = document.createElement('tr'); const td = cell('Tidak ada kejadian sesuai filter. Coba periode atau magnitudo lain.'); td.colSpan = 5; tr.append(td); body.append(tr); return; }
  const fmt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
  for (const e of rows) {
    const tr = document.createElement('tr');
    const mag = cell(''); const badge = document.createElement('span'); badge.className = 'mag-pill' + (e.mag >= 6 ? ' strong' : ''); badge.textContent = 'M ' + number(e.mag, 1);
    const type = document.createElement('span'); type.className = 'mag-type'; type.textContent = e.magType;
    mag.append(badge, type);
    const id = cell(''); const link = document.createElement('a'); link.href = `https://earthquake.usgs.gov/earthquakes/eventpage/${encodeURIComponent(e.id)}`; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = e.id + ' ↗'; id.append(link);
    tr.append(cell(fmt.format(new Date(e.time))), cell(e.place), mag, cell(number(e.depth, 1) + ' km'), id); body.append(tr);
  }
}
function render() {
  const quarter = $('quarter').value;
  filtered = selectEvents(events, quarter, Number($('min-mag').value));
  const s = summarize(filtered, quarter);
  $('filter-count').textContent = `${number(s.count)} dari ${number(events.length)} kejadian`;
  $('total').textContent = number(s.count); $('max-mag').textContent = number(s.maxMag, 1);
  $('mean-depth').textContent = number(s.meanDepth, 1); $('shallow').textContent = number(s.shallowPct, 1);
  charts.trend.data.labels = s.monthLabels; charts.trend.data.datasets[0].data = s.months;
  charts.mag.data.datasets[0].data = s.magnitudes; charts.depth.data.datasets[0].data = s.depths;
  Object.values(charts).forEach(chart => chart.update());
  $('trend-summary').textContent = s.monthLabels.map((m, i) => `${m}: ${number(s.months[i])}`).join(' · ') + ' kejadian.';
  $('mag-summary').textContent = MAG_LABELS.map((m, i) => `M ${m}: ${number(s.magnitudes[i])}`).join(' · ') + '.';
  $('depth-summary').textContent = s.count ? DEPTH_LABELS.map((label, i) => `${label}: ${number(s.depths[i])} (${number(s.depths[i] / s.count * 100, 1)}%)`).join(' · ') + '.' : 'Tidak ada kejadian sesuai filter; proporsi tidak tersedia.';
  renderTable(s.strongest);
  $('export').disabled = s.count === 0;
}
try {
  const response = await fetch('./data/gempa_2024.json');
  if (!response.ok) throw new Error('Dataset tidak berhasil dimuat.');
  const data = await response.json();
  if (!Array.isArray(data.events) || !data.events.length) throw new Error('Dataset kosong atau formatnya tidak sesuai.');
  if (typeof Chart === 'undefined') throw new Error('Library Chart.js tidak tersedia. Pastikan folder vendor ikut disalin.');
  events = data.events; initCharts(); render();
  for (const id of ['quarter', 'min-mag', 'reset']) $(id).disabled = false;
  $('quarter').addEventListener('change', render); $('min-mag').addEventListener('change', render);
  $('reset').addEventListener('click', () => { $('quarter').value = 'all'; $('min-mag').value = '4'; render(); });
  $('export').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([toCSV(filtered)], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a'); a.href = url; a.download = `gempa-2024-${$('quarter').value}-M${$('min-mag').value}.csv`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
} catch (error) {
  $('error').hidden = false;
  $('error').textContent = `${error.message} Jalankan melalui npm start atau server web, kemudian muat ulang halaman.`;
  $('filter-count').textContent = 'Data belum tersedia';
  $('events-body').replaceChildren();
  for (const id of ['trend-summary', 'mag-summary', 'depth-summary']) $(id).textContent = 'Visualisasi belum tersedia.';
  console.error(error);
}
