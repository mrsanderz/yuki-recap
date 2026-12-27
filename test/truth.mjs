// Ski days whose runs, vertical, distance, top speed and skiing time are known, and a phone that records them badly.
// node test/truth.mjs [engine.js]  prints the error of an engine on every case; engine.test.mjs asserts the limits.
import { pathToFileURL } from 'node:url';
const D2R = Math.PI / 180, G = 9.81;

// ---- the skier, simulated every second in metres; truth is what the legs were built from
export class Day {
  constructor(seed = 1, start = '2026-01-10T00:00:00Z', la = 36.789, lo = 138.782, z = 900) {
    Object.assign(this, { sd: seed * 7919 + 13, t: Date.parse(start) / 1000, la, lo, x: 0, y: 0, z, P: [], runs: [], cur: null, indoor: 0 });
    for (let i = 0; i < 9; i++) this.rnd(); this.put();
  }
  rnd(a = 0, b = 1) { this.sd = this.sd * 16807 % 2147483647; return a + (b - a) * this.sd / 2147483647; }
  gauss() { return Math.sqrt(-2 * Math.log(this.rnd() + 1e-12)) * Math.cos(6.2832 * this.rnd()); }
  put() { this.P.push({ t: this.t, x: this.x, y: this.y, z: this.z, in: this.indoor, off: this.off }); }
  step(vx, vy, vz) { this.x += vx; this.y += vy; this.z += vz; this.t++; this.put(); }
  stay(s) { for (let i = 0; i < s; i++) this.step(0, 0, 0); return this; }
  lunch(s) { this.indoor = 1; this.stay(s); this.indoor = 0; return this; }
  lost(f) { this.off = 1; f(this); this.off = 0; return this; } // no signal while f happens
  // straight and steady: lifts, gondolas (either way), walking, hiking
  go(len, rise, v, dir, wob = 0) { const n = Math.round(len / v); for (let i = 0; i < n; i++) { const w = wob * Math.sin(i / 9), u = len / n; this.step(Math.cos(dir + w) * u, Math.sin(dir + w) * u, rise / n); } return this; }
  lift(len, rise, dir, v = 2.4, queue = 60) { return this.stay(queue * this.rnd(.4, 1.6)).go(len, rise, v, dir).stay(this.rnd(8, 30)); }
  // to: a point the run should end at; segs: [length m, grade] along the fall line; negative grade is uphill
  run(dir, segs, { vmax = 13, amp = .7, wave = 55, rest = [], to = null } = {}) {
    const r = { t: this.t, dist: 0, top: 0, time: 0, drop: 0 }, total = segs.reduce((a, s) => a + s[0], 0); this.runs.push(r);
    let v = 2, ph = this.rnd() * 6.28, m = .85, s = 0; const rests = rest.map(([f, sec]) => [f * total, sec]);
    const ox = this.x, oy = this.y, ex = to ? to[0] : ox + Math.cos(dir) * total, ey = to ? to[1] : oy + Math.sin(dir) * total, L = Math.hypot(ex - ox, ey - oy) || 1, k = total / L;
    while (s < total) {
      if (rests.length && s >= rests[0][0]) { this.stay(rests.shift()[1]); v = 1; }
      let a = 0, g = segs[segs.length - 1][1]; for (const q of segs) { if (s < a + q[0]) { g = q[1]; break; } a += q[0]; }
      m = Math.min(1.05, Math.max(.55, m + this.gauss() * .035 + (.85 - m) * .03));
      // glide physics: friction 3.5 %, air drag; skating on the flat, side-stepping up steep bumps
      const term = Math.sqrt(Math.max(0, (g - .035) / .00042)), want = Math.max(g < -.06 ? 2 : 2.6, Math.min(term, vmax * m));
      v += Math.max(-3, Math.min(G * Math.max(.02, g) * .8, want - v)); ph += 6.2832 * v / wave;
      const h = amp * Math.min(1, v / 5) * (g > .09 ? 1 : .35) * (v > vmax * .8 ? .4 : 1) * Math.sin(ph), f = v * Math.cos(h), c = v * Math.sin(h); // along and across the line; nobody turns hard at top speed
      const da = Math.atan2(ey - oy, ex - ox), fx = f / k; s += f;
      this.step(Math.cos(da) * fx - Math.sin(da) * c, Math.sin(da) * fx + Math.cos(da) * c, -g * f);
      r.dist += Math.hypot(fx, c); r.time++; r.top = Math.max(r.top, Math.hypot(fx, c) * 3.6); r.drop += Math.max(0, g * f);
    }
    return this;
  }
  // a road: legs of 200-600 m at 30-60 km/h, grade within lo..hi, no stop at the start
  drive(len, lo = .03, hi = .09, vmin = 30, vmax = 60, lights = 0) {
    let dir = this.rnd() * 6.28, v = 6; for (let s = 0; s < len;) { const q = this.rnd(200, 600), g = this.rnd(lo, hi), w = this.rnd(vmin, vmax) / 3.6, b = this.rnd(-.006, .006); for (let u = 0; u < q; u += v) { v += Math.max(-2.5, Math.min(1.5, w - v)); dir += b; this.step(Math.cos(dir) * v, Math.sin(dir) * v, -g * v); } s += q; if (lights && this.rnd() < lights) { this.stay(this.rnd(20, 70)); v = 2; } } return this;
  }
  truth() { const R = this.runs, s = f => R.reduce((a, r) => a + f(r), 0); return { n: R.length, vert: s(r => r.drop), dist: s(r => r.dist), top: Math.max(0, ...R.map(r => r.top)), time: s(r => r.time) }; }
}

