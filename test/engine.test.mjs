// node test/engine.test.mjs — a day with known runs, written as GPX in several dialects
import '../resorts.js'; import '../japan.js'; import '../engine.js'; import assert from 'node:assert'; import fs from 'node:fs'; import zlib from 'node:zlib'; import { Day, record, gpx as write, cases, measure } from './truth.mjs';
const E = globalThis.Engine, k = Math.cos(36.789 * Math.PI / 180);
let sd = 3; const N = () => ((sd = sd * 16807 % 2147483647) / 2147483647 - .5);
function day({ runs = 6, v = 12, noise = 2, ele = true, dt = 1, start = '2026-01-10T00:00:00Z', la0 = 36.789, lo0 = 138.782, spike = false }) {
  let t = Date.parse(start) / 1000, s = [], y = 0, z = 900;
  const put = () => s.push([la0 + (y + N() * noise) / 111320, lo0 + N() * noise / 111320 / k, z + N() * 3, t]);
  for (let r = 0; r < runs; r++) {
    for (let i = 0; i < 480; i += dt) { y -= 2.5 * dt; z += 300 / 480 * dt; put(); t += dt; }
    for (let i = 0; i < 60; i += dt) { put(); t += dt; }
    const T = 1200 / v; for (let i = 0; i < T; i += dt) { const q = Math.min(dt, T - i); y += v * q; z -= 300 / T * q; put(); t += q; }
    for (let i = 0; i < 90; i += dt) { put(); t += dt; }
  }
  if (spike) s[900][0] += .05;
  return { s, ele };
}
const gpx = ({ s, ele }, pre = '') => `<?xml version="1.0"?><${pre}gpx version="1.1"><${pre}trk><${pre}name>2026/01/10</${pre}name><${pre}trkseg>` + s.map(p => `<${pre}trkpt lon="${p[1]}" lat="${p[0]}">${ele ? `<${pre}ele>${p[2]}</${pre}ele>` : ''}<${pre}time>${new Date(p[3] * 1000).toISOString()}</${pre}time></${pre}trkpt>`).join('\n') + `</${pre}trkseg></${pre}trk></${pre}gpx>`;
const near = (a, b, tol, m) => assert(Math.abs(a - b) <= b * tol, `${m}: ${a} vs ${b}`);
const run = (o, pre) => E.sessionsFrom(E.parseGPX(gpx(day(o), pre)));

for (const [n, o, pre] of [['1 Hz', {}], ['5 s', { dt: 5 }], ['prefixed + GPS jump', { spike: true }, 'g:']]) {
  const [s] = run(o, pre);
  assert.equal(s.runs.length, 6, n); assert.equal(s.lifts, 6); near(s.vert, 1800, .04, n + ' vert'); near(s.dist, 7200, .12, n + ' dist'); near(s.top, 43.2, .15, n + ' top');
  assert.equal(s.resort, '苗場スキー場'); assert.equal(s.date, '2026-01-10'); near(s.runs[0].m, 549, .01, 'first run 09:09 JST');
  console.log('ok', n, 'vert', s.vert, 'dist', s.dist, 'top', s.top);
}
{ const [s] = run({ ele: false }); assert(!s.hasEle && s.runs.length === 0 && s.dist > 7000); assert(E.aggregate([s], 'y2026').main === 'dist'); console.log('ok no elevation'); }
{ // two days in one file, late night belongs to the day it began
  const a = day({ runs: 2 }), b = day({ runs: 2, start: '2026-01-11T14:30:00Z' }); const L = E.sessionsFrom(E.parseGPX(gpx({ s: [...a.s, ...b.s], ele: true })));
  assert.deepEqual(L.map(s => s.date), ['2026-01-10', '2026-01-11']); assert.equal(E.aggregate(L, 's2025').days, 2); assert.equal(E.aggregate(L, 's2025').streak, 2); console.log('ok split days'); }
{ // mountain road home at 60 km/h, 3% grade, must not count
  const d = day({ runs: 3 }); let [la, lo, z, t] = d.s.at(-1); for (let i = 0; i < 1200; i++) { la += 16.7 / 111320; z -= .5; d.s.push([la, lo, z, ++t]); }
  const [s] = E.sessionsFrom(E.parseGPX(gpx(d))); assert.equal(s.runs.length, 3); assert(s.top < 52); console.log('ok drive home ignored'); }
