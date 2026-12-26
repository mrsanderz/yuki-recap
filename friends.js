// Compare with friends without a server: a season's totals are packed into a short code that travels in a link
// (after the #, so no server ever receives it) or as plain text. Only totals go in: no dates, tracks or places
// beyond the home mountain's name and which prefectures were visited.
(function (root) {
  const AB = 'abcdefghijklmnopqrstuvwxyz234567', V = 1, MAX = 24;
  const cut = (s, n) => [...String(s || '')].slice(0, n).join('');

  function encode(o) {
    const b = [], u = n => { n = Math.max(0, Math.round(n || 0)); while (n > 127) { b.push(n % 128 + 128); n = Math.floor(n / 128); } b.push(n); };
    const str = s => { const e = new TextEncoder().encode(s); u(e.length); b.push(...e); };
    u(V); u('sya'.indexOf(o.key[0])); u(o.key === 'all' ? 0 : +o.key.slice(1) - 2000);
    str(cut(o.name, 20)); u(o.days); u(o.runs); u(o.vert); u(o.dist / 100); u(o.top * 10); u(o.areas); u('night early explore home speed grind weekend chill'.split(' ').indexOf(o.type) + 1);
    str(cut(o.home, MAX)); let m = 0, k = 0; for (let i = 0; i < 47; i++) { if ((o.prefs || []).includes(i)) m |= 1 << k; if (++k === 7) { b.push(m); m = k = 0; } } b.push(m);
    let c = 7; for (const x of b) c = (c * 31 + x) % 65521; b.push(c >> 8, c & 255);
    let out = '', acc = 0, n = 0; for (const x of b) { acc = acc << 8 | x; n += 8; while (n >= 5) { n -= 5; out += AB[acc >> n & 31]; } acc &= (1 << n) - 1; } if (n) out += AB[acc << 5 - n & 31];
    return out;
  }

  // Accepts the bare code, a link, or a whole message with either in it. Returns null for anything damaged.
  function decode(text) {
    const m = String(text || '').match(/r-([a-z2-7]{24,400})/i); if (!m) return null;
    const b = []; let acc = 0, n = 0; for (const ch of m[1].toLowerCase()) { acc = acc << 5 | AB.indexOf(ch); n += 5; if (n >= 8) { n -= 8; b.push(acc >> n & 255); acc &= (1 << n) - 1; } }
    let c = 7; const e = b.length - 2; if (e < 12) return null; for (let i = 0; i < e; i++) c = (c * 31 + b[i]) % 65521; if (b[e] !== c >> 8 || b[e + 1] !== (c & 255)) return null; b.length = e;
    let p = 0; const u = () => { let n = 0, k = 1, x; do { x = b[p++]; if (x === undefined || k > 2 ** 42) throw 0; n += (x & 127) * k; k *= 128; } while (x > 127); return n; }, str = () => { const l = u(); if (p + l > b.length) throw 0; const s = new TextDecoder().decode(new Uint8Array(b.slice(p, p + l))); p += l; return s; };
    try {
      if (u() !== V) return null; const kind = 'sya'[u()], y = u(); if (!kind) return null;
      const o = { key: kind === 'a' ? 'all' : kind + (2000 + y), name: cut(str(), 20), days: u(), runs: u(), vert: u(), dist: u() * 100, top: u() / 10, areas: u() };
      o.type = ['chill', 'night', 'early', 'explore', 'home', 'speed', 'grind', 'weekend', 'chill'][u()] || 'chill'; o.home = cut(str(), MAX); o.prefs = [];
      for (let i = 0; i < 47; i++) if (b[p + Math.floor(i / 7)] >> i % 7 & 1) o.prefs.push(i);
      if (!o.days || o.days > 5000 || o.top > 200) return null; o.code = m[1].toLowerCase(); return o;
    } catch { return null; }
  }

  // stats from Engine.aggregate -> what encode() takes
  const summary = (a, name) => ({ key: a.key, name, days: a.days, runs: a.runs, vert: a.vert, dist: a.dist, top: a.top, areas: a.resorts.length, type: a.type, home: a.resorts[0].name, prefs: Object.keys(a.prefs).map(n => root.JAPAN.findIndex(x => x[0] === n)) });
  const TX = {
    zh: { me: '我', board: '雪友排行', by: '照累積落差排', d: '天', days: '天數', runs: '趟數', vert: '落差', dist: '距離', top: '極速', areas: '雪場' },
    ja: { me: '自分', board: '雪友ランキング', by: '累積標高差の順', d: '日', days: '日数', runs: '本数', vert: '標高差', dist: '距離', top: '最高速', areas: 'スキー場' },
    en: { me: 'Me', board: 'Who skied most', by: 'By total vertical', d: 'days', days: 'Days', runs: 'Runs', vert: 'Vertical', dist: 'Distance', top: 'Top speed', areas: 'Areas' }
  };
  // One friend: head to head, the winner of each row in yellow. Several: a ranking by vertical.
  function draw(c, a, p, o) {
    const K = root.Cards, { T, bg, rr, head, foot, at, C, M } = K.kit, W = K.W, L = TX[o.lang] || TX.en, me = { ...summary(a, o.name), me: 1 }, F = a.friends;
    const rows = [['days', v => v.days, K.num, ''], ['runs', v => v.runs, K.num, ''], ['vert', v => v.vert, K.num, 'm'], ['dist', v => v.dist / 1000, K.x1, 'km'], ['top', v => v.top, v => v.toFixed(1), 'km/h'], ['areas', v => v.areas, K.num, '']];
    if (F.length === 1) {
      const f = F[0], q = at(p, 0, .7), h = W / 2; bg(c, C.blue); c.fillStyle = C.red; c.beginPath(); c.moveTo(h + 90, 0); c.lineTo(W, 0); c.lineTo(W, K.H); c.lineTo(h - 90, K.H); c.fill();
      const sc = rows.map(r => Math.sign(+r[2](r[1](me)).replace(/,/g, '') - +r[2](r[1](f)).replace(/,/g, ''))), win = sc.filter(x => x > 0).length, lose = sc.filter(x => x < 0).length;
      T(c, me.name || L.me, M, 250, 68, 'b', C.snow, { max: h - M - 60 }); T(c, f.name || '?', W - M, 250, 68, 'b', C.snow, { al: 'right', max: h - M - 90 });
      T(c, K.label(a.key), M, 306, 38, 'm', C.snow); T(c, K.label(f.key), W - M, 306, 38, 'm', C.snow, { al: 'right' });
      T(c, win, h - 100, 690, 400 * (.6 + .4 * q), 'n', win >= lose ? C.yellow : C.snow, { al: 'right' }); T(c, lose, h + 100, 690, 400 * (.6 + .4 * q), 'n', lose >= win ? C.yellow : C.snow);
      rows.forEach(([k, g, fmt, u], i) => { const y = 860 + i * 160, e = at(p, .15 + i * .08, .5 + i * .08), v = [g(me), g(f)]; c.globalAlpha = e;
        c.font = '900 34px "Noto Sans TC"'; const w = c.measureText(L[k]).width + 52; rr(c, h - w / 2, y - 62, w, 58, 29); c.fillStyle = C.snow; c.fill(); T(c, L[k], h, y - 21, 34, 'b', C.ink, { al: 'center' });
        v.forEach((x, j) => { const good = sc[i] === (j ? -1 : 1), t = fmt(x); T(c, t, j ? W - M : M, y, good ? 112 : 84, 'n', good ? C.yellow : C.snow, { al: j ? 'right' : 'left', max: 330 }); if (u) T(c, u, j ? W - M : M, y + 38, 28, 'm', C.snow, { al: j ? 'right' : 'left' }); }); c.globalAlpha = 1; });
      return foot(c, a, { ...o, name: '' }, C.snow);
    }
    const all = [me, ...F].sort((x, y) => y.vert - x.vert).slice(0, 8), mx = all[0].vert || 1, n = all.length, h = Math.min(330, 1360 / n); bg(c, C.snow); head(c, L.board, C.ink); T(c, L.by, M, 300, 42, 'm', C.ink);
    all.forEach((v, i) => { const y = 370 + i * h, e = at(p, i * .07, i * .07 + .6), w = W - 2 * M - 130, bh = h * .34; T(c, i + 1, M, y + h * .72, h * .62, 'n', v.me ? C.red : C.ink); T(c, (v.name || L.me) + (v.key !== a.key ? '  ' + K.label(v.key) : ''), M + 130, y + h * .3, Math.min(52, h * .27), 'b', C.ink, { max: w - 260 });
      T(c, K.num(v.vert) + ' m', W - M, y + h * .3, Math.min(48, h * .25), 'b', C.ink, { al: 'right' }); c.fillStyle = v.me ? C.red : C.blue; rr(c, M + 130, y + h * .4, Math.max(12, w * v.vert / mx * e), bh, 10); c.fill(); T(c, `${v.days} ${L.d}　${K.x1(v.dist / 1000)} km　${v.top.toFixed(1)} km/h`, M + 130, y + h * .88, Math.min(32, h * .14 + 6), 'm', C.ink, { max: w }); });
    foot(c, a, o, C.ink);
  }
  root.Friends = { draw, encode, decode, summary };
})(globalThis);