// ---- the phone. every: seconds between fixes; drift: slow GPS error, white: jitter; ele 'baro' (0.6 m steps) or 'gps'
export function record(d, { every = 'yuki', drift = 2, white = .4, ele = 'baro', jump = 0, sag = 0, roam = 12 } = {}) {
  const out = [], k = Math.cos(d.la * D2R), t0 = d.P[0].t, T = d.P[d.P.length - 1].t - t0 || 1; let next = t0, ex = 0, ey = 0, ez = 0, hx = 0, hy = 0, last = t0, jl = 0, jx = 0, jy = 0;
  for (const p of d.P) {
    if (p.t < next || p.off) continue; const dt = p.t - last; last = p.t;
    next = p.t + (every === 'yuki' ? (d.rnd() < .43 ? 4 : d.rnd() < .97 ? 6 : Math.round(d.rnd(7, 14))) : every === 'slow' ? Math.round(d.rnd(10, 15)) : every);
    const a = Math.exp(-dt / 60), b = Math.sqrt(1 - a * a); ex = ex * a + d.gauss() * drift * b; ey = ey * a + d.gauss() * drift * b; ez = ez * a + d.gauss() * 5 * b;
    if (p.in) { hx = hx * a + d.gauss() * roam * b; hy = hy * a + d.gauss() * roam * b; if (d.rnd() < .02) { jl = 1 + Math.floor(d.rnd() * 3); jx = d.gauss() * 45; jy = d.gauss() * 45; } } else hx = hy = 0; // indoors the fix roams and jumps
    if (jump && d.rnd() < jump) { jl = 1 + Math.floor(d.rnd() * 2); const r = d.rnd(50, 300), q = d.rnd() * 6.28; jx = Math.cos(q) * r; jy = Math.sin(q) * r; }
    const on = jl > 0; if (on) jl--; const x = p.x + ex + hx + d.gauss() * white + (on ? jx : 0), y = p.y + ey + hy + d.gauss() * white + (on ? jy : 0);
    const z = p.z + sag * (p.t - t0) / T + (ele === 'gps' ? ez + d.gauss() * .8 : 0), e = ele === 'gps' ? +z.toFixed(1) : +(Math.round(z / .6) * .6).toFixed(1);
    out.push({ la: +(d.la + y / 111320).toFixed(7), lo: +(d.lo + x / 111320 / k).toFixed(7), t: p.t, e });
  }
  return out;
}
export const gpx = (pts, name = 'yukiyama_20260110_090000') => `<?xml version="1.0" encoding="UTF-8"?><gpx xmlns="http://www.topografix.com/GPX/1/1" version="1.1" creator="yukiyama"><trk><name>${name}</name><trkseg>` + pts.map(p => `<trkpt lat="${p.la}" lon="${p.lo}"><ele>${p.e}</ele><time>${new Date(p.t * 1000).toISOString()}</time></trkpt>`).join('') + '</trkseg></trk></gpx>';