for (const [x, m] of [['<html>', 'notgpx'], ['<gpx><trk><trkpt lat="1" lon="2"></trkpt></trk></gpx>', 'notime']]) assert.throws(() => E.parseGPX(x), { message: m });
{ const z = E.zip([{ name: 'a.gpx', data: new TextEncoder().encode('hi') }]); const u = await E.unzip(await z.arrayBuffer()); assert.equal(u[0].text, 'hi'); console.log('ok zip round trip'); }
{ // yukiyama 11.1 format: one line, ~6 s sampling, file name as track name
  const d = day({ dt: 6 }), g = E.parseGPX(gpx(d).replace(/\n/g, '').replace('2026/01/10', 'yukiyama_20260110_090000')); const [s] = E.sessionsFrom(g); assert.equal(s.runs.length, 6); near(s.vert, 1800, .05, 'vert'); near(s.top, 43.2, .15, 'top'); assert.equal(s.resort, '苗場スキー場');
  const f = E.sessionsFrom(E.parseGPX(gpx(day({ dt: 6, la0: 10 })).replace('2026/01/10', 'yukiyama_20260110_090000')))[0]; assert.equal(f.resort, ''); console.log('ok yukiyama format'); }
{ const m = (date, sea) => ({ date, sea }); assert.deepEqual(['2026-06-30', '2026-07-01', '2026-12-31', '2027-01-01'].map(E.seasonOf), [2025, 2026, 2026, 2026]); assert.deepEqual(E.periods([m('2026-07-05', 2025), m('2026-12-22')]), ['s2026', 's2025', 'y2026', 'all']);
  assert(E.ongoing('s2026', '2026-12-26') && !E.ongoing('s2025', '2026-12-26')); for (const [la, lo, p] of [[36.789, 138.77, '新潟県'], [42.86, 140.69, '北海道'], [37.627, 140.038, '福島県'], [38.16, 140.4, '山形県'], [36.7, 137.83, '長野県']]) assert.equal(E.prefOf(la, lo), p); assert.equal(E.prefOf(45.98, 7.75), null);
  const S = E.sample(), a = E.aggregate(S, 's2025', { today: '2026-12-26' }), b = E.aggregate(S, 's2026', { today: '2026-12-26' }); assert.equal(a.prev.days, 6); assert(!a.open && b.open); assert(b.prev === undefined, 'nothing skied by 26 Dec last season'); assert(E.aggregate(S, 's2026', { today: '2026-12-29' }).prev.days === 2); console.log('ok seasons, prefectures', Object.keys(a.prefs)); }
{ const S = E.sample(), a = E.aggregate(S, 's2025'); console.log('sample', { days: a.days, runs: a.runs, vert: a.vert, dist: a.dist, top: a.top, type: a.type, long: a.longest.d, first: a.firstRun }, a.resorts.map(r => r.name + r.days).join(' ')); assert.equal(a.days, 14); assert(a.top > 65 && a.top < 78 && Object.keys(a.prefs).length >= 4 && S.every(s => s.resort && s.runs.length === s.lifts)); assert.deepEqual(E.sample(), S, 'the sample never changes'); }

// ---- known truth, bad phones: no run missed or invented; mean error in % (turns between fixes are lost, hence distance and top speed)
{ const max = { vert: 4, dist: 10, top: 11, time: 10 }; let n = 0;
  for (const c of Object.keys(cases)) { const r = measure(E, c); assert(!r.lost && !r.bad, `${c}: runs off by ${r.n}, ${r.lost} days lost`); for (const f in max) assert(r[f] <= max[f], `${c}: ${f} off by ${r[f].toFixed(1)} %`); n++; } console.log('ok', n, 'cases against the truth'); }

