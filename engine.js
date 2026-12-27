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
    if (lo >= 73 && lo < 135 && (la > 41.5 || lo < 122 || (la > 38.7 && lo < 126)) && la > 18) return 8;
    if (lo >= 122 && lo < 154 && la > 24 && la < 46) return 9;
    if (la > 36 && la < 71 && lo > -5 && lo < 20) return 1;
    if (la < -17 && lo > -76 && lo < -53) return lo < -70 && la > -39.5 ? -4 : -3; // Chile, Argentina
    return Math.round(lo / 15);
  }

  const unxml = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();

  function parseGPX(text) {
    if (!/<(?:\w+:)?gpx[\s>]/i.test(text)) throw new Error('notgpx');
    const nm = text.match(/<(?:\w+:)?trk>[\s\S]{0,400}?<(?:\w+:)?name>([\s\S]*?)<\//) || text.match(/<(?:\w+:)?name>([\s\S]*?)<\//);
    const pts = [], re = /<(?:\w+:)?trkpt\b([^>]*[^>\/])>/g, la = /\blat\s*=\s*["']([^"']+)/, lo = /\blon\s*=\s*["']([^"']+)/, tm = /time>\s*([^<]*[^<\s])/, el = /ele>\s*([^<\s]+)/; let m;
    while ((m = re.exec(text))) {
      const end = text.indexOf('trkpt', re.lastIndex), q = text.slice(re.lastIndex, end < 0 ? text.length : end), a = la.exec(m[1]), b = lo.exec(m[1]), t = tm.exec(q), e = el.exec(q);
      if (!a || !b || !t) continue;
      // GPX times are UTC even when the zone is missing; Date.parse alone would read those in the phone's own zone
      const p = { la: +a[1], lo: +b[1], t: Date.parse(/(Z|[+-]\d\d:?\d\d)$/i.test(t[1]) ? t[1] : t[1].replace(' ', 'T') + 'Z') / 1000, e: e ? +e[1] : NaN };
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

  // Ski areas around a point, kept per 0.1 degree cell: a season has many days in few places.
  let rows; const cells = {};
  function resorts(la, lo) {
    const S = root.RESORTS || '', y = Math.round(la * 10) / 10, x = Math.round(lo * 10) / 10, k = y + ',' + x; if (cells[k]) return cells[k];
    if (!rows) { // corner, start and end of every line; the few lines near a day are read in full below
      rows = []; for (let i = 0, e; i < S.length; i = e + 1) {
        e = S.indexOf('\n', i); if (e < 0) e = S.length; const a = S.indexOf('|', i), b = S.indexOf('|', a + 1);
        if (a > 0 && a < e) rows.push(+S.slice(a + 1, b), +S.slice(b + 1, S.indexOf('|', b + 1)), i, e);
      }
    }
    const L = cells[k] = []; for (let i = 0; i < rows.length; i += 4) if (Math.abs(rows[i] - x) < .5 && Math.abs(rows[i + 1] - y) < .5) { const a = S.slice(rows[i + 2], rows[i + 3]).split('|'); L.push({ n: a[0], x0: +a[1], y0: +a[2], x1: +a[3], y1: +a[4] }); }
    return L;
  }
  // P: lon, lat pairs
  function findResort(P) {
    const pad = 0.003, N = P.length; let la = 0, lo = 0;
    for (const p of P) { lo += p[0] / N; la += p[1] / N; }
    const hit = {};
    for (const r of resorts(la, lo)) {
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
  const VERSION = 4, NONE = -2147483648;
  const far = (P, i, j) => { const x = P.X[j] - P.X[i], y = P.Y[j] - P.Y[i]; return Math.sqrt(x * x + y * y); }, pace = (P, i, j) => far(P, i, j) / (P.T[j] - P.T[i]);
  // distance from fix q to where steady straight motion from i to j would have put it
  const stray = (P, i, j, q) => { const f = (P.T[q] - P.T[i]) / (P.T[j] - P.T[i]), x = P.X[i] + f * (P.X[j] - P.X[i]) - P.X[q], y = P.Y[i] + f * (P.Y[j] - P.Y[i]) - P.Y[q]; return Math.sqrt(x * x + y * y); };

  // Metres east and north of the middle fix, seconds since the first, one fix per 2 s: 1 Hz recordings are averaged
  // in pairs, which halves the jitter and still follows the turns.
  function path(raw) {
    const N = raw.length >> 2, m = 4 * (N >> 1), la0 = raw[m] / 1e6, lo0 = raw[m + 1] / 1e6, ky = R * rad, kx = ky * Math.cos(la0 * rad), X = new Float64Array(N), Y = new Float64Array(N), T = new Float64Array(N), Z = new Float64Array(N);
    let n = 0, tall = 0, k = 1; const P = { X, Y, T, Z, la0, lo0, kx, ky };
    for (let i = 0; i < 4 * N; n++) {
      const s = raw[i + 2]; let c = 0, ce = 0, x = 0, y = 0, t = 0, e = 0;
      for (; i < 4 * N && raw[i + 2] < s + 2; i += 4) { y += raw[i]; x += raw[i + 1]; t += raw[i + 2] - raw[2]; c++; if (raw[i + 3] !== NONE) { e += raw[i + 3]; ce++; } }
      X[n] = (x / c / 1e6 - lo0) * kx; Y[n] = (y / c / 1e6 - la0) * ky; T[n] = t / c; Z[n] = ce ? e / ce / 10 : NaN; if (ce) tall++;
    }
    // Up to three fixes that leap out and back, faster than the skier before and after, are GPS errors. Clear cases go first,
    // seen in both steps; a leap along the way shows in one step only.
    const all = n; for (const both of [true, false]) {
      k = 1; for (let i = 1; i < n; i++) {
        const p = k - 1, u = far(P, p, i), v = u / (T[i] - T[p]), calm = p ? pace(P, p - 1, p) : 0;
        if (v > 1.3 * calm + 2 || !both) for (let j = i + 1; j <= i + 3 && j < n; j++) {
          const s = far(P, j - 1, j), w = s / (T[j] - T[j - 1]), c = 1.3 * Math.max(calm, j + 1 < n ? pace(P, j, j + 1) : 0) + 2;
          if ((both ? Math.min(v, w) : Math.max(v, w) / 1.6) < c || pace(P, p, j) > c) continue; // the pace must be ordinary without them
          let off = Infinity; for (let q = i; q < j; q++) off = Math.min(off, stray(P, p, j, q));
          if (off > (both ? Math.max(25, .4 * (u + s)) : 25)) { i = j; break; }
        }
        X[k] = X[i]; Y[k] = Y[i]; T[k] = T[i]; Z[k++] = Z[i];
      }
      n = k;
    }
    P.n = n; P.hasEle = tall > all * .8; return P;
  }

  // Height without single spikes, averaged over about 12 s, and how rough the raw values are.
  function heights(P) {
    const { n, T, Z } = P, ele = P.ele = new Float64Array(n); P.lo = Infinity; P.hi = -Infinity; if (!P.hasEle) return;
    let last = NaN; for (let i = 0; i < n && last !== last; i++) last = Z[i];
    for (let i = 0; i < n; i++) if (Z[i] !== Z[i]) Z[i] = last; else last = Z[i];
    const sum = new Float64Array(n + 1), diff = new Float64Array(Math.min(n, 400)), s = n / diff.length;
    for (let i = 0; i < n; i++) { let z = Z[i]; if (i && i < n - 1) { const a = Z[i - 1], b = Z[i + 1]; z = Math.max(Math.min(a, b), Math.min(Math.max(a, b), z)); } sum[i + 1] = sum[i] + z; }
    for (let i = 0, a = 0, b = 0; i < n; i++) { while (T[a] < T[i] - 6) a++; while (b < n - 1 && T[b + 1] <= T[i] + 6) b++; const z = ele[i] = (sum[b + 1] - sum[a]) / (b + 1 - a); if (z < P.lo) P.lo = z; if (z > P.hi) P.hi = z; }
    for (let k = 0; k < diff.length; k++) { const i = Math.floor(k * s); if (i && i < n - 1) diff[k] = Math.abs(Z[i] - (Z[i - 1] + Z[i + 1]) / 2); }
    P.rough = diff.sort()[diff.length >> 1]; P.hasEle = P.hi - P.lo > 8;
  }

  // D: distance along the path. V: speed over 8 to 16 s, so a single jumpy fix cannot set the record.
  // W: net speed over 16 s or more, near zero when standing still. MD, MT: distance and time while really moving.
  function motion(P) {
    const { n, T } = P, D = P.D = new Float64Array(n), V = P.V = new Float64Array(n), W = P.W = new Float64Array(n), MD = P.MD = new Float64Array(n), MT = P.MT = new Float64Array(n);
    for (let i = 1; i < n; i++) D[i] = D[i - 1] + far(P, i - 1, i);
    for (let i = 0, a = 0, b = 0, c = 0, d = 0; i < n; i++) {
      const t = T[i]; while (a < i && T[a + 1] <= t - 4) a++; while (b < n - 1 && T[b] < t + 4) b++;
      const w = T[b] - T[a]; let v = 0;
      if (w > 6 && w <= 16) v = Math.min(D[b] - D[a], 1.15 * far(P, a, b)) / w;
      else for (let j = Math.max(1, i); j <= i + 1 && j < n; j++) { const s = T[j] - T[j - 1]; if (s > 6 && s <= 30) v = Math.max(v, (D[j] - D[j - 1]) / s); } // sparse fixes: the faster of the two steps
      V[i] = v; while (c < i && T[c + 1] <= t - 8) c++; while (d < n - 1 && T[d] < t + 8) d++;
      W[i] = d > c ? pace(P, c, d) : 0;
    }
    for (let i = 1; i < n; i++) {
      const dt = T[i] - T[i - 1], ds = D[i] - D[i - 1], lost = dt > 30, ok = ds < 45 * dt && (lost ? ds > 40 : ds > .7 * dt && Math.max(W[i - 1], W[i]) > .7);
      MD[i] = MD[i - 1] + (ok ? ds : 0); MT[i] = MT[i - 1] + (ok ? (lost ? Math.min(dt, ds / 6) : dt) : 0); // no signal: take 6 m/s
    }
  }

  // Cars, buses and cables: 1 for every fix on one of them.
  function engines(P) {
    const { n, T, D, V, ele } = P, car = new Uint8Array(n), cable = new Uint8Array(n);
    // Snow and air cost a skier height: at least 2 % of the distance in the best tuck, 3 % over five minutes, more when fast.
    // Keeping 25 km/h or more on less than that takes an engine.
    for (const [span, ice, air] of [[100, .02, .00018], [300, .03, .00025]]) for (let i = 0, j = 0; i < n; i++) {
      while (j < n - 1 && T[j] < T[i] + span) j++;
      const dt = T[j] - T[i], L = D[j] - D[i], v = L / dt; if (dt < span || dt > span + 60 || v < 7 || V[i] < 6.5 || V[j] < 6.5) continue; // a window that begins on a lift proves nothing
      if (ele[i] - ele[j] + (V[i] * V[i] - V[j] * V[j]) / 19.62 < L * (ice + air * v * v)) for (let q = j; q >= i && !(q < j && car[q]); q--) car[q] = 1;
    }
    // Four minutes straight ahead at a constant 4 to 8 m/s: nobody skis like that, so a gondola down is no run.
    for (let i = 0, j = 0; i < n; i++) {
      while (j < n - 1 && T[j] < T[i] + 240) j++;
      if (T[j] < T[i] + 240) break;
      const L = far(P, i, j); if (L < 900 || L > 2000 || stray(P, i, j, (i + j) >> 1) > 18) continue;
      let q = i + 1; while (q < j && T[q] - T[q - 1] <= 30 && stray(P, i, j, q) <= 18) q++;
      if (q === j) for (; q >= i && !(q < j && cable[q]); q--) cable[q] = 1;
    }
    // A chairlift ridden down: six minutes and 800 m along one line at a walking pace, without a turn. The line is judged by place, not by
    // time, because a chair slows and stops; a skier this slow swings from side to side.
    const off = (i, j, q) => { const x = P.X[j] - P.X[i], y = P.Y[j] - P.Y[i]; return Math.abs((P.X[q] - P.X[i]) * y - (P.Y[q] - P.Y[i]) * x) / (Math.hypot(x, y) || 1); };
    for (let i = 0, j = 0; i < n; i++) {
      while (j < n - 1 && T[j] < T[i] + 360) j++; if (T[j] < T[i] + 360) break;
      const L = far(P, i, j); if (cable[i] || L < 800 || L > 1500 || ele[i] - ele[j] < 40 || D[j] - D[i] > 1.06 * L || off(i, j, (i + j) >> 1) > 12) continue;
      let q = i + 1; while (q < j && off(i, j, q) <= 12 && V[q] < 5) q++; if (q < j) continue;
      let a = i, b = j; while (a && V[a - 1] > .5 && V[a - 1] < 5 && off(i, j, a - 1) < 20 && ele[a - 1] > ele[a] - 2) a--; while (b < n - 1 && V[b + 1] > .5 && V[b + 1] < 5 && off(i, j, b + 1) < 20) b++;
      cable.fill(1, a, b + 1); i = b;
    }
    return { car, cable };
  }

  // Lifts split the day into runs. kind: 1 riding up, 2 skiing; rest: fixes inside a long stop.
  function descents(P) {
    const { n, T, D, V, W, MD, MT, ele } = P, { car, cable } = engines(P), kind = P.kind, rest = P.rest, runs = [];
    // Turning points of the height. A turn needs 10 m, more when the height itself is noisy.
    const bar = Math.max(10, 5 * P.rough), piv = [0]; let dir = 0, ext = 0, a0 = 0, b0 = 0;
    for (let i = 1; i < n; i++) {
      if (dir === 0) {
        if (ele[i] < ele[a0]) a0 = i; if (ele[i] > ele[b0]) b0 = i;
        if (ele[i] - ele[a0] > bar) { dir = 1; piv.push(a0); ext = i; } else if (ele[b0] - ele[i] > bar) { dir = -1; piv.push(b0); ext = i; }
      } else if ((ele[i] - ele[ext]) * dir > 0) ext = i;
      else if ((ele[ext] - ele[i]) * dir > bar) { piv.push(ext); dir = -dir; ext = i; }
    }
    piv.push(ext); if (ext < n - 1) piv.push(n - 1);

    // A climb under 30 m is a bump inside a run, unless the skier comes back to its foot or had been
    // at its top before: then it is a short lift or a magic carpet.
    const near = (i, a, b) => { for (; a <= b; a++) if (far(P, i, a) < 40) return true; return false; }, legs = [];
    const next = (i, d) => { const t = T[i]; while (i + d < n && T[i + d] > t - 20 && T[i + d] < t + 20) i += d; return i; };
    for (let k = 1; k < piv.length; k++) {
      const a = piv[k - 1], b = piv[k], gain = ele[b] - ele[a]; if (b <= a || gain < 8 || gain > 30 && T[b] - T[a] < 30) continue; // the last: a leap of the height
      if (Math.min(far(P, a, b), far(P, next(a, -1), next(b, 1))) < Math.max(50, gain)) continue; // the height drifts and the fix jumps while sitting still
      if (gain < 30 && !(k > 1 && near(b, piv[k - 2], a) || k < piv.length - 1 && near(a, b, piv[k + 1]))) continue;
      let c = 0; for (let i = a; i <= b; i++) c += car[i]; legs.push({ a, b, gain, road: c > (b - a) / 2 && gain < .2 * (D[b] - D[a]) }); // no road is that steep for long, but a fast ropeway is
    }

    // A drive goes on until the next lift, however often it stops. It began where the skier last stood or walked, or else where the slopes end.
    const steep = i => { let a = i, b = i; while (a && D[i] - D[a] < 100) a--; while (b < n - 1 && D[b] - D[i] < 100) b++; return Math.abs(ele[b] - ele[a]) > .13 * (D[b] - D[a]); };
    const foot = new Uint8Array(n); for (const l of legs) if (!l.road) foot[l.a] = 1;
    for (let i = 0; i < n; i++) if (car[i]) {
      let s = i, q = i; while (s && !foot[s] && W[s - 1] > .7 && !steep(s - 1)) { s--; if (V[s] < V[q]) q = s; } car.fill(1, V[q] < 2.2 ? q : s, i);
      while (i < n - 1 && (car[i + 1] || !foot[i + 1] && !steep(i + 1))) car[++i] = 1;
    }

    // Straight down the line of a long lift ridden up earlier, from end to end and for three minutes at one speed: the same cable car,
    // from where it leaves the station to where it stops.
    const rode = legs.filter(l => !l.road && far(P, l.a, l.b) > 1500), onLine = (q, l) => { for (let m = l.a; m < l.b; m++) { const x = P.X[m + 1] - P.X[m], y = P.Y[m + 1] - P.Y[m], u = Math.min(1, Math.max(0, ((P.X[q] - P.X[m]) * x + (P.Y[q] - P.Y[m]) * y) / (x * x + y * y || 1))); if (Math.hypot(P.X[m] + u * x - P.X[q], P.Y[m] + u * y - P.Y[q]) < 20) return true; } return false; };
    for (const l of rode) for (let i = l.b + 1, j = i; i < n; i++) {
      while (j < n - 1 && T[j] < T[i] + 180) j++; if (T[j] < T[i] + 180) break;
      const L = far(P, i, j); if (cable[i] || L < 700 || L > 1250 || ele[i] - ele[j] < 80 || stray(P, i, j, (i + j) >> 1) > 18) continue;
      let q = i; while (q <= j && stray(P, i, j, q) <= 18 && onLine(q, l)) q++; if (q <= j) continue;
      let a = i, b = j; while (a > l.b && V[a] > 1 && onLine(a - 1, l)) a--; while (b < n - 1 && V[b] > 1 && onLine(b + 1, l)) b++; if (far(P, a, b) > .85 * far(P, l.a, l.b)) cable.fill(1, a, b + 1); i = b;
    }
    // The way home after the last lift, told from a run by the stop before it: either eight minutes in one place no higher than any
    // lift began, or two and a half minutes and then faster than all day, to an end below every lift.
    const up = legs.filter(l => !l.road); if (up.length) {
      const low = Math.min(...up.map(l => ele[l.a])), z = up[up.length - 1].b, stood = p => { let q = p; while (q < n - 1 && far(P, p, q + 1) < 40) q++; return q; };
      let best = 0, k = 0; for (const l of legs) for (; k <= l.b; k++) if (k < l.a && !car[k]) best = Math.max(best, V[k]);
      let f = z, home = 0; for (let i = z; i < n; i++) if (V[i] > V[f]) f = i;
      const dash = Math.min(...ele.slice(-9)) < low + 5 && V[f] > 1.15 * best;
      for (let p = z; p < n - 1; p++) if (W[p] < .7) {
        const q = stood(p), t = T[q] - T[p]; if (t < 150) continue;
        if (t > 480 && ele[p] < low + 5) { home = q; break; } if (dash && q < f && D[n - 1] - D[q] > 300) home = q;
        p = q - 1 > p ? q - 1 : p;
      }
      if (home) car.fill(1, home, n);
    }

    // Sums that leave long stops out; fell adds up every metre lost, so a bump counts again on its far side.
    const sum = (M, a, b) => { let s = 0; for (; a < b; a++) if (!rest[a + 1]) s += M[a + 1] - M[a]; return s; };
    const fell = (a, b) => { let s = 0; for (let k = 1; k < piv.length && piv[k - 1] < b; k++) s += Math.max(0, -sum(ele, Math.max(a, piv[k - 1]), Math.min(b, piv[k]))); return s; };
    const ski = (a, b, gain) => {
      // Back within 30 m of the same spot two minutes later is a rest or lunch, however much the fix roams meanwhile.
      const stops = []; for (let p = a; p < b; p++) if (W[p] < 1.2) for (let q = b; T[q] > T[p] + 120; q--) if (far(P, p, q) < 30) { while (T[q - 1] > T[p] + 120 && far(P, p, q - 1) < far(P, p, q)) q--; rest.fill(1, p + 1, q + 1); stops.push([p, q]); p = q; break; }
      // The run is over at a stop after which hardly any height is lost, or where a long way on foot begins.
      while (stops.length && fell(stops[stops.length - 1][1], b) < 10) b = stops.pop()[0];
      let q = b; while (q > a && V[q] < 1.8 && (T[q] - T[q - 1] < 30 || D[q] - D[q - 1] < 40)) q--; if (sum(MD, q, b) > 100) b = q;
      const drop = fell(a, b), top = ele[a]; if (drop < 25 && !(drop >= 10 && drop > .6 * gain)) return; // a slide across to the next lift
      let bot = top, i = a, e = b; for (let j = a; j <= b; j++) bot = Math.min(bot, ele[j]);
      // Leave out the waiting at either end, also when the recording was paused meanwhile.
      const m = Math.min(3, .1 * (top - bot)), idle = j => rest[j] || T[j] - T[j - 1] > 60 && pace(P, j - 1, j) < .7;
      while (i < b && (idle(i + 1) || ele[i + 1] > top - m)) i++; while (e > i && (idle(e) || ele[e - 1] < bot + m)) e--;
      while (i > a && pace(P, i - 1, i) > 2.2) i--; while (e < b && pace(P, e, e + 1) > 2.2) e++;
      for (let j = e; j < n && T[j] < T[i] + 100; j++) if (far(P, i, j) < 50 && Math.abs(ele[j] - top) < 12) return; // down and back up within 100 seconds: no lift is that quick, the fix wandered off
      let v = 0, vi = i, h = top; const dist = sum(MD, i, e);
      for (let j = i; j <= e; j++) {
        h = rest[j] || W[j] < .7 ? ele[j] : Math.max(h, ele[j]);
        if (!rest[j] && V[j] > v && V[j] < 39 && V[j] * V[j] < 19.62 * (h - ele[j] + 5)) { v = V[j]; vi = j; } // no faster than the height lost since standing still allows
      }
      if (dist < 60 || drop < .03 * dist || drop > .7 * dist || v < 2.2) return;
      kind.fill(2, i + 1, e + 1); runs.push({ a: i, b: e, dist, drop, top: v * 3.6, vi, move: sum(MT, i, e) });
    };
    let a = 0, gain = 0, on = -1; P.lifts = 0; P.first = -1;
    for (const l of [...legs, { a: n - 1, b: n - 1 }]) {
      for (let i = a; i < l.a;) { while (i < l.a && (car[i] || cable[i])) i++; const s = i; while (i < l.a && !car[i] && !cable[i]) i++; if (i > s) ski(s, i, gain); }
      if (runs.length && P.first < 0) P.first = on < 0 ? runs[0].a : on; // drawings start with the ride up to the first run
      if (l.b > l.a) { kind.fill(1, l.a + 1, l.b + 1); if (!l.road && l.gain > .15 * (T[l.b] - T[l.a])) P.lifts++; } // slower than that is hiking
      a = l.b; gain = l.gain; on = l.road ? -1 : l.a; while (on >= 0 && on < l.b && ele[on + 1] < ele[l.a] + 3) on++;
    }
    if (!runs.length && P.hi - P.lo < 20) P.hasEle = false; // flat ground: only distance can be trusted
    return runs;
  }

  // Fixes a to b for drawing: the fewest that stay within tol metres of the path and of the height curve (Douglas-Peucker). Leaves b out.
  function outline(P, a, b, tol, out) {
    const { X, Y, T, MT, ele, rest } = P, todo = [a, b];
    while (todo.length) {
      const q = todo.pop(), p = todo.pop(), x = X[q] - X[p], y = Y[q] - Y[p], z = ele[q] - ele[p], t = T[q] - T[p] || 1, L = x * x + y * y || 1; let worst = tol * tol, at = 0;
      for (let i = p + 1; i < q; i++) {
        if (rest[i]) continue;
        const dx = X[i] - X[p], dy = Y[i] - Y[p], u = Math.min(1, Math.max(0, (dx * x + dy * y) / L)), ex = u * x - dx, ey = u * y - dy, ez = ele[p] + z * (T[i] - T[p]) / t - ele[i], e = ex * ex + ey * ey + ez * ez;
        if (e > worst) { worst = e; at = i; }
      }
      if (!at && q - p > 1 && t > 150 && MT[q] - MT[p] > t / 2) at = (p + q) >> 1; // cards squeeze breaks over 3 min, and a long ride is no break
      if (at) todo.push(at, q, p, at); else out.push(p);
    }
  }

  const dec = (x, k) => Math.round(x * k) / k;
  const thin = (a, b, max) => { const o = [], s = Math.max(1, Math.ceil((b - a) / max)); for (let i = a; i < b; i += s) o.push(i); o.push(b); return o; };
  function analyze(raw, trackName) {
    const P = path(raw), n = P.n, { X, Y, T, kx, ky, la0, lo0 } = P; heights(P); motion(P); P.kind = new Uint8Array(n); P.rest = new Uint8Array(n);
    const runs = P.hasEle ? descents(P) : [], ele = P.ele, hasEle = P.hasEle, t0 = raw[2];
    let dist = 0, move = 0, vert = 0, top = 0, tr = null;
    for (const r of runs) { dist += r.dist; move += r.move; vert += r.drop; if (r.top > top) { top = r.top; tr = r; } }
    if (!hasEle) { // no height: distance only, unless the phone just lay around all day
      let x = 0, y = 0, r = 0; for (let i = 0; i < n; i++) { x += X[i] / n; y += Y[i] / n; }
      for (let i = 0; i < n; i++) { r += Math.sqrt((X[i] - x) ** 2 + (Y[i] - y) ** 2) / n; if (P.V[i] < 39) top = Math.max(top, P.V[i] * 3.6); }
      if (r > 50) { dist = P.MD[n - 1]; move = P.MT[n - 1]; }
    }

    const A = runs.length ? P.first : 0, B = runs.length ? runs[runs.length - 1].b : n - 1, lon = i => dec(lo0 + X[i] / kx, 1e5), lat = i => dec(la0 + Y[i] / ky, 1e5);
    let x = 0, y = 0, maxE = -Infinity; for (let i = A; i <= B; i++) { x += X[i]; y += Y[i]; maxE = Math.max(maxE, ele[i]); }
    x = lo0 + x / (B - A + 1) / kx; y = la0 + y / (B - A + 1) / ky;
    const cuts = [A]; for (const r of runs) cuts.push(r.a, r.b); if (!runs.length) cuts.push(B);
    let pick, tol = 3; do { pick = []; for (let c = 1; c < cuts.length; c++) if (cuts[c] > cuts[c - 1]) outline(P, cuts[c - 1], cuts[c], runs.length && c % 2 ? 4 * tol : tol, pick); tol *= 1.5; } while (pick.length > 900); pick.push(B); // runs in more detail than what lies between them

    const local = t0 + tzOffset(la0, lo0) * 3600, day = Math.floor((local - 14400) / 86400) * 86400, mins = i => dec((local - day + T[i]) / 60, 10); // a ski day turns over at 04:00
    const cleanName = /[^\d\s:\-\/.,TZ_年月日+]/i.test(trackName) && trackName.length < 40 && !/^(track|activity|log|gpx|yukiyama|new|untitled|滑走履歴|滑走ログ)/i.test(trackName) ? trackName : '';
    return {
      date: new Date(day * 1000).toISOString().slice(0, 10), t0, t1: raw[raw.length - 2], la: dec(y, 1e4), lo: dec(x, 1e4),
      resort: findResort(thin(A, B, 200).map(i => [lon(i), lat(i)])) || cleanName, hasEle, dist: Math.round(dist), move: Math.round(move), vert: Math.round(vert), top: dec(top, 10), lifts: hasEle ? P.lifts : 0, maxE: hasEle ? Math.round(maxE) : null,
      runs: runs.map(r => ({ d: Math.round(r.dist), v: Math.round(r.drop), s: dec(r.top, 10), m: mins(r.a), z: Math.round(r.move) })),
      track: pick.map(i => [lon(i), lat(i), hasEle ? Math.round(ele[i]) : null, mins(i), P.kind[i]]),
      fast: tr ? { d: Math.round(tr.dist), v: Math.round(tr.drop), p: thin(tr.a, tr.b, 260).concat(tr.vi).sort((x, y) => x - y).filter((x, i, q) => x !== q[i - 1]).map(i => [lon(i), lat(i), dec(i === tr.vi ? top : Math.min(P.V[i] * 3.6, top - .1), 10)]) } : null
    };
  }

  // The id is how a second import is recognised, so its formula must never change.
  const session = (raw, name, la, lo) => ({ id: raw[2] + '_' + +la.toFixed(3) + '_' + +lo.toFixed(3), ver: VERSION, ...analyze(raw, name), raw });

  // One file may hold several days; a ski day turns over at 04:00 local time.
  function sessionsFrom(gpx) {
    const pts = clean(gpx.pts), out = []; if (pts.length < 20) return out;
    const mid = pts[pts.length >> 1], tz = tzOffset(mid.la, mid.lo) * 3600 - 14400, day = p => Math.floor((p.t + tz) / 86400);
    for (let i = 0; i < pts.length;) {
      const s = i, d = day(pts[i]), p = pts[i]; while (i < pts.length && day(pts[i]) === d) i++;
      if (i - s < 20) continue;
      const raw = new Int32Array(4 * (i - s)); let k = 0;
      for (let j = s; j < i; j++) { const q = pts[j], t = Math.round(q.t); if (k && raw[k - 2] === t) continue; raw[k++] = Math.round(q.la * 1e6); raw[k++] = Math.round(q.lo * 1e6); raw[k++] = t; raw[k++] = isFinite(q.e) ? Math.round(q.e * 10) : NONE; }
      const x = session(raw.slice(0, k), gpx.name || '', p.la, p.lo); if (!(x.dist > 300)) continue;
      if (x.la < 0 && /-0[56]-/.test(x.date)) x.sea = +x.date.slice(0, 4); // south of the equator one winter runs from June to October
      out.push(x);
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
      if (Q.length) o.prev = { same: o.open && lim, days: new Set(Q.map(s => s.date)).size, vert: Q.reduce((a, s) => a + s.vert, 0), dist: Q.reduce((a, s) => a + s.dist, 0), runs: Q.reduce((a, s) => a + s.runs.length, 0), top: Math.max(...Q.map(s => s.top)) };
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

  // Made-up seasons for the demo cards: lifts that fan out from a base and carved runs between them, analysed like a real upload.
  function sample() {
    let seed = 11; const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = seed * 16807 % 2147483647) / 2147483647);
    // base lat, lon and height; height gained; uphill heading in degrees from east; size; -1 mirrors the lift plan
    const P = {
      八方: [36.702, 137.8365, 770, 1000, 180, 1, 1], 苗場: [36.793, 138.7835, 900, 850, 188, .9, -1], 野沢: [36.918, 138.449, 570, 1050, 8, 1.15, -1], かぐら: [36.884, 138.751, 760, 1040, 214, 1.05, 1],
      蔵王: [38.167, 140.389, 790, 860, 322, 1.15, 1], ニセコ: [42.857, 140.699, 300, 880, 158, 1.1, 1], ルスツ: [42.743, 140.897, 400, 590, 330, 1, -1], 安比: [39.995, 140.984, 510, 790, 206, 1.05, -1]
    };
    const PLAN = [[0, 0, 1330, -330], [70, 170, 1210, 660], [830, -330, 2160, -800], [760, 520, 2080, 300], [160, -330, 1050, -1010], [1580, 60, 2880, 260]], area = {}, buf = new Int32Array(1 << 15); // lifts: uphill and sideways metres
    const days = [['2025-01-11', '苗場', 9, 9], ['2025-01-12', '苗場', 8.9, 10], ['2025-02-08', '野沢', 8.8, 12], ['2025-02-09', '野沢', 9, 11], ['2025-02-22', '安比', 8.7, 11], ['2025-03-01', '八方', 9.2, 10, 17.6], ['2025-12-27', 'かぐら', 8.9, 9], ['2025-12-28', 'かぐら', 9, 10], ['2026-01-10', '苗場', 8.6, 11], ['2026-01-11', '苗場', 8.5, 13], ['2026-01-24', '蔵王', 9, 12, 19.6], ['2026-02-07', '八方', 8.4, 12], ['2026-02-08', '八方', 8.3, 16], ['2026-02-15', 'ニセコ', 8.7, 13], ['2026-02-16', 'ニセコ', 8.5, 15], ['2026-02-17', 'ニセコ', 9.2, 11], ['2026-02-18', 'ルスツ', 9, 14], ['2026-03-07', '野沢', 8.5, 12], ['2026-03-08', '野沢', 8.6, 11], ['2026-03-21', 'かぐら', 9.1, 9], ['2026-12-19', '八方', 8.8, 10], ['2026-12-20', '八方', 8.5, 12, 18.2]];
    return days.map(([d, r, h, nr, fast]) => {
      const [la0, lo0, e0, H, deg, size, flip] = P[r], c = Math.cos(deg * rad), q = Math.sin(deg * rad), k = R * rad, kx = k * Math.cos(la0 * rad); let o = 0, t = Date.parse(d + 'T00:00:00Z') / 1000 - 32400 + h * 3600;
      // the same lifts whenever this area comes up; height follows the uphill distance
      const at = (u, v) => ({ x: (u * c - v * flip * q) * size, y: (u * q + v * flip * c) * size, z: e0 + H * Math.pow(Math.max(0, u) / 2900, 1.12) }), L = area[r] || (area[r] = PLAN.map(([a, b, u, v]) => [at(a + rnd(-60, 60) * (a > 100), b + rnd(-70, 70)), at(u + rnd(-110, 110), v + rnd(-130, 130))]));
      const put = (x, y, z) => { buf[o++] = Math.round((la0 + y / k) * 1e6); buf[o++] = Math.round((lo0 + x / kx) * 1e6); buf[o++] = t; buf[o++] = Math.round((z + rnd(-.4, .4)) * 10); };
      let i = rnd() < .6 ? 0 : 1;
      for (let n = 0; n < nr; n++) {
        const [f, g] = L[i], len = Math.hypot(g.x - f.x, g.y - f.y), v = i % 2 ? 3.8 : 2.9; t += rnd(90, 420);
        for (let s = 0; s < len; s += v * 30) { put(f.x + (g.x - f.x) * s / len, f.y + (g.y - f.y) * s / len, f.z + (g.z - f.z) * s / len); t += 30; }
        put(g.x, g.y, g.z); t += rnd(50, 330) + (n === nr >> 1 ? 3100 : n === Math.floor(nr * .8) ? 1300 : 0); put(g.x, g.y, g.z);
        // next lift: any whose foot lies well below and roughly down the slope; the day ends back at the base
        const down = j => { const e = L[j][0], x = e.x - g.x, y = e.y - g.y; return g.z - e.z > .1 * H && -(x * c + y * q) > .75 * Math.hypot(x, y); };
        const next = [0, 1, 2, 3, 4, 5].filter(j => down(j) && (j !== i || rnd() < .4)), show = fast && i > 1 && n > 2, j = show || n === nr - 1 || !next.length ? 0 : next[Math.floor(rnd() * next.length)], e = L[j][0];
        // one of three courses down: a bend to the left, the middle or the right, with long carved turns on top
        const dx = e.x - g.x, dy = e.y - g.y, D = Math.hypot(dx, dy), way = show ? 1.5 : Math.floor(rnd() * 3) - 1, bend = D * (.17 * way + .04) + rnd(-20, 20), w = Math.max(1.5, D / 700) + way * .2, am = show ? 95 : Math.min(D * .045, rnd(36, 62)), fall = g.z - e.z;
        const vm = show ? fast : Math.min(rnd(10.5, 16), Math.sqrt((fall / D - .025) / .0004)); if (show) fast = 0; // one quick run on some days
        const off = u => { const b = Math.sin(Math.PI * Math.min(1, u)); return bend * b + am * Math.sqrt(b) * Math.sin(6.2832 * w * u + i); };
        for (let u = 0; u < 1;) {
          const m = off(u), side = (off(u + .002) - m) / .002; put(g.x + dx * u - dy / D * m, g.y + dy * u + dx / D * m, g.z - fall * (.9 * u + .1 * u * u)); t += 5;
          u += 5 * vm * (.36 + .64 * Math.sqrt(Math.sin(Math.PI * Math.min(.94, u + .06)))) / Math.sqrt(D * D + side * side);
        }
        put(e.x, e.y, e.z); t += rnd(20, 120); put(e.x, e.y, e.z); i = j;
      }
      return session(buf.slice(0, o), '', la0, lo0);
    });
  }

  // ---- films. MediaRecorder writes them in pieces while it runs, and the length at the front is that of the first piece (about 3 s) or missing.
  // Phone galleries believe it and stop there. film() gives back the parts of a plain file with the right length; the pictures themselves are not touched.
  // Anything it does not know is returned as it came.
  function film(u8, ms) { try { return (u8[0] === 0x1a ? webm(u8, ms) : mp4(u8)) || [u8]; } catch { return [u8]; } }
  function mp4(u8) {
    const D = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), tag = i => String.fromCharCode(u8[i], u8[i + 1], u8[i + 2], u8[i + 3]);
    const kids = (a, b) => { const L = []; while (a + 8 <= b) { let n = D.getUint32(a), h = 8; if (n === 1) { n = D.getUint32(a + 8) * 2 ** 32 + D.getUint32(a + 12); h = 16; } if (!n) n = b - a; if (n < h || a + n > b) break; L.push({ t: tag(a + 4), a, p: a + h, e: a + n }); a += n; } return L; };
    const sub = (x, ...path) => path.reduce((y, t) => y && kids(y.p, y.e).find(k => k.t === t), x), raw = x => u8.slice(x.a, x.e), top = kids(0, u8.length), moov = top.find(x => x.t === 'moov'), moofs = top.filter(x => x.t === 'moof');
    if (!moov || !moofs.length) return null; const traks = kids(moov.p, moov.e).filter(x => x.t === 'trak'); if (traks.length !== 1) return null;
    const trak = traks[0], mvhd = sub(moov, 'mvhd'), tkhd = sub(trak, 'tkhd'), mdhd = sub(trak, 'mdia', 'mdhd'), hdlr = sub(trak, 'mdia', 'hdlr'), minf = sub(trak, 'mdia', 'minf'), stsd = sub(minf, 'stbl', 'stsd'), trex = sub(moov, 'mvex', 'trex'), T = trex ? [8, 12, 16, 20].map(i => D.getUint32(trex.p + i)) : [1, 0, 0, 0];
    if (D.getUint32(sub(minf, 'stbl', 'stsz').p + 8)) return null; // pictures outside the pieces: not a file of this kind
    const S = [], C = []; let next = 0, signed = 0; // samples [start, size, not a key picture, offset], runs of them [from, to, count]
    for (const m of moofs) for (const f of kids(m.p, m.e).filter(x => x.t === 'traf')) {
      const h = sub(f, 'tfhd'), F = D.getUint32(h.p) & 0xffffff; let q = h.p + 8, at = m.a, dd = T[1], ds = T[2], df = T[3]; if (F & 1) { at = D.getUint32(q) * 2 ** 32 + D.getUint32(q + 4); q += 8; } if (F & 2) q += 4; if (F & 8) { dd = D.getUint32(q); q += 4; } if (F & 16) { ds = D.getUint32(q); q += 4; } if (F & 32) df = D.getUint32(q);
      const b = sub(f, 'tfdt'); if (b) next = u8[b.p] ? D.getUint32(b.p + 4) * 2 ** 32 + D.getUint32(b.p + 8) : D.getUint32(b.p + 4); let pos = at;
      for (const r of kids(f.p, f.e).filter(x => x.t === 'trun')) {
        const R = D.getUint32(r.p) & 0xffffff, n = D.getUint32(r.p + 4); let i = r.p + 8, first = null; if (u8[r.p]) signed = 1; if (R & 1) { pos = at + D.getInt32(i); i += 4; } if (R & 4) { first = D.getUint32(i); i += 4; } const from = pos;
        for (let k = 0; k < n; k++) { let d = dd, z = ds, g = k || first == null ? df : first, o = 0; if (R & 256) { d = D.getUint32(i); i += 4; } if (R & 512) { z = D.getUint32(i); i += 4; } if (R & 1024) { g = D.getUint32(i); i += 4; } if (R & 2048) { o = D.getInt32(i); i += 4; } S.push([next, z, g & 65536, o]); next += d; pos += z; }
        if (n) C.push([from, pos, n]); if (pos > u8.length) return null;
      }
    }
    if (!S.length) return null; const W = L => { const b = new Uint8Array(L.length * 4), v = new DataView(b.buffer); L.forEach((x, i) => v.setUint32(i * 4, x >>> 0)); return b; };
    const box = (t, ...P) => { const n = P.reduce((a, x) => a + x.length, 8), b = new Uint8Array(n); b.set(W([n])); for (let i = 0; i < 4; i++) b[4 + i] = t.charCodeAt(i); let i = 8; for (const x of P) { b.set(x, i); i += x.length; } return b; };
    const runs = L => { const o = []; for (const v of L) if (o.length && o[o.length - 1] === v) o[o.length - 2]++; else o.push(1, v); return W([0, o.length / 2, ...o]); };
    const all = next - S[0][0], scale = x => D.getUint32(x.p + (u8[x.p] ? 20 : 12)), whole = Math.round(all / scale(mdhd) * scale(mvhd)), put = (x, v, i0, i1) => { const b = raw(x), w = new DataView(b.buffer), o = x.p - x.a; if (b[o]) { w.setUint32(o + i1, 0); w.setUint32(o + i1 + 4, v); } else w.setUint32(o + i0, v); return b; };
    const step = S.map((x, i) => (i + 1 < S.length ? S[i + 1][0] : next) - x[0]); if (step.some(d => d < 0)) return null; const keys = S.flatMap((x, i) => x[2] ? [] : [i + 1]), sc = []; C.forEach(([, , n], i) => { if (!i || C[i - 1][2] !== n) sc.push(i + 1, n, 1); });
    const ftyp = raw(top.find(x => x.t === 'ftyp')), size = C.reduce((a, [x, y]) => a + y - x, 0), make = base => { let o = base; const ofs = C.map(([x, y]) => { const v = o; o += y - x; return v; }), ctts = S.some(x => x[3]) ? [box('ctts', (b => { b[0] = signed; return b; })(runs(S.map(x => x[3] >>> 0))))] : [];
      return box('moov', put(mvhd, whole, 16, 24), box('trak', put(tkhd, whole, 20, 28), box('mdia', put(mdhd, all, 16, 24), raw(hdlr), box('minf', ...kids(minf.p, minf.e).filter(x => x.t !== 'stbl').map(raw), box('stbl', raw(stsd), box('stts', runs(step)), ...ctts, ...(keys.length < S.length ? [box('stss', W([0, keys.length, ...keys]))] : []), box('stsc', W([0, sc.length / 3, ...sc])), box('stsz', W([0, 0, S.length, ...S.map(x => x[1])])), box('stco', W([0, ofs.length, ...ofs]))))))); };
    const head = ftyp.length + make(0).length + 8, m = box('mdat'); new DataView(m.buffer).setUint32(0, size + 8); return [ftyp, make(head), m, ...C.map(([x, y]) => u8.subarray(x, y))];
  }
  function webm(u8, ms) { // the header only lacks the length: add it to the Info block
    let i = 0; while (i < 400 && !(u8[i] === 0x15 && u8[i + 1] === 0x49 && u8[i + 2] === 0xa9 && u8[i + 3] === 0x66)) i++; if (i >= 400 || !ms) return null;
    const l = Math.clz32(u8[i + 4]) - 23; let n = u8[i + 4] & (255 >> l); for (let k = 1; k < l; k++) n = n * 256 + u8[i + 4 + k]; const a = i + 4 + l, e = a + n; if (e > u8.length || e - a > 400) return null;
    let q = i; while (q > 0 && !(u8[q] === 0x18 && u8[q + 1] === 0x53 && u8[q + 2] === 0x80 && u8[q + 3] === 0x67)) q--; if (u8[q + 4] !== 1 || u8[q + 5] !== 255) return null; // a segment of known size would need more changes
    for (let k = a; k < e - 2; k++) if (u8[k] === 0x44 && u8[k + 1] === 0x89) { if (u8[k + 2] === 0x88) { const c = u8.slice(0, e); new DataView(c.buffer).setFloat64(k + 3, ms); return [c, u8.subarray(e)]; } if (u8[k + 2] === 0x84) { const c = u8.slice(0, e); new DataView(c.buffer).setFloat32(k + 3, ms); return [c, u8.subarray(e)]; } }
    const add = new Uint8Array(11); add.set([0x44, 0x89, 0x88]); new DataView(add.buffer).setFloat64(3, ms); const z = new Uint8Array(12); z.set([0x15, 0x49, 0xa9, 0x66, 1]); new DataView(z.buffer).setUint32(8, n + 11); return [u8.subarray(0, i), z, u8.subarray(a, e), add, u8.subarray(e)];
  }

  root.Engine = { VERSION, film, parseGPX, sessionsFrom, reanalyze, exportBackup, importBackup, periods, aggregate, seasonOf, seaOf, ongoing, prefOf, ymd, unzip, inflate, zip, sample, tzOffset, hav };
})(globalThis);
