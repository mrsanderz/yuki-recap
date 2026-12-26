// node test/engine.test.mjs — a day with known runs, written as GPX in several dialects
import '../resorts.js'; import '../japan.js'; import '../engine.js'; import assert from 'node:assert';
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
{ const S = E.sample(), a = E.aggregate(S, 's2025'); console.log('sample', { days: a.days, runs: a.runs, vert: a.vert, dist: a.dist, top: a.top, type: a.type, long: a.longest.d, first: a.firstRun }, a.resorts.map(r => r.name + r.days).join(' '), JSON.stringify(S).length); }