const lapday = (seed, start, la, lo) => { const d = new Day(seed, start, la, lo); for (let i = 0; i < 3; i++) { const x = d.x, y = d.y; d.lift(1200, 300, 1.5).run(0, [[1500, .2]], { to: [x, y] }); } return d; };
const read = (d, rec, name) => E.sessionsFrom(E.parseGPX(write(record(d, rec), name)));
{ // the id recognises a second import, so it must stay as it was in the first release
  const pts = record(lapday(4)), ids = (...a) => E.sessionsFrom(E.parseGPX(write(...a))).map(s => s.id); assert.deepEqual(ids(pts), ['1768003200_36.789_138.782']);
  assert.deepEqual(ids(pts, '苗場'), ids(pts), 'renamed'); assert.deepEqual(ids(pts.map(p => ({ ...p, e: p.e + 40 }))), ids(pts), 'height corrected later'); assert.deepEqual(ids(pts.slice(0, -50)), ids(pts), 'exported before the day was over'); console.log('ok ids'); }
{ // two recordings on one day count as one day
  const [a] = read(lapday(5)), [b] = read(lapday(6, '2026-01-10T05:00:00Z')), A = E.aggregate([a, b], 's2025'); assert.notEqual(a.id, b.id); assert.equal(A.days, 1); assert.equal(A.runs, 6); console.log('ok two recordings a day'); }
{ // a recording paused at the top for lunch: the run starts after it
  const d = new Day(3); d.lift(1200, 300, 1.5).lost(q => q.stay(2400)).run(0, [[1500, .2]], { to: [0, 0] }); const [s] = read(d), at = (d.runs[0].t - d.P[0].t) / 60 + 540; assert(Math.abs(s.runs[0].m - at) < .6, `starts at ${s.runs[0].m}, not ${at}`); assert(s.runs[0].z < 300); console.log('ok lunch at the top'); }
{ // night skiing past midnight stays on its evening, also when the recording starts after midnight
  const L = read(lapday(7, '2026-01-10T14:30:00Z')); assert.equal(L.length, 1); assert.equal(L[0].date, '2026-01-10'); assert.equal(L[0].runs.length, 3); assert(L[0].runs[2].m > 1440); assert.equal(read(lapday(7, '2026-01-10T15:30:00Z'))[0].date, '2026-01-10'); console.log('ok night skiing'); }
{ // abroad: local dates and first runs; one southern winter is one season
  const at = (start, la, lo) => { const [s] = read(lapday(8, start, la, lo)); assert.equal(s.runs.length, 3); return [s.date, Math.floor(s.runs[0].m / 60)]; };
  assert.deepEqual([at('2026-01-10T08:00:00Z', 45.98, 7.75), at('2026-01-10T16:00:00Z', 50.1, -122.95), at('2026-07-20T21:00:00Z', -45.05, 168.73), at('2026-08-01T12:30:00Z', -41.16, -71.44)], [['2026-01-10', 9], ['2026-01-10', 8], ['2026-07-21', 9], ['2026-08-01', 9]]);
  const nz = ['2026-06-20T21:00:00Z', '2026-07-20T21:00:00Z', '2026-09-20T21:00:00Z'].map(t => read(lapday(9, t, -45.05, 168.73))[0]); assert.deepEqual(nz.map(E.seaOf), [2026, 2026, 2026]); assert.equal(E.seaOf(read(lapday(9, '2026-06-20T00:00:00Z'))[0]), 2025); console.log('ok abroad'); }
{ // times without a zone are UTC, whatever zone the phone is in
  const x = write(record(lapday(5))), [a] = E.sessionsFrom(E.parseGPX(x)); for (const y of [x.replace(/Z<\/time>/g, '</time>'), x.replace(/(\d)T(\d\d:\d\d:\d\d)[.\d]*Z</g, '$1 $2<')]) { assert.notEqual(y, x); assert.equal(E.sessionsFrom(E.parseGPX(y))[0].t0, a.t0); } console.log('ok zone-less times'); }