// ---- the cases
const S = Math.PI / 2, N = -S; // lifts climb to the south, runs come back north
const lap = (d, len = 1200, rise = 300, o = {}) => { const x = d.x, y = d.y, w = d.rnd(-.35, .35); d.lift(len, rise, S + w, o.v || 2.4); const L = len * d.rnd(1.15, 1.4), g = rise / L; return d.run(0, o.segs ? o.segs(L, rise) : [[L * .3, g * 1.25], [L * .4, g], [L * .3, g * .75]], { vmax: d.rnd(9, 17), to: [x + d.rnd(-15, 15), y + d.rnd(-15, 15)], ...o.run }); };
const laps = (d, n, ...a) => { for (let i = 0; i < n; i++) lap(d, ...a); return d; };
const plain = s => laps(new Day(s), 8);
const forest = (d, o = {}) => { d.lift(2600, 420, S, 5); const q = [[300, .2]]; for (let s = 0; s < 3700;) { const l = d.rnd(150, 450), flat = d.rnd() < .3; q.push([l, flat ? d.rnd(.02, .04) : d.rnd(.075, .115)]); s += l; } return d.run(N, q, { vmax: 11, amp: .3, ...o }); };
const bumps = d => { const h = d.rnd(10, 25), x = d.x, y = d.y; d.lift(1500, 300, S); return d.run(0, [[600, .22], [h / .09, -.09], [500, .2], [h / .1, -.1], [700, .16 + 2 * h / 700]], { vmax: 13, to: [x, y + 60] }); };
export const cases = {
  'resort day': [plain],
  '1 Hz': [plain, { every: 1 }],
  '1 Hz, white 3 m': [plain, { every: 1, white: 3 }],
  '10-15 s': [plain, { every: 'slow' }],
  'drift 5 m, GPS height': [plain, { drift: 5, white: 1, ele: 'gps' }],
  'drift 8 m, GPS height': [plain, { drift: 8, white: 1, ele: 'gps' }],
  'white 3 m': [plain, { white: 3 }],
  'jumps 50-300 m': [plain, { jump: .01 }],
  '1 Hz jumps': [plain, { every: 1, jump: .004 }],
  'height sags 60 m': [plain, { sag: -60 }],
  'gondola, no signal': [s => { const d = new Day(s); for (let i = 0; i < 5; i++) { const x = d.x, y = d.y; d.stay(60).lost(q => q.go(2800, 700, 5, S)).stay(40); d.run(0, [[900, .28], [1200, .2], [1100, .16]], { to: [x, y] }); } return d; }],
  'signal lost on runs': [s => { const d = new Day(s); for (let i = 0; i < 7; i++) { const x = d.x, y = d.y; d.lift(1300, 320, S); const a = d.t + d.rnd(20, 60), b = a + d.rnd(60, 120); d.run(0, [[500, .24], [1000, .2]], { to: [x, y] }); if (i % 2) for (const p of d.P) if (p.t > a && p.t < b) p.off = 1; } return d; }],
  'lunch, base and mid run': [s => { const d = laps(new Day(s), 2); d.lunch(3000); lap(d); const x = d.x, y = d.y; d.lift(1200, 300, S); const r = d.runs.length; d.run(0, [[700, .2]], { to: [x + 200, y + 600] }); d.lunch(2700); d.run(0, [[700, .2]], { to: [x, y] }); const q = d.runs.splice(r + 1, 1)[0], p = d.runs[r]; p.dist += q.dist; p.time += q.time; p.drop += q.drop; p.top = Math.max(p.top, q.top); return laps(d, 3); }],
  'lunch, GPS height': [s => cases['lunch, base and mid run'][0](s), { ele: 'gps', drift: 4 }],
  'rests in every run': [s => { const d = new Day(s); for (let i = 0; i < 6; i++) lap(d, 1200, 300, { run: { rest: [[.2, d.rnd(40, 120)], [.5, d.rnd(60, 360)], [.8, d.rnd(40, 200)]] } }); return d; }],
  'beginner, 1 Hz': [s => { const d = new Day(s); for (let i = 0; i < 6; i++) lap(d, 600, 110, { v: 1.7, run: { vmax: d.rnd(3.5, 5), amp: 1, wave: 45, rest: [[.3, 50], [.6, 90]] } }); return d; }, { every: 1 }],
  'forest course 4 km': [s => forest(laps(new Day(s), 3))],
  'forest course, rests': [s => { const d = laps(new Day(s), 2); forest(d, { rest: [[.35, 80], [.6, 150], [.85, 70]] }); d.lost(q => { q.stay(900); q.x = q.y = 0; }); return laps(d, 1); }],
  'forest, GPS height': [s => forest(laps(new Day(s), 3)), { ele: 'gps', drift: 4 }],
  'small hill 30-60 m': [s => { const d = new Day(s); for (let i = 0; i < 16; i++) lap(d, 330, d.rnd(30, 60), { v: 2, run: { vmax: d.rnd(6, 10) } }); return d; }],
  'magic carpet 12-18 m': [s => { const d = new Day(s); for (let i = 0; i < 12; i++) lap(d, 130, d.rnd(12, 18), { v: .8, run: { vmax: d.rnd(3.5, 5), amp: .5, wave: 30 } }); return d; }],
  'bumps of 10-25 m': [s => { const d = laps(new Day(s), 2); for (let i = 0; i < 4; i++) bumps(d); return d; }],
  'gondola down': [s => { const d = laps(new Day(s), 4); return d.stay(60).go(2600, 560, 5, S).stay(60).run(0, [[1200, .25]], { to: [d.x, d.y - 1000] }).go(900, 300, 2.4, S).stay(500).go(2600, -560, 5, N).stay(120); }],
  'chairlift down': [s => { const d = laps(new Day(s), 4); return d.stay(60).go(1850, 330, 2.5, S).stay(1100).go(1850, -330, 2.4, N).stay(400); }],
  'gondola over a valley': [s => { const d = laps(new Day(s), 3); d.stay(90); for (const [l, r] of [[1500, 260], [900, -160], [1400, 220], [600, -60], [900, 180]]) d.go(l, r, 6, S); return laps(d.stay(60), 2); }],
  'hike up, ski down': [s => { const d = laps(new Day(s), 3); for (let i = 0; i < 2; i++) { const x = d.x, y = d.y; d.stay(60).go(450, 110, .8, S, .3).stay(200).run(0, [[500, .22]], { to: [x, y] }); } return d; }],
  'drive home, no stop': [s => laps(new Day(s), 4).drive(9000)],
  'drive home, flat end': [s => laps(new Day(s), 4).stay(20).drive(5000).drive(6000, -.01, .015, 35, 70, .15)],
  'drive home, GPS height': [s => laps(new Day(s), 4).drive(9000), { ele: 'gps', drift: 4 }],
  'shuttle between areas': [s => laps(laps(new Day(s), 3).stay(100).drive(4500, -.05, .08, 25, 50, .1).stay(150), 3)],
  'drive up in the morning': [s => laps(new Day(s, undefined, undefined, undefined, 400).drive(9000, -.09, .04, 30, 60, .1).stay(400), 4)],
  'walk to the car park': [s => laps(new Day(s), 4).go(450, -32, 1.25, 1, .2).stay(600)],
  'fast ropeway, slow way down': [s => { const d = laps(new Day(s), 2).stay(60).go(1600, 700, 9, S).stay(60), x = d.x, y = d.y; return d.run(0, [[500, .24]], { to: [x + 300, y - 400] }).lift(500, 120, Math.atan2(400, -300)).stay(1500).go(1600, -700, 6.8, N).stay(120); }],
  'steep drive after a break': [s => laps(new Day(s), 4).go(400, -40, 1.2, 1, .2).stay(1100).drive(3500, .09, .15, 25, 55)],
  'fix wanders off once': [s => laps(new Day(s).stay(300).go(230, -42, 17, 1).stay(12).go(230, 42, 9, 1 + Math.PI).stay(1500), 4)],
  'left on overnight': [s => { const d = laps(new Day(s, '2026-01-10T03:00:00Z'), 4).go(300, -10, 1.2, 1); return d.lunch(3600 * 17); }, { sag: 90 }]
};

