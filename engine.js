// GPX -> ski day -> yearly stats. No DOM needed, so it also runs under Node for the tests.
(function (root) {
  const R = 6371000, rad = Math.PI / 180;
  const hav = (a, b) => {
    const dla = (b.la - a.la) * rad, dlo = (b.lo - a.lo) * rad;
    const h = Math.sin(dla / 2) ** 2 + Math.cos(a.la * rad) * Math.cos(b.la * rad) * Math.sin(dlo / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  };

  // Local clock of the ski area, from its position: people often export after flying home.
  function tzOffset(la, lo) {
    if (la < -34 && lo > 166) return 12;
    if (lo >= 73 && lo < 135 && (la > 42.5 || lo < 122 || (la > 38.7 && lo < 126)) && la > 18) return 8;
    if (lo >= 122 && lo < 154 && la > 24 && la < 46) return 9;
    if (la > 36 && la < 71 && lo > -5 && lo < 20) return 1;
    return Math.round(lo / 15);
  }

  const unxml = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();

  function parseGPX(text) {
    if (!/<(?:\w+:)?gpx[\s>]/i.test(text)) throw new Error('notgpx');
    const nm = text.match(/<(?:\w+:)?trk>[\s\S]{0,400}?<(?:\w+:)?name>([\s\S]*?)<\//) || text.match(/<(?:\w+:)?name>([\s\S]*?)<\//);
    const pts = [], re = /<(?:\w+:)?trkpt\b([^>]*[^>\/])>([\s\S]*?)<\/(?:\w+:)?trkpt>/g;
    let m, any = /<(?:\w+:)?(trkpt|rtept|wpt)\b/.test(text);
    while ((m = re.exec(text))) {
      const la = m[1].match(/\blat\s*=\s*["']([^"']+)/), lo = m[1].match(/\blon\s*=\s*["']([^"']+)/);
      const tm = m[2].match(/<(?:\w+:)?time>\s*([^<\s]+)/), el = m[2].match(/<(?:\w+:)?ele>\s*([^<\s]+)/);
      if (!la || !lo || !tm) continue;
      const p = { la: +la[1], lo: +lo[1], t: Date.parse(tm[1]) / 1000, e: el ? +el[1] : NaN };
      if (isFinite(p.la) && isFinite(p.lo) && isFinite(p.t)) pts.push(p);
    }
    if (pts.length < 20) throw new Error(any && !pts.length ? 'notime' : 'empty');
    return { name: nm ? unxml(nm[1]) : '', pts };
  }

  function clean(raw) {
    const s = raw.slice().sort((a, b) => a.t - b.t), out = [];
    let bad = 0;
    for (const p of s) {
      const q = out[out.length - 1];
      if (q) {
        const dt = p.t - q.t;
        if (dt <= 0) continue;
        if (hav(q, p) / dt > 45 && bad < 5) { bad++; continue; } // GPS jump
      }
      bad = 0; out.push({ ...p });
    }
    return out;
  }

  let table;
  function resorts() {
    if (!table) table = (root.RESORTS || '').split('\n').filter(Boolean).map(l => { const a = l.split('|'); return { n: a[0], x0: +a[1], y0: +a[2], x1: +a[3], y1: +a[4] }; });
    return table;
  }
  function findResort(pts) {
    const step = Math.max(1, Math.floor(pts.length / 200)), P = pts.filter((_, i) => i % step === 0);
    const pad = 0.003; let la = 0, lo = 0;
    for (const p of P) { la += p.la / P.length; lo += p.lo / P.length; }
    const hit = {};
    for (const r of resorts()) {
      if (Math.abs(r.x0 - lo) > 0.4 || Math.abs(r.y0 - la) > 0.4) continue;
      let k = 0;
      for (const p of P) if (p.lo > r.x0 - pad && p.lo < r.x1 + pad && p.la > r.y0 - pad && p.la < r.y1 + pad) k++;
      if (!k) continue;
      const area = (r.x1 - r.x0) * (r.y1 - r.y0), h = hit[r.n] || (hit[r.n] = { n: r.n, k: 0, area });
      h.k += k; h.area = Math.max(h.area, area);
    }
    // most points inside; near-ties go to the smaller area, since boxes of neighbours overlap
    const L = Object.values(hit).sort((a, b) => b.k - a.k);
    if (!L.length || L[0].k < P.length * 0.25) return '';
    return L.filter(h => h.k >= L[0].k * 0.93).sort((a, b) => a.area - b.area)[0].n;
  }

  function analyzeDay(pts, trackName, tz) {
    const n = pts.length;
    const hasEle = pts.filter(p => isFinite(p.e)).length > n * 0.8 && (() => { let a = 1e9, b = -1e9; for (const p of pts) if (isFinite(p.e)) { a = Math.min(a, p.e); b = Math.max(b, p.e); } return b - a > 20; })();
    if (hasEle) { let last = pts.find(p => isFinite(p.e)).e; for (const p of pts) { if (isFinite(p.e)) last = p.e; else p.e = last; } }

    // smooth elevation over about 12 s
    const ele = new Float64Array(n), cum = new Float64Array(n + 1), D = new Float64Array(n);
    if (hasEle) {
      for (let i = 0; i < n; i++) cum[i + 1] = cum[i] + pts[i].e;
      for (let i = 0, a = 0, b = 0; i < n; i++) {
        while (pts[a].t < pts[i].t - 6) a++;
        while (b < n - 1 && pts[b + 1].t <= pts[i].t + 6) b++;
        ele[i] = (cum[b + 1] - cum[a]) / (b + 1 - a);
      }
    }
    for (let i = 1; i < n; i++) D[i] = D[i - 1] + hav(pts[i - 1], pts[i]);

    // speed over a window of at least 6 s, so a single jumpy fix cannot set the record
    const V = new Float64Array(n);
    for (let i = 0, a = 0, b = 0; i < n; i++) {
      while (a < i && pts[a + 1].t <= pts[i].t - 3) a++;
      while (b < n - 1 && pts[b].t < pts[i].t + 3) b++;
      const dt = pts[b].t - pts[a].t;
      V[i] = dt > 0 && dt <= 25 ? (D[b] - D[a]) / dt : NaN;
    }

    // net displacement over about 16 s: standing still stays near zero even when the fix jitters
    const W = new Float64Array(n);
    for (let i = 0, a = 0, b = 0; i < n; i++) {
      while (a < i && pts[a + 1].t <= pts[i].t - 8) a++;
      while (b < n - 1 && pts[b].t < pts[i].t + 8) b++;
      W[i] = b > a ? hav(pts[a], pts[b]) / (pts[b].t - pts[a].t) : 0;
    }

    // up/down legs: a new leg starts once elevation turns by 20 m
    const kind = new Uint8Array(n), runs = []; let lifts = 0;
    if (hasEle) {
      const piv = [0]; let dir = 0, ext = 0, lo = 0, hi = 0;
      for (let i = 1; i < n; i++) {
        if (dir === 0) {
          if (ele[i] < ele[lo]) lo = i; if (ele[i] > ele[hi]) hi = i;
          if (ele[i] - ele[lo] > 20) { dir = 1; piv.push(lo); ext = i; } else if (ele[hi] - ele[i] > 20) { dir = -1; piv.push(hi); ext = i; }
        } else if ((ele[i] - ele[ext]) * dir > 0) ext = i;
        else if ((ele[ext] - ele[i]) * dir > 20) { piv.push(ext); dir = -dir; ext = i; }
      }
      piv.push(ext);
      for (let k = 1; k < piv.length; k++) {
        let a = piv[k - 1], b = piv[k]; if (b <= a) continue;
        const dz = ele[b] - ele[a];
        if (dz >= 30) { lifts++; for (let i = a; i <= b; i++) kind[i] = 1; }
        if (dz > -30) continue;
        const top = ele[a], bot = ele[b];
        while (a < b && ele[a + 1] > top - 3) a++;
        while (b > a && ele[b - 1] < bot + 3) b--;
        // cut the leg at stops of 45 s or more and drop gentle pieces at either end (the drive home)
        const cut = [a]; for (let i = a, q = a; i <= b; i++) { if (W[i] > 0.7) { if (pts[i].t - pts[q].t >= 45) cut.push(q, i); q = i; } } cut.push(b);
        const road = j => { const p = cut[j], q = cut[j + 1]; return D[q] - D[p] < 30 || (ele[p] - ele[q]) / (D[q] - D[p]) < 0.05; };
        let g = 0, h = cut.length - 2; while (g < h && road(g)) g += 2; while (h > g && road(h)) h -= 2;
        const whole = cut[g] === a && cut[h + 1] === b; a = cut[g]; b = cut[h + 1];
        const dist = D[b] - D[a], drop = whole ? top - bot : ele[a] - ele[b];
        if (dist < 80 || drop < 25 || drop / dist < 0.05) continue; // a gentle road, not a slope
        let vt = 0, vi = a, move = 0;
        for (let i = a; i <= b; i++) {
          kind[i] = 2;
          if (V[i] < 39 && V[i] > vt) { vt = V[i]; vi = i; }
          if (i > a && W[i] > 0.7) move += Math.min(30, pts[i].t - pts[i - 1].t);
        }
        runs.push({ a, b, dist, drop, top: vt * 3.6, vi, move, t: pts[a].t });
      }
    }
    const local = t => t + tz * 3600, t0 = pts[0].t, d0 = new Date(local(t0) * 1000);
    let dist = 0, move = 0, vert = 0, top = 0, tr = null;
    for (const r of runs) { dist += r.dist; move += r.move; vert += r.drop; if (r.top > top) { top = r.top; tr = r; } }
    if (!hasEle) { dist = D[n - 1]; for (let i = 1; i < n; i++) { if (V[i] < 39 && V[i] * 3.6 > top) top = V[i] * 3.6; if (W[i] > 0.7) move += Math.min(30, pts[i].t - pts[i - 1].t); } }

    const thin = (a, b, max) => { const o = [], s = Math.max(1, Math.ceil((b - a) / max)); for (let i = a; i < b; i += s) o.push(i); o.push(b); return o; };
    const f = (x, d) => +x.toFixed(d), z0 = (d0.getUTCHours() * 60 + d0.getUTCMinutes());
    const A = runs.length ? runs[0].a : 0, B = runs.length ? runs[runs.length - 1].b : n - 1;
    const track = thin(A, B, 700).map(i => [f(pts[i].lo, 5), f(pts[i].la, 5), hasEle ? f(ele[i], 0) : null, f(z0 + (pts[i].t - t0) / 60, 1), kind[i]]);
    const onSnow = pts.slice(A, B + 1);
    let la = 0, lo = 0; for (const p of onSnow) { la += p.la / onSnow.length; lo += p.lo / onSnow.length; }
    let maxE = null; if (hasEle) { maxE = -1e9; for (let i = A; i <= B; i++) maxE = Math.max(maxE, ele[i]); }
    const cleanName = /[^\d\s:\-\/.,TZ_年月日+]/i.test(trackName) && trackName.length < 40 && !/^(track|activity|log|gpx|yukiyama|new|untitled|滑走履歴|滑走ログ)/i.test(trackName) ? trackName : '';
    const mins = t => f(z0 + (t - t0) / 60, 1);
    return {
      id: Math.round(t0) + '_' + f(pts[0].la, 3) + '_' + f(pts[0].lo, 3),
      date: d0.toISOString().slice(0, 10), t0, t1: pts[n - 1].t, la: f(la, 4), lo: f(lo, 4),
      resort: findResort(onSnow) || cleanName, hasEle, dist: f(dist, 0), move: f(move, 0), vert: f(vert, 0), top: f(top, 1), lifts, maxE: maxE == null ? null : f(maxE, 0),
      runs: runs.map(r => ({ d: f(r.dist, 0), v: f(r.drop, 0), s: f(r.top, 1), m: mins(r.t), z: f(r.move, 0) })),
      track, fast: tr ? { d: f(tr.dist, 0), v: f(tr.drop, 0), p: thin(tr.a, tr.b, 260).concat(tr.vi).sort((x, y) => x - y).filter((x, i, q) => x !== q[i - 1]).map(i => [f(pts[i].lo, 5), f(pts[i].la, 5), isFinite(V[i]) ? f(V[i] * 3.6, 1) : 0]) } : null
    };
  }

  // One file may hold several days; a ski day turns over at 04:00 local time.
  function sessionsFrom(gpx) {
    const pts = clean(gpx.pts); if (pts.length < 20) return [];
    const tz = tzOffset(pts[0].la, pts[0].lo), by = new Map();
    for (const p of pts) { const k = Math.floor((p.t + tz * 3600 - 14400) / 86400); (by.get(k) || by.set(k, []).get(k)).push(p); }
    return [...by.values()].filter(a => a.length >= 20).map(a => analyzeDay(a, gpx.name || '', tz)).filter(s => s.dist > 300);
  }

  // A season runs from 1 July to 30 June, so an October opening and a June spring day both land in it.
  // s.sea overrides that by hand (Gassan and other summer skiing).
  const seasonOf = d => +d.slice(0, 4) - (+d.slice(5, 7) >= 7 ? 0 : 1);
  const seaOf = s => s.sea == null ? seasonOf(s.date) : s.sea;
  const inPeriod = (s, k) => k === 'all' || (k[0] === 'y' ? s.date.slice(0, 4) === k.slice(1) : seaOf(s) === +k.slice(1));
  function periods(ss) {
    if (!ss.length) return []; const S = new Set(ss.map(seaOf)), Y = new Set(ss.map(x => x.date.slice(0, 4))), d = (a, b) => b - a;
    return [...[...S].sort(d).map(y => 's' + y), ...[...Y].sort(d).map(y => 'y' + y), 'all'];
  }
  const ymd = t => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  const ongoing = (k, today) => k[0] === 's' ? seasonOf(today) === +k.slice(1) : k[0] === 'y' ? today.slice(0, 4) === k.slice(1) && today.slice(5) < '12-31' : false;

  // Prefecture under a point; the nearest outline within about 8 km when simplified edges leave a gap.
  function prefOf(la, lo) {
    const x = lo * 100, y = la * 100; let near = null, nd = 8;
    if (x < 12200 || x > 14600 || y < 2400 || y > 4600) return null;
    for (const [n, , R] of root.JAPAN || []) for (const q of R) {
      let c = false; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { const x1 = q[i], y1 = q[i + 1], x2 = q[j], y2 = q[j + 1]; if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) c = !c; const d = Math.hypot(x1 - x, y1 - y); if (d < nd) { nd = d; near = n; } }
      if (c) return n;
    }
    return near;
  }

  function aggregate(all, key, now = {}) {
    const S = all.filter(s => inPeriod(s, key)).sort((a, b) => a.t0 - b.t0);
    if (!S.length) return null;
    const sum = f => S.reduce((a, s) => a + f(s), 0), dates = [...new Set(S.map(s => s.date))].sort();
    const dn = d => Date.parse(d + 'T00:00:00Z') / 864e5;
    let streak = 1, cur = 1; for (let i = 1; i < dates.length; i++) { cur = dn(dates[i]) - dn(dates[i - 1]) === 1 ? cur + 1 : 1; streak = Math.max(streak, cur); }
    const byDay = dates.map(d => { const L = S.filter(s => s.date === d); return { date: d, L, vert: L.reduce((a, s) => a + s.vert, 0), dist: L.reduce((a, s) => a + s.dist, 0), runs: L.reduce((a, s) => a + s.runs.length, 0) }; });
    const vert = sum(s => s.vert), main = vert > 0 ? 'vert' : 'dist';
    const res = {}; for (const s of S) { const r = res[s.resort] || (res[s.resort] = { name: s.resort, days: new Set(), vert: 0, dist: 0, best: s }); r.days.add(s.date); r.vert += s.vert; r.dist += s.dist; if (s[main] > r.best[main]) r.best = s; }
    const resortsL = Object.values(res).map(r => ({ ...r, days: r.days.size })).sort((a, b) => b.days - a.days || b[main] - a[main]);
    const bins = new Array(48).fill(0), runs = [];
    for (const s of S) for (const r of s.runs) { runs.push({ ...r, s }); bins[Math.floor(r.m / 30) % 48]++; }
    const topS = S.reduce((a, s) => s.top > a.top ? s : a), firsts = byDay.map(d => Math.min(...d.L.flatMap(s => s.runs.map(r => r.m)))).filter(isFinite).sort((a, b) => a - b);
    const o = {
      key, S, dates, days: dates.length, runs: runs.length, vert, dist: sum(s => s.dist), move: sum(s => s.move), lifts: sum(s => s.lifts), streak, byDay, resorts: resortsL, bins, topS, top: topS.top, main,
      best: byDay.reduce((a, d) => d[main] > a[main] ? d : a), longest: runs.length ? runs.reduce((a, r) => r.d > a.d ? r : a) : null,
      maxE: Math.max(...S.map(s => s.maxE == null ? -1 : s.maxE)), firstRun: firsts.length ? firsts[0] : null, medFirst: firsts.length ? firsts[firsts.length >> 1] : null
    };
    // place and past
    o.prefs = {}; o.abroad = 0; for (const s of resortsL.map(r => r.best)) { const p = prefOf(s.la, s.lo); if (p) (o.prefs[p] || (o.prefs[p] = [])).push(s.resort); else o.abroad++; }
    o.points = resortsL.map(r => [r.best.lo, r.best.la]);
    const today = now.today || ymd(new Date()); o.open = ongoing(key, today) && !now.closed; o.closed = ongoing(key, today) && !!now.closed;
    if (key !== 'all') { // while a period is still running, compare with the same dates one year earlier
      const lim = `${+today.slice(0, 4) - 1}${today.slice(4)}`, Q = all.filter(s => inPeriod(s, key[0] + (+key.slice(1) - 1)) && (!o.open || s.date <= lim));
      if (Q.length) o.prev = { same: o.open, days: new Set(Q.map(s => s.date)).size, vert: Q.reduce((a, s) => a + s.vert, 0), dist: Q.reduce((a, s) => a + s.dist, 0), runs: Q.reduce((a, s) => a + s.runs.length, 0), top: Math.max(...Q.map(s => s.top)) };
    }
    const by = {}; for (const s of S) (by[seaOf(s)] || (by[seaOf(s)] = new Set())).add(s.date); o.seasons = Object.entries(by).map(([y, d]) => [+y, d.size]).sort((a, b) => a[0] - b[0]);
    const we = dates.filter(d => [0, 6].includes(new Date(d + 'T00:00:00Z').getUTCDay())).length / o.days;
    const night = o.runs ? runs.filter(r => r.m >= 1020).length / o.runs : 0, vpd = vert / o.days;
    // each type scores 1 when its bar is just met; the clearest one wins
    const sc = {
      night: night / 0.2, early: o.medFirst == null ? 0 : (o.medFirst <= 525 ? 1 + (525 - o.medFirst) / 60 : 0),
      explore: resortsL.length >= 4 ? (resortsL.length / o.days) / 0.5 : 0, home: o.days >= 4 ? (resortsL[0].days / o.days) / 0.7 : 0,
      speed: o.top / 80, grind: vpd / 5000, weekend: o.days >= 4 ? we / 0.85 : 0
    };
    const w = Object.entries(sc).sort((a, b) => b[1] - a[1])[0];
    o.type = w[1] >= 1 ? w[0] : 'chill'; o.we = we; o.night = night; o.vpd = vpd;
    return o;
  }

  // Minimal ZIP reader/writer (reader: stored + deflate; writer: stored, PNGs do not shrink anyway)
  async function unzip(buf) {
    const d = new DataView(buf), u = new Uint8Array(buf), out = []; let e = buf.byteLength - 22;
    while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('badzip');
    let p = d.getUint32(e + 16, true);
    for (let i = d.getUint16(e + 10, true); i > 0; i--) {
      if (d.getUint32(p, true) !== 0x02014b50) throw new Error('badzip');
      const m = d.getUint16(p + 10, true), cs = d.getUint32(p + 20, true), nl = d.getUint16(p + 28, true), xl = d.getUint16(p + 30, true), cl = d.getUint16(p + 32, true), h = d.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
      if (!/\.gpx$/i.test(name) || /^__MACOSX/.test(name)) continue;
      const s = h + 30 + d.getUint16(h + 26, true) + d.getUint16(h + 28, true), c = u.subarray(s, s + cs);
      const text = m === 0 ? new TextDecoder().decode(c) : await new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      out.push({ name, text });
    }
    return out;
  }
  const CRC = new Uint32Array(256).map((_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xedb88320 ^ (i >>> 1) : i >>> 1; return i >>> 0; });
  function zip(files) {
    const parts = [], cen = []; let off = 0;
    for (const { name, data } of files) {
      const nb = new TextEncoder().encode(name); let c = ~0; for (const b of data) c = CRC[(c ^ b) & 255] ^ (c >>> 8); c = ~c >>> 0;
      const mk = central => { const o = central ? 46 : 30, a = new Uint8Array(o + nb.length), v = new DataView(a.buffer), q = central ? 2 : 0; v.setUint32(0, central ? 0x02014b50 : 0x04034b50, true); if (central) v.setUint16(4, 20, true); v.setUint16(4 + q, 20, true); v.setUint16(6 + q, 0x800, true); v.setUint16(12 + q, 0x21, true); v.setUint32(14 + q, c, true); v.setUint32(18 + q, data.length, true); v.setUint32(22 + q, data.length, true); v.setUint16(26 + q, nb.length, true); if (central) v.setUint32(42, off, true); a.set(nb, o); return a; };
      const l = mk(false); cen.push(mk(true)); parts.push(l, data); off += l.length + data.length;
    }
    const cs = cen.reduce((a, x) => a + x.length, 0), e = new Uint8Array(22), v = new DataView(e.buffer);
    v.setUint32(0, 0x06054b50, true); v.setUint16(8, cen.length, true); v.setUint16(10, cen.length, true); v.setUint32(12, cs, true); v.setUint32(16, off, true);
    return new Blob([...parts, ...cen, e], { type: 'application/zip' });
  }

  // Made-up season, run through the same analysis as a real upload.
  function sample() {
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const P = { 八方: [36.6995, 137.826, 780, 1050], 苗場: [36.789, 138.782, 900, 880], 野沢: [36.921, 138.446, 570, 1050], ニセコ: [42.862, 140.698, 310, 850], かぐら: [36.862, 138.74, 1000, 820], ルスツ: [42.748, 140.9, 380, 580] };
    const days = [['2025-01-11', '苗場', 9, 9], ['2025-01-12', '苗場', 8.9, 10], ['2025-02-08', '野沢', 8.8, 12], ['2025-02-09', '野沢', 9, 11], ['2025-02-22', '八方', 8.7, 12], ['2025-03-01', 'かぐら', 9.2, 9], ['2025-12-27', 'かぐら', 8.9, 9], ['2025-12-28', 'かぐら', 9, 10], ['2026-01-10', '苗場', 8.6, 11], ['2026-01-11', '苗場', 8.5, 14], ['2026-01-24', 'かぐら', 9, 10], ['2026-02-07', '八方', 8.4, 13], ['2026-02-08', '八方', 8.3, 17], ['2026-02-15', 'ニセコ', 8.7, 14], ['2026-02-16', 'ニセコ', 8.5, 18], ['2026-02-17', 'ニセコ', 9.2, 12], ['2026-02-18', 'ルスツ', 9, 15], ['2026-03-07', '野沢', 8.5, 13], ['2026-03-08', '野沢', 8.6, 11], ['2026-03-21', 'かぐら', 9.1, 9], ['2026-12-19', '八方', 8.8, 10], ['2026-12-20', '八方', 8.5, 12]];
    return days.flatMap(([d, r, h, nr]) => {
      const [la0, lo0, e0, H] = P[r], pts = [], k = Math.cos(la0 * rad); let t = Date.parse(d + 'T00:00:00Z') / 1000 - 32400 + h * 3600, x = 0, y = 0, z = 0;
      const put = () => pts.push({ la: la0 + y / 111320, lo: lo0 + x / 111320 / k, t, e: e0 + z + (rnd() - 0.5) * 2 });
      for (let q = 0; q < nr; q++) {
        const goal = Math.min(H, z + H * (0.3 + rnd() * 0.45)), sx = x, sy = y, rise = goal - z, len = rise * 3.4, ang = 3.6 + rnd() * 0.9, z1 = z;
        for (let s = 0; s < len; s += 16) { x = sx + Math.cos(ang) * s; y = sy + Math.sin(ang) * s; z = z1 + rise * s / len; put(); t += 4; }
        t += 60 + rnd() * 200 + (q === (nr >> 1) ? 2700 : 0); put();
        const drop = z - (q === nr - 1 ? 0 : Math.max(0, z * rnd() * 0.45 - 40)), L = drop * (4.2 + rnd() * 1.6), v0 = 6 + rnd() * 4.5, tx = q % 3 ? sx : (rnd() - 0.3) * 500, ty = q % 3 ? sy : (rnd() - 0.5) * 300, ox = x, oy = y, oz = z, am = 25 + rnd() * 50, w = 2 + Math.floor(rnd() * 4), bend = (rnd() - 0.5) * 420;
        for (let s = 0; s < L;) { const u = s / L, cx = ox + (tx - ox) * u, cy = oy + (ty - oy) * u, n = Math.sin(u * Math.PI) * (bend + am * Math.sin(u * w * 6.283)); x = cx + n * 0.75; y = cy - n * 0.65; z = oz - drop * (u * 0.85 + 0.15 * u * u); put(); s += v0 * 4 * (0.6 + 0.75 * Math.sin(u * Math.PI)); t += 4; }
        t += 90 + rnd() * 240; put();
      }
      return sessionsFrom({ name: '', pts });
    });
  }
  root.Engine = { parseGPX, sessionsFrom, periods, aggregate, seasonOf, seaOf, ongoing, prefOf, ymd, unzip, zip, sample, tzOffset, hav };
})(globalThis);