// ---- stored days
const old = s => { const { raw, ver, ...o } = s; return o; }, [one] = read(lapday(3));
{ assert.equal(one.ver, E.VERSION); assert(one.raw instanceof Int32Array && one.raw.length % 4 === 0); assert.deepEqual(E.reanalyze(one), one);
  const mine = { ...one, off: true, sea: 2024, named: true, resort: 'うちの山', vert: 1, ver: 1, raw: one.raw.buffer }; assert.deepEqual(E.reanalyze(mine), { ...one, off: true, sea: 2024, named: true, resort: 'うちの山' }); assert.equal(E.reanalyze({ ...mine, named: false }).resort, one.resort);
  const o = old(one); assert.equal(E.reanalyze(o), o); assert.equal(E.aggregate([o], 's2025').vert, one.vert);
  const [flat] = run({ ele: false }); assert(flat.raw[3] === -2147483648 && !flat.hasEle); assert.deepEqual(E.reanalyze(flat), flat); console.log('ok re-analysis'); }
{ const S = [one, old(run({})[0]), { ...run({ ele: false })[0], off: true, sea: 2024 }], text = E.exportBackup(S); assert.deepEqual(E.importBackup(text), S); assert(E.exportBackup([one]).length < one.raw.length * 2.5 + 2e4);
  assert.deepEqual(E.importBackup(E.exportBackup([{ ...one, ver: 1, vert: 5, sea: 2024 }])), [{ ...one, sea: 2024 }], 'days of an older engine are worked out again'); assert.deepEqual(E.importBackup(E.exportBackup([])), []);
  const o = JSON.parse(text); for (const bad of ['', 'x', 'null', '[]', '{}', '<gpx/>', text.slice(0, -9), JSON.stringify({ ...o, v: 9 }), JSON.stringify({ ...o, format: 'y' }), JSON.stringify({ ...o, days: 5 }), JSON.stringify({ ...o, days: [null] }), JSON.stringify({ ...o, days: [{ ...o.days[0], raw: '%%' }] }), JSON.stringify({ ...o, days: [{ ...o.days[1], date: 7 }] }), JSON.stringify({ ...o, days: [{ ...o.days[1], runs: null }] })]) assert.throws(() => E.importBackup(bad), { message: 'badbackup' }, bad.slice(0, 40));
  console.log('ok backup'); }

// ---- zip without DecompressionStream (Safari before 16.4, Chrome before 103)
{ const text = Buffer.from(write(record(lapday(2)))), noise = Buffer.from(Uint8Array.from({ length: 70000 }, () => 256 * (N() + .5))), z = zlib.constants;
  for (const d of [Buffer.alloc(0), Buffer.from('a'), Buffer.alloc(300000, 'ab'), text, noise]) for (const o of [{ level: 0 }, { level: 1 }, { level: 9 }, { strategy: z.Z_FIXED }, { strategy: z.Z_HUFFMAN_ONLY }, { strategy: z.Z_RLE }]) assert(Buffer.from(E.inflate(new Uint8Array(zlib.deflateRawSync(d, o)), d.length)).equals(d), `inflate ${d.length} ${JSON.stringify(o)}`);
  assert.throws(() => E.inflate(new Uint8Array(zlib.deflateRawSync(text)).subarray(0, 3000), text.length));
  const put = (name, d) => { const c = zlib.deflateRawSync(d), n = Buffer.from(name), h = Buffer.alloc(46); h.writeUInt32LE(0x02014b50, 0); h.writeUInt16LE(8, 10); h.writeUInt32LE(c.length, 20); h.writeUInt32LE(d.length, 24); h.writeUInt16LE(n.length, 28); const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(8, 8); l.writeUInt32LE(c.length, 18); l.writeUInt32LE(d.length, 22); l.writeUInt16LE(n.length, 26); return [Buffer.concat([l, n, c]), Buffer.concat([h, n])]; };
  const [l, h] = put('a.gpx', text), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(h.length, 12); end.writeUInt32LE(l.length, 16); const zip = Buffer.concat([l, h, end]), ab = zip.buffer.slice(zip.byteOffset, zip.byteOffset + zip.length), DS = globalThis.DecompressionStream;
  for (const D of [DS, undefined, class { constructor() { throw new TypeError('deflate-raw'); } }]) { globalThis.DecompressionStream = D; const [f] = await E.unzip(ab); assert.equal(f.name, 'a.gpx'); assert(f.text === text.toString()); } globalThis.DecompressionStream = DS; console.log('ok inflate'); }

{ // Safari 15.4 and Chrome 90 must be able to read the file
  const src = fs.readFileSync(new URL('../engine.js', import.meta.url), 'utf8'), bad = src.match(/\(\?<[=!]|\.at\(|\.(findLast|findLastIndex|toSorted|toReversed|toSpliced)\(|structuredClone|groupBy|hasOwn|static \{/g); assert.equal(bad, null, String(bad)); console.log('ok old browsers'); }