export function measure(E, name, seeds = 6) {
  const [make, rec] = cases[name], o = { n: 0, vert: 0, dist: 0, top: 0, time: 0, bad: 0, lost: 0 };
  for (let s = 1; s <= seeds; s++) {
    const d = make(s), T = d.truth(), L = E.sessionsFrom({ name: 'yukiyama_20260110_090000', pts: record(d, rec) }); if (!L.length) { o.lost++; continue; }
    const g = { n: 0, vert: 0, dist: 0, top: 0, time: 0 }; for (const q of L) { g.n += q.runs.length; g.vert += q.vert; g.dist += q.dist; g.time += q.move; g.top = Math.max(g.top, q.top); }
    if (g.n !== T.n) o.bad++; o.n += (g.n - T.n) / seeds; for (const f of ['vert', 'dist', 'top', 'time']) { const e = (g[f] / T[f] - 1) * 100; o[f] += Math.abs(e) / seeds; (o.sign || (o.sign = {}))[f] = ((o.sign[f] || 0) + e / seeds); }
  }
  return o;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await import('../resorts.js'); await import(process.argv[2] ? pathToFileURL(process.argv[2]).href : '../engine.js'); const E = globalThis.Engine, p = x => (x >= 0 ? '+' : '') + x.toFixed(1);
  console.log('case'.padEnd(26), 'runs off  days wrong   vert %  dist %   top %  time %   (mean signed error over 6 seeds)');
  for (const k of Object.keys(cases)) { if (process.argv[3] && !k.includes(process.argv[3])) continue; const r = measure(E, k), s = r.sign || {}; console.log(k.padEnd(26), r.lost ? 'NO DAY ' + r.lost + '/6' : p(r.n).padStart(6), String(r.bad).padStart(9) + '/6 ', ...['vert', 'dist', 'top', 'time'].map(f => p(s[f] || 0).padStart(8))); }
}
