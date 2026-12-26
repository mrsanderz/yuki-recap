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
    const pts = [], re = /<(?:\w+:)?trkpt\b([^>]*[^>\/])>/g, la = /\blat\s*=\s*["']([^"']+)/, lo = /\blon\s*=\s*["']([^"']+)/, tm = /time>\s*([^<\s]+)/, el = /ele>\s*([^<\s]+)/; let m;
    while ((m = re.exec(text))) {
      const end = text.indexOf('trkpt', re.lastIndex), q = text.slice(re.lastIndex, end < 0 ? text.length : end), a = la.exec(m[1]), b = lo.exec(m[1]), t = tm.exec(q), e = el.exec(q);
      if (!a || !b || !t) continue;
      // GPX times are UTC even when the zone is missing; Date.parse alone would read those in the phone's own zone
      const p = { la: +a[1], lo: +b[1], t: Date.parse(/(Z|[+-]\d\d:?\d\d)$/i.test(t[1]) ? t[1] : t[1] + 'Z') / 1000, e: e ? +e[1] : NaN };
      if (isFinite(p.la) && isFinite(p.lo) && isFinite(p.t)) pts.push(p);
    }
    if (pts.length < 20) throw new Error(!pts.length && /<(?:\w+:)?(trkpt|rtept|wpt)\b/.test(text) ? 'notime' : 'empty');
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
      bad = 0; out.push(p);
    }
    return out;
  }

  let table;
  function resorts() {
    if (!table) table = (root.RESORTS || '').split('\n').filter(Boolean).map(l => { const a = l.split('|'); return { n: a[0], x0: +a[1], y0: +a[2], x1: +a[3], y1: +a[4] }; });
    return table;
  }
  // P: lon, lat pairs
  function findResort(P) {
    const pad = 0.003, N = P.length; let la = 0, lo = 0;
    for (const p of P) { lo += p[0] / N; la += p[1] / N; }
    const hit = {};
    for (const r of resorts()) {
      if (Math.abs(r.x0 - lo) > 0.4 || Math.abs(r.y0 - la) > 0.4) continue;
      let k = 0;
      for (const p of P) if (p[0] > r.x0 - pad && p[0] < r.x1 + pad && p[1] > r.y0 - pad && p[1] < r.y1 + pad) k++;
      if (!k) continue;
      const area = (r.x1 - r.x0) * (r.y1 - r.y0), h = hit[r.n] || (hit[r.n] = { n: r.n, k: 0, area });
      h.k += k; h.area = Math.max(h.area, area);
    }
    // most points inside; near-ties go to the smaller area, since boxes of neighbours overlap
    const L = Object.values(hit).sort((a, b) => b.k - a.k);
    if (!L.length || L[0].k < N * 0.25) return '';
    return L.filter(h => h.k >= L[0].k * 0.93).sort((a, b) => a.area - b.area)[0].n;
  }

  // ---- one ski day. raw holds 4 ints per fix: lat x 1e6, lon x 1e6, unix seconds, height x 10 (NONE when missing).
  // Bump VERSION whenever the numbers change, so stored days are worked out again.
  const VERSION = 2, NONE = -2147483648;
  const med3 = (a, b, c) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), c));

  function analyze(raw, trackName) {
    const N = raw.length >> 2, mid = 4 * (N >> 1), la0 = raw[mid] / 1e6, lo0 = raw[mid + 1] / 1e6, ky = R * rad, kx = ky * Math.cos(la0 * rad), t0 = raw[2], f64 = () => new Float64Array(n);
    let n = N; const X = f64(), Y = f64(), T = f64(), Z = f64(); n = 0;
    // One fix per 2 s: 1 Hz recordings are averaged in pairs, which halves the jitter and still follows the turns.
    let tall = 0;
    for (let i = 0; i < N; n++) {
      const s = raw[4 * i + 2]; let m = 0, me = 0, x = 0, y = 0, t = 0, e = 0;
      for (; i < N && raw[4 * i + 2] < s + 2; i++) { const q = 4 * i; y += raw[q]; x += raw[q + 1]; t += raw[q + 2] - t0; m++; if (raw[q + 3] !== NONE) { e += raw[q + 3]; me++; } }
      X[n] = (x / m / 1e6 - lo0) * kx; Y[n] = (y / m / 1e6 - la0) * ky; T[n] = t / m; Z[n] = me ? e / me / 10 : NaN; if (me) tall++;
    }
    const far = (i, j) => { const x = X[j] - X[i], y = Y[j] - Y[i]; return Math.sqrt(x * x + y * y); }, pace = (i, j) => far(i, j) / (T[j] - T[i]);

    // Up to three fixes that leap out and straight back, faster than the skier before and after, are GPS errors.
    let k = 1;
    for (let i = 1; i < n; i++) {
      const p = k - 1, u = far(p, i); let to = 0;
      if (u > 25 && u / (T[i] - T[p]) > 2) for (let j = i + 1; j <= i + 3 && j < n && !to; j++) {
        const v = far(j - 1, j), calm = Math.max(p ? pace(p - 1, p) : 0, j + 1 < n ? pace(j, j + 1) : 0); let off = Infinity;
        for (let q = i; q < j; q++) { const f = (T[q] - T[p]) / (T[j] - T[p]), x = X[p] + f * (X[j] - X[p]) - X[q], y = Y[p] + f * (Y[j] - Y[p]) - Y[q]; off = Math.min(off, Math.sqrt(x * x + y * y)); }
        if (off > 25 && off > .4 * (u + v) && Math.min(u / (T[i] - T[p]), v / (T[j] - T[j - 1])) > 1.3 * calm + 2) to = j;
      }
      if (to) i = to;
      if (i >= n) break;
      X[k] = X[i]; Y[k] = Y[i]; T[k] = T[i]; Z[k++] = Z[i];
    }
    n = k;

    // height: drop single spikes, then average over about 12 s
    const ele = f64(); let hasEle = tall > N / 5 && tall > n * .8, lo = Infinity, hi = -Infinity, rough = 0;
    if (hasEle) {
      let last = NaN; for (let i = 0; i < n && isNaN(last); i++) last = Z[i];
      for (let i = 0; i < n; i++) if (isNaN(Z[i])) Z[i] = last; else last = Z[i];
      const sum = new Float64Array(n + 1), q = []; for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + (i && i < n - 1 ? med3(Z[i - 1], Z[i], Z[i + 1]) : Z[i]);
      for (let i = 0, a = 0, b = 0; i < n; i++) { while (T[a] < T[i] - 6) a++; while (b < n - 1 && T[b + 1] <= T[i] + 6) b++; ele[i] = (sum[b + 1] - sum[a]) / (b + 1 - a); lo = Math.min(lo, ele[i]); hi = Math.max(hi, ele[i]); }
      for (let i = 1, s = Math.ceil(n / 400); i < n - 1; i += s) q.push(Math.abs(Z[i] - (Z[i - 1] + Z[i + 1]) / 2));
      rough = q.sort((a, b) => a - b)[q.length >> 1] || 0; hasEle = hi - lo > 8;
    }

    // V: speed over 8 to 16 s, so a single jumpy fix cannot set the record. W: net speed over 16 s or more, near zero when standing still.
    // MD, MT: distance and time so far, counted only while really moving.
    const D = f64(), V = f64(), W = f64(), MD = f64(), MT = f64();
    for (let i = 1; i < n; i++) D[i] = D[i - 1] + far(i - 1, i);
    for (let i = 0, a = 0, b = 0, c = 0, d = 0; i < n; i++) {
      while (a < i && T[a + 1] <= T[i] - 4) a++; while (b < n - 1 && T[b] < T[i] + 4) b++;
      const w = T[b] - T[a], l = i ? T[i] - T[i - 1] : 99, r = i < n - 1 ? T[i + 1] - T[i] : 99, one = (d, a, b) => d > 6 && d <= 30 ? pace(a, b) : 0;
      V[i] = w > 6 && w <= 16 ? Math.min(D[b] - D[a], 1.15 * far(a, b)) / w : Math.max(one(l, i - 1, i), one(r, i, i + 1)); // sparse fixes: the faster of the two steps
      while (c < i && T[c + 1] <= T[i] - 8) c++; while (d < n - 1 && T[d] < T[i] + 8) d++;
      W[i] = d > c ? pace(c, d) : 0;
    }
    for (let i = 1; i < n; i++) {
      const dt = T[i] - T[i - 1], ds = D[i] - D[i - 1], lost = dt > 30, on = lost ? ds > 40 : ds > .7 * dt && Math.max(W[i - 1], W[i]) > .7;
      const ok = on && ds < 45 * dt; MD[i] = MD[i - 1] + (ok ? ds : 0); MT[i] = MT[i - 1] + (ok ? (lost ? Math.min(dt, ds / 6) : dt) : 0);
    }

    const kind = new Uint8Array(n), rest = new Uint8Array(n), runs = []; let lifts = 0, first = 0;
    if (hasEle) {
      // Turning points of the height; the bar rises when the height itself is noisy.
      const bar = Math.max(10, 5 * rough), piv = [0]; let dir = 0, ext = 0, a0 = 0, b0 = 0;
      for (let i = 1; i < n; i++) {
        if (dir === 0) {
          if (ele[i] < ele[a0]) a0 = i; if (ele[i] > ele[b0]) b0 = i;
          if (ele[i] - ele[a0] > bar) { dir = 1; piv.push(a0); ext = i; } else if (ele[b0] - ele[i] > bar) { dir = -1; piv.push(b0); ext = i; }
        } else if ((ele[i] - ele[ext]) * dir > 0) ext = i;
        else if ((ele[ext] - ele[i]) * dir > bar) { piv.push(ext); dir = -dir; ext = i; }
      }
      piv.push(ext); if (ext < n - 1) piv.push(n - 1);

      // An engine: snow and air cost a skier height, at least 2 % of the distance and more when fast.
      // Keeping 25 km/h or more for 100 s on less than that is a car or a bus.
      const car = new Uint8Array(n), E = i => ele[i] + V[i] * V[i] / 19.62;
      for (let i = 0, j = 0, z = 0; i < n; i++) {
        while (j < n - 1 && T[j] < T[i] + 100) j++;
        const dt = T[j] - T[i], L = D[j] - D[i], v = L / dt;
        if (dt >= 100 && dt < 160 && v > 7 && E(i) - E(j) < L * (.02 + .00018 * v * v)) { car.fill(1, Math.max(i, z), j + 1); z = j + 1; }
      }
      // A cable: 900 m or more in four minutes, straight ahead at constant speed. Nobody skis like that, so a gondola down is no run.
      const cable = new Uint8Array(n);
      for (let i = 0, j = 0, z = 0; i < n; i++) {
        while (j < n - 1 && T[j] < T[i] + 240) j++;
        if (T[j] < T[i] + 240) break;
        if (far(i, j) < 900) continue;
        const off = q => { const f = (T[q] - T[i]) / (T[j] - T[i]), x = X[i] + f * (X[j] - X[i]) - X[q], y = Y[i] + f * (Y[j] - Y[i]) - Y[q]; return x * x + y * y > 324 || T[q] - T[q - 1] > 30; };
        let q = i + 1; if (off((i + j) >> 1)) continue; while (q < j && !off(q)) q++;
        if (q === j) { cable.fill(1, Math.max(i, z), j + 1); z = j + 1; }
      }

      // Lifts split the day into runs. A climb under 30 m is a bump inside a run, unless the skier comes back
      // to its foot or had been at its top before: then it is a short lift or a magic carpet.
      const back = (i, a, b) => { for (; a <= b; a++) if (far(i, a) < 40) return true; return false; };
      const up = k => { const a = piv[k - 1], b = piv[k], g = ele[b] - ele[a]; return g >= 30 || g >= 8 && far(a, b) > 50 && (k > 1 && back(b, piv[k - 2], a) || k < piv.length - 1 && back(a, b, piv[k + 1])); };
      const legs = []; for (let k = 1; k < piv.length; k++) { const a = piv[k - 1], b = piv[k]; if (b > a && up(k)) { let c = 0; for (let i = a; i <= b; i++) c += car[i]; legs.push({ a, b, gain: ele[b] - ele[a], road: c > (b - a) / 2 }); } }

      // The drive goes on until the next lift, however often it stops. It began where the skier last stood or walked, or else where the slopes end.
      const steep = i => { let a = i, b = i; while (a && D[i] - D[a] < 100) a--; while (b < n - 1 && D[b] - D[i] < 100) b++; return Math.abs(ele[b] - ele[a]) > .13 * (D[b] - D[a]); };
      const foot = new Uint8Array(n); for (const l of legs) if (!l.road) foot[l.a] = 1;
      for (let i = 0; i < n; i++) if (car[i]) {
        let s = i, q = i; while (s && !foot[s] && W[s - 1] > .7 && !steep(s - 1)) { s--; if (V[s] < V[q]) q = s; } car.fill(1, V[q] < 2.2 ? q : s, i);
        while (i < n - 1 && (car[i + 1] || !foot[i + 1] && !steep(i + 1))) car[++i] = 1;
      }

      const sum = (M, a, b) => { let s = 0; for (; a < b; a++) if (!rest[a + 1]) s += M[a + 1] - M[a]; return s; };
      const fell = (a, b) => { let s = 0; for (let k = 1; k < piv.length && piv[k - 1] < b; k++) s += Math.max(0, -sum(ele, Math.max(a, piv[k - 1]), Math.min(b, piv[k]))); return s; };
      const ski = (a, b, gain) => {
        // Back within 30 m of the same spot two minutes later is a rest or lunch, however much the fix roams meanwhile.
        for (let p = a; p < b; p++) if (W[p] < 1.2) for (let q = b; T[q] > T[p] + 120; q--) if (far(p, q) < 30) { while (far(p, q - 1) < far(p, q)) q--; rest.fill(1, p + 1, q + 1); p = q; break; }
        // After the last fix faster than a walk, a long rest or a long way on foot is no longer part of the run.
        let q = b; while (q > a && (rest[q] || V[q] < 2.2) && (T[q] - T[q - 1] < 30 || D[q] - D[q - 1] < 40)) q--;
        if (sum(MD, q, b) > 100) b = q; for (let j = q + 1; j <= b; j++) if (rest[j]) b = j - 1;
        const top = ele[a]; let bot = top; for (let i = a; i <= b; i++) bot = Math.min(bot, ele[i]);
        const drop = fell(a, b); if (drop < 25 && !(drop >= 10 && drop > .6 * gain)) return; // a slide across to the next lift
        let i = a, e = b; while (i < b && ele[i + 1] > top - 3) i++; while (e > i && ele[e - 1] < bot + 3) e--;
        while (i > a && V[i] > 2.2) i--; while (e < b && V[e] > 2.2) e++;
        let vt = 0, vi = i, h = top; const dist = sum(MD, i, e);
        for (let j = i; j <= e; j++) {
          if (rest[j]) { h = ele[j]; continue; }
          h = W[j] < .7 ? ele[j] : Math.max(h, ele[j]); // no one is faster than the height lost since standing still allows
          if (V[j] > vt && V[j] < 39 && V[j] * V[j] < 19.62 * (h - ele[j] + 5)) { vt = V[j]; vi = j; }
        }
        if (dist < 60 || drop < .03 * dist || drop > .7 * dist || vt < 2.2) return;
        kind.fill(2, i + 1, e + 1); runs.push({ a: i, b: e, dist, drop, top: vt * 3.6, vi, move: sum(MT, i, e), t: T[i] });
      };
      let a = piv[0], gain = 0, on = -1;
      for (const l of [...legs, { a: n - 1, b: n - 1 }]) {
        for (let i = a; i < l.a;) { while (i < l.a && (car[i] || cable[i])) i++; const s = i; while (i < l.a && !car[i] && !cable[i]) i++; if (i > s) ski(s, i, gain); }
        if (runs.length && !first) first = on < 0 ? runs[0].a : on; // drawings start with the ride up to the first run
        if (l.b > l.a) { kind.fill(1, l.a + 1, l.b + 1); if (!l.road && l.gain > .15 * (T[l.b] - T[l.a])) lifts++; }
        a = l.b; gain = l.gain; on = l.road ? -1 : l.a; while (on >= 0 && on < l.b && ele[on + 1] < ele[l.a] + 3) on++;
      }
      if (!runs.length && hi - lo < 20) hasEle = false; // flat ground: only distance can be trusted
    }

    const f = (x, d) => +x.toFixed(d), local = t0 + tzOffset(la0, lo0) * 3600, day = Math.floor((local - 14400) / 86400) * 86400, mins = t => f((local - day + t) / 60, 1); // a ski day turns over at 04:00
    let dist = 0, move = 0, vert = 0, top = 0, tr = null;
    for (const r of runs) { dist += r.dist; move += r.move; vert += r.drop; if (r.top > top) { top = r.top; tr = r; } }
    if (!hasEle) { // no height: distance only, unless the phone just lay around all day
      let r = 0; for (let i = 0; i < n; i++) { r += Math.sqrt(X[i] * X[i] + Y[i] * Y[i]) / n; if (V[i] < 39) top = Math.max(top, V[i] * 3.6); }
      if (r > 80) { dist = MD[n - 1]; move = MT[n - 1]; }
    }

    const A = runs.length ? first : 0, B = runs.length ? runs[runs.length - 1].b : n - 1, thin = (a, b, max) => { const o = [], s = Math.max(1, Math.ceil((b - a) / max)); for (let i = a; i < b; i += s) o.push(i); o.push(b); return o; };
    const lon = i => lo0 + X[i] / kx, lat = i => la0 + Y[i] / ky;
    let la = 0, lg = 0, maxE = -Infinity; for (let i = A; i <= B; i++) { la += lat(i) / (B - A + 1); lg += lon(i) / (B - A + 1); maxE = Math.max(maxE, ele[i]); }
    // The track for drawing: the fewest fixes that stay within tol metres of the path and of the height curve (Douglas-Peucker).
    const sketch = (a, b, tol) => {
      const o = [], todo = [a, b];
      while (todo.length) {
        const q = todo.pop(), p = todo.pop(), x = X[q] - X[p], y = Y[q] - Y[p], z = ele[q] - ele[p], t = T[q] - T[p] || 1, L = x * x + y * y || 1; let worst = tol * tol, at = 0;
        for (let i = p + 1; i < q; i++) {
          if (rest[i]) continue; const u = Math.min(1, Math.max(0, ((X[i] - X[p]) * x + (Y[i] - Y[p]) * y) / L)), ex = X[p] + u * x - X[i], ey = Y[p] + u * y - Y[i], ez = ele[p] + z * (T[i] - T[p]) / t - ele[i], e = ex * ex + ey * ey + ez * ez;
          if (e > worst) { worst = e; at = i; }
        }
        if (!at && q - p > 1 && t > 150 && MT[q] - MT[p] > t / 2) at = (p + q) >> 1; // cards squeeze breaks over 3 min, and a long ride is no break
        if (at) todo.push(at, q, p, at); else o.push(p);
      }
      return o;
    };
    let pick, tol = 3; const cuts = [A, ...runs.flatMap(r => [r.a, r.b])]; if (!runs.length) cuts.push(B);
    do { pick = cuts.slice(1).flatMap((b, i) => b > cuts[i] ? sketch(cuts[i], b, kind[b] === 1 || kind[b] === 0 && runs.length ? 4 * tol : tol) : []); tol *= 1.5; } while (pick.length > 900);
    pick.push(B);
    const track = pick.map(i => [f(lon(i), 5), f(lat(i), 5), hasEle ? f(ele[i], 0) : null, mins(T[i]), kind[i]]);
    const cleanName = /[^\d\s:\-\/.,TZ_年月日+]/i.test(trackName) && trackName.length < 40 && !/^(track|activity|log|gpx|yukiyama|new|untitled|滑走履歴|滑走ログ)/i.test(trackName) ? trackName : '';
    return {
      date: new Date(day * 1000).toISOString().slice(0, 10), t0, t1: raw[4 * N - 2], la: f(la, 4), lo: f(lg, 4),
      resort: findResort(thin(A, B, 200).map(i => [lon(i), lat(i)])) || cleanName, hasEle, dist: f(dist, 0), move: f(move, 0), vert: f(vert, 0), top: f(top, 1), lifts, maxE: hasEle ? f(maxE, 0) : null,
      runs: runs.map(r => ({ d: f(r.dist, 0), v: f(r.drop, 0), s: f(r.top, 1), m: mins(r.t), z: f(r.move, 0) })),
      track, fast: tr ? { d: f(tr.dist, 0), v: f(tr.drop, 0), p: thin(tr.a, tr.b, 260).concat(tr.vi).sort((x, y) => x - y).filter((x, i, q) => x !== q[i - 1]).map(i => [f(lon(i), 5), f(lat(i), 5), f(i === tr.vi ? top : Math.min(V[i] * 3.6, top - .1), 1)]) } : null
    };
  }

  // One file may hold several days; a ski day turns over at 04:00 local time.
  function sessionsFrom(gpx) {
    const pts = clean(gpx.pts), out = []; if (pts.length < 20) return out;
    const mid = pts[pts.length >> 1], tz = tzOffset(mid.la, mid.lo) * 3600 - 14400, day = p => Math.floor((p.t + tz) / 86400);
    for (let i = 0; i < pts.length;) {
      const s = i, d = day(pts[i]), p = pts[i]; while (i < pts.length && day(pts[i]) === d) i++;
      if (i - s < 20) continue;
      let raw = new Int32Array(4 * (i - s)), k = 0;
      for (let j = s; j < i; j++) { const q = pts[j], t = Math.round(q.t); if (k && raw[k - 2] === t) continue; raw[k++] = Math.round(q.la * 1e6); raw[k++] = Math.round(q.lo * 1e6); raw[k++] = t; raw[k++] = isFinite(q.e) ? Math.round(q.e * 10) : NONE; }
      raw = raw.slice(0, k); const x = analyze(raw, gpx.name || '');
      // the id is how a second import is recognised, so its formula must never change
      if (x.dist > 300) out.push({ id: Math.round(p.t) + '_' + +p.la.toFixed(3) + '_' + +p.lo.toFixed(3), ver: VERSION, ...x, raw });
    }
    return out;
  }

  // Days are stored with their fixes, so a better engine can work them out again. Days saved before that existed stay as they are.
  function reanalyze(s) {
    if (!s.raw) return s;
    const raw = ArrayBuffer.isView(s.raw) ? s.raw : new Int32Array(s.raw); if (raw.length < 80) return s;
    const x = analyze(raw, ''); return { ...s, ...x, ver: VERSION, raw, resort: s.named ? s.resort : x.resort || s.resort };
  }

  // Backup file: JSON, the fixes as base64 of varint steps from fix to fix (about 6 bytes each instead of 16).
  const FORMAT = 'yuki-recap-backup';
  function pack(raw) {
    const o = [], p = [0, 0, 0, 0]; let s = '';
    for (let i = 0; i < raw.length; i++) { let d = raw[i] - p[i & 3]; p[i & 3] = raw[i]; d = d < 0 ? -2 * d - 1 : 2 * d; while (d > 127) { o.push(d % 128 + 128); d = Math.floor(d / 128); } o.push(d); }
    for (let i = 0; i < o.length; i += 4096) s += String.fromCharCode.apply(null, o.slice(i, i + 4096)); return btoa(s);
  }
  function unpack(b64) {
    const s = atob(b64), o = [], p = [0, 0, 0, 0];
    for (let i = 0; i < s.length;) { let d = 0, m = 1, c; do { c = s.charCodeAt(i++); d += (c & 127) * m; m *= 128; } while (c > 127); o.push(p[o.length & 3] += d % 2 ? -(d + 1) / 2 : d / 2); }
    return Int32Array.from(o);
  }
  const exportBackup = days => JSON.stringify({ format: FORMAT, v: 1, days: days.map(d => d.raw ? { ...d, raw: pack(ArrayBuffer.isView(d.raw) ? d.raw : new Int32Array(d.raw)) } : d) });
  function importBackup(text) {
    const num = (o, ...k) => k.every(k => typeof o[k] === 'number' && isFinite(o[k])), row = q => Array.isArray(q) && q.every(v => v === null || typeof v === 'number');
    const ok = s => typeof s.id === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.date) && typeof s.resort === 'string' && num(s, 't0', 't1', 'la', 'lo', 'dist', 'move', 'vert', 'top') && (s.sea == null || num(s, 'sea'))
      && s.runs.every(r => num(r, 'd', 'v', 's', 'm', 'z')) && s.track.length > 1 && s.track.every(row) && (!s.fast || s.fast.p.length > 1 && s.fast.p.every(row));
    try {
      const o = JSON.parse(text); if (o.format !== FORMAT || o.v !== 1) throw 0;
      return o.days.map(d => { const s = { ...d }; if (d.raw) s.raw = unpack(d.raw); if (!ok(s) || s.raw && (s.raw.length < 80 || s.raw.length % 4)) throw 0; return s.ver >= VERSION ? s : reanalyze(s); });
    } catch { throw new Error('badbackup'); }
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

  // Inflate for browsers without deflate-raw streams (before Chrome 103 and Safari 16.4)
  function inflate(src, size) {
    const out = new Uint8Array(size), bad = () => { throw new Error('badzip'); }; let o = 0, p = 0, hold = 0, n = 0;
    const need = k => { while (n < k) { hold |= src[p++] << n; n += 8; } }, bits = k => { need(k); const v = hold & (1 << k) - 1; hold >>>= k; n -= k; return v; };
    // a table over the next 15 bits: symbol * 16 + code length
    const tree = L => {
      const t = new Uint16Array(32768), c = new Uint16Array(17), at = [0]; for (const l of L) c[l]++; c[0] = 0; for (let l = 1; l < 16; l++) at[l] = at[l - 1] + c[l - 1] << 1;
      L.forEach((l, s) => { if (!l) return; let q = at[l]++, r = 0; for (let i = 0; i < l; i++) { r = r << 1 | q & 1; q >>= 1; } for (; r < 32768; r += 1 << l) t[r] = s << 4 | l; }); return t;
    };
    const sym = t => { need(15); const v = t[hold & 32767], l = v & 15; if (!l || p > src.length + 3) bad(); hold >>>= l; n -= l; return v >> 4; };
    const LX = [], LB = [], DX = [], DB = []; for (let i = 0, b = 3; i < 28; i++) { LX[i] = i < 8 ? 0 : (i >> 2) - 1; LB[i] = b; b += 1 << LX[i]; } LX[28] = 0; LB[28] = 258; for (let i = 0, b = 1; i < 30; i++) { DX[i] = i < 4 ? 0 : (i >> 1) - 1; DB[i] = b; b += 1 << DX[i]; }
    for (let last = 0; !last;) {
      last = bits(1); const type = bits(2); let lit, dis;
      if (type === 0) { p -= n >> 3; hold = n = 0; const k = src[p] | src[p + 1] << 8; p += 4; if (p + k > src.length || o + k > size) bad(); out.set(src.subarray(p, p + k), o); p += k; o += k; continue; }
      if (type === 1) { lit = tree(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); dis = tree(new Array(30).fill(5)); }
      else if (type === 2) {
        const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = new Array(19).fill(0), L = []; for (let i = 0; i < nc; i++) cl[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3);
        const ct = tree(cl); while (L.length < nl + nd) { const s = sym(ct); if (s < 16) L.push(s); else for (let v = s === 16 ? L[L.length - 1] : 0, k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); k > 0; k--) L.push(v); }
        lit = tree(L.slice(0, nl)); dis = tree(L.slice(nl, nl + nd));
      } else bad();
      for (let s; (s = sym(lit)) !== 256;) {
        if (s < 256) { out[o++] = s; continue; } if (s > 285) bad();
        const k = LB[s - 257] + bits(LX[s - 257]), d = sym(dis); if (d > 29) bad(); const back = DB[d] + bits(DX[d]); if (back > o || o + k > size) bad(); for (const e = o + k; o < e; o++) out[o] = out[o - back];
      }
    }
    if (o !== size) bad(); return out;
  }
  const deflated = async (c, size) => { let d; try { d = new DecompressionStream('deflate-raw'); } catch { return inflate(c, size); } return new Uint8Array(await new Response(new Blob([c]).stream().pipeThrough(d)).arrayBuffer()); };

  // Minimal ZIP reader/writer (reader: stored + deflate; writer: stored, PNGs do not shrink anyway)
  async function unzip(buf) {
    const d = new DataView(buf), u = new Uint8Array(buf), out = []; let e = buf.byteLength - 22;
    while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('badzip');
    let p = d.getUint32(e + 16, true);
    for (let i = d.getUint16(e + 10, true); i > 0; i--) {
      if (d.getUint32(p, true) !== 0x02014b50) throw new Error('badzip');
      const m = d.getUint16(p + 10, true), cs = d.getUint32(p + 20, true), us = d.getUint32(p + 24, true), nl = d.getUint16(p + 28, true), xl = d.getUint16(p + 30, true), cl = d.getUint16(p + 32, true), h = d.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
      if (!/\.gpx$/i.test(name) || /^__MACOSX/.test(name)) continue;
      const s = h + 30 + d.getUint16(h + 26, true) + d.getUint16(h + 28, true), c = u.subarray(s, s + cs);
      const text = new TextDecoder().decode(m === 0 ? c : await deflated(c, us));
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
  root.Engine = { VERSION, parseGPX, sessionsFrom, reanalyze, exportBackup, importBackup, periods, aggregate, seasonOf, seaOf, ongoing, prefOf, ymd, unzip, inflate, zip, sample, tzOffset, hav };
})(globalThis);
