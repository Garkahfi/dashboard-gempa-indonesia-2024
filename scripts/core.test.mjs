import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { selectEvents, summarize, toCSV } from '../core.mjs';
const { events } = JSON.parse(await readFile(new URL('../data/gempa_2024.json', import.meta.url), 'utf8'));
test('snapshot memiliki 1.796 ID unik dan total bulanan yang diketahui', () => {
  assert.equal(events.length, 1796);
  assert.equal(new Set(events.map(e => e.id)).size, 1796);
  const s = summarize(events);
  assert.deepEqual(s.months, [173,141,159,174,154,154,135,152,125,145,141,143]);
  assert.equal(s.magnitudes.reduce((a,b) => a+b), events.length);
  assert.equal(s.depths.reduce((a,b) => a+b), events.length);
});
test('filter triwulan dan magnitudo menjaga total semua grafik konsisten', () => {
  for (const quarter of ['all', '1', '2', '3', '4']) for (const mag of [4, 5, 6]) {
    const selected = selectEvents(events, quarter, mag), s = summarize(selected, quarter);
    assert.ok(selected.every(e => e.mag >= mag));
    assert.equal(s.months.reduce((a,b) => a+b), selected.length);
    assert.equal(s.magnitudes.reduce((a,b) => a+b), selected.length);
    assert.equal(s.depths.reduce((a,b) => a+b), selected.length);
    assert.equal(s.monthLabels.length, quarter === 'all' ? 12 : 3);
    assert.ok(s.strongest.every((e, i, a) => i === 0 || a[i-1].mag >= e.mag));
  }
  assert.equal(selectEvents(events, '1', 4).length, 473);
});
test('batas kedalaman 70 dan 300 km serta batas magnitudo masuk kelompok benar', () => {
  const fixture = [
    {time:'2024-01-01T00:00:00Z',mag:4,depth:69.9},
    {time:'2024-01-01T00:00:00Z',mag:4.5,depth:70},
    {time:'2024-01-01T00:00:00Z',mag:5,depth:300},
    {time:'2024-01-01T00:00:00Z',mag:5.5,depth:300.1},
    {time:'2024-01-01T00:00:00Z',mag:6,depth:10}
  ];
  assert.deepEqual(summarize(fixture).depths, [2,2,1]);
  assert.deepEqual(summarize(fixture).magnitudes, [1,1,1,1,1]);
});
test('hasil kosong tidak menghasilkan NaN atau statistik palsu', () => {
  const s = summarize([], '2');
  assert.deepEqual(s.months, [0,0,0]);
  assert.equal(s.maxMag, null); assert.equal(s.meanDepth, null); assert.equal(s.shallowPct, null);
  assert.deepEqual(s.strongest, []);
});
test('CSV ekspor mengutip lokasi berkoma dan mencegah formula spreadsheet', () => {
  const csv = toCSV([{...events[0], place: '=TEST("a,b")'}]);
  assert.ok(csv.startsWith('\uFEFFid,time,'));
  assert.ok(csv.includes('"\'=TEST(""a,b"")"'));
});
