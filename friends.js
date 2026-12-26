// Compare with friends without a server: a season's totals are packed into a short code that travels in a link (after the
// #, so no server ever receives it) or as plain text. Only a name and totals go in: no dates, no tracks, no places.
(function (root) {
  const AB = 'abcdefghijklmnopqrstuvwxyz234567', V = 1, TYPES = ['chill', 'night', 'early', 'explore', 'home', 'speed', 'grind', 'weekend'];
  const cut = (s, n) => [...String(s || '')].slice(0, n).join(''), check = (b, n) => { let c = 7; for (let i = 0; i < n; i++) c = (c * 31 + b[i]) % 65521; return c; };

  function encode(o) {
    const b = [], u = n => { n = Math.max(0, Math.round(n || 0)); while (n > 127) { b.push(n % 128 + 128); n = Math.floor(n / 128); } b.push(n); }, name = new TextEncoder().encode(cut(o.name, 20));
    u(V); u('sya'.indexOf(o.key[0])); u(o.key === 'all' ? 0 : +o.key.slice(1) - 1900); u(name.length); b.push(...name);
    for (const n of [o.days, o.runs, o.vert, o.dist / 100, o.top * 10, o.areas, Math.max(0, TYPES.indexOf(o.type))]) u(n);
    const c = check(b, b.length); b.push(c >> 8, c & 255);
    let s = '', acc = 0, n = 0; for (const x of b) { acc = acc << 8 | x; n += 8; while (n >= 5) { n -= 5; s += AB[acc >> n & 31]; } acc &= (1 << n) - 1; }
    return n ? s + AB[acc << 5 - n & 31] : s;
  }

  function read(s) {
    const b = []; let acc = 0, n = 0, p = 0; for (const ch of s) { acc = acc << 5 | AB.indexOf(ch); n += 5; if (n >= 8) { n -= 8; b.push(acc >> n & 255); acc &= (1 << n) - 1; } }
    const e = b.length - 2; if (e < 11 || check(b, e) !== b[e] * 256 + b[e + 1]) return null; b.length = e;
    const u = () => { let v = 0, k = 1, x; do { x = b[p++]; if (x === undefined || k > 2 ** 35) throw 0; v += (x & 127) * k; k *= 128; } while (x > 127); return v; };
    try {
      if (u() !== V) return null; const kind = 'sya'[u()], y = u() + 1900, l = u(), o = { key: kind === 'a' ? 'all' : kind + y, name: cut(new TextDecoder().decode(new Uint8Array(b.slice(p, p + l))), 20) }; p += l;
      o.days = u(); o.runs = u(); o.vert = u(); o.dist = u() * 100; o.top = u() / 10; o.areas = u(); o.type = TYPES[u()] || TYPES[0]; o.code = s;
      return kind && p === b.length && o.days && o.days < 2e4 && o.top < 250 ? o : null;
    } catch { return null; }
  }
  // Finds the code in whatever was pasted: the code itself, a link, or a whole message. Null when there is none or it is damaged.
  const decode = text => { for (const m of String(text || '').matchAll(/r-([a-z2-7]{20,200})/gi)) { const o = read(m[1].toLowerCase()); if (o) return o; } return null; };
  // stats from Engine.aggregate -> what encode() takes
  const summary = (a, name) => ({ key: a.key, name, days: a.days, runs: a.runs, vert: a.vert, dist: a.dist, top: a.top, areas: a.resorts.length, type: a.type });

  const TX = {
    zh: { me: '我', pal: '雪友', board: '雪友排行', by: '照累積落差排', lead: '項領先', d: '天', days: '天數', runs: '趟數', vert: '累積落差', dist: '滑行距離', top: '最高時速', areas: '雪場' },
    ja: { me: '自分', pal: '仲間', board: '仲間内ランキング', by: '累積標高差の順', lead: '勝', d: '日', days: '日数', runs: '本数', vert: '標高差', dist: '滑走距離', top: '最高速度', areas: 'スキー場' },
    en: { me: 'Me', pal: 'Friend', board: 'Who skied most', by: 'By total vertical', lead: 'ahead', d: 'days', days: 'Days', runs: 'Runs', vert: 'Vertical', dist: 'Distance', top: 'Top speed', areas: 'Ski areas' }
  };
  // The card. One friend: head to head, the better figure of each row in yellow. Several: a ranking by vertical.
  function draw(c, a, p, o) {
    const K = root.Cards, { T, bg, rr, head, foot, at, C, M, wide } = K.kit, W = K.W, L = TX[o.lang] || TX.en, me = { ...summary(a, o.name), me: true }, ele = a.vert > 0;
    if (a.friends.length === 1) {
      const f = a.friends[0], q = at(p, 0, .55), h = W / 2, side = 100, X = [M, W - M], AL = ['left', 'right'];
      const rows = [['days', K.num], ele && ['runs', K.num], ele && ['vert', K.num, 'm'], ['dist', v => K.x1(v / 1000), 'km'], ['top', v => v.toFixed(1), 'km/h'], ['areas', K.num]].filter(Boolean);
      const val = s => +s.replace(/,/g, ''), R = rows.map(([k, fmt, u]) => { const s = [fmt(me[k]), fmt(f[k])]; return { k, u, s, win: Math.sign(val(s[0]) - val(s[1])) }; }), n = [1, -1].map(w => R.filter(r => r.win === w).length);
      bg(c, C.blue); c.fillStyle = C.red; c.beginPath(); c.moveTo(h + side + (1 - q) * 700, 0); c.lineTo(W, 0); c.lineTo(W, K.H); c.lineTo(h - side + (1 - q) * 700, K.H); c.fill();
      [me, f].forEach((v, i) => {
        T(c, v.name || (i ? L.pal : L.me), X[i], 236, 68, 'b', C.snow, { al: AL[i], max: i ? h - M - 130 : h - M - 10 }); T(c, K.TX[o.lang].type[v.type][0], X[i], 300, 38, 'm', C.snow, { al: AL[i], max: i ? h - M - 120 : h - M - 10 });
        const col = n[i] >= n[1 - i] ? C.yellow : C.snow, w = wide(c, L.lead, 38, 'b'), z = 330, d = T(c, Math.round(n[i] * q), i ? h + 96 : h - 96 - w - 14, 660, z, 'n', col, { al: i ? 'left' : 'right' }); T(c, L.lead, i ? h + 96 + d + 14 : h - 96 - w, 660, 38, 'b', col);
      });
      const g = 930 / rows.length; R.forEach((r, i) => {
        const y = 850 + i * g; c.globalAlpha = at(p, .15 + i * .07, .5 + i * .07); const w = wide(c, L[r.k], 36, 'b') + 52; rr(c, h - w / 2, y - 64, w, 62, 31, C.snow); T(c, L[r.k], h, y - 20, 36, 'b', C.ink, { al: 'center' });
        r.s.forEach((s, j) => { const good = r.win === (j ? -1 : 1), uw = r.u ? wide(c, r.u, 32, 'b') + 12 : 0, max = h - M - 40 - w / 2 - uw, x = j ? X[1] - uw : M, d = T(c, s, x, y, good ? 116 : 88, 'n', good ? C.yellow : C.snow, { al: AL[j], max }); if (r.u) T(c, r.u, j ? X[1] : M + d + 12, y, 32, 'b', good ? C.yellow : C.snow, { al: AL[j] }); }); c.globalAlpha = 1;
      });
      return foot(c, a, { ...o, name: '' }, C.snow);
    }
    const by = v => ele ? v.vert : v.dist, all = [me, ...a.friends].sort((x, y) => by(y) - by(x)), at8 = all.indexOf(me) > 7 ? [...all.slice(0, 7), me] : all.slice(0, 8), mx = by(all[0]) || 1, n = at8.length, h = Math.min(330, 1390 / n);
    bg(c, C.snow); head(c, L.board, C.ink, ele && L.by);
    at8.forEach((v, i) => {
      const y = 372 + i * h, e = at(p, i * .07, i * .07 + .6), x = M + 130, w = W - M - x, z = Math.min(56, h * .27), amount = ele ? K.num(v.vert) + ' m' : K.x1(v.dist / 1000) + ' km', aw = wide(c, amount, z, 'b');
      T(c, all.indexOf(v) + 1, M, y + h * .68, Math.min(170, h * .6), 'n', v.me ? C.red : C.ink, { max: 108 }); T(c, v.name || (v.me ? L.me : L.pal), x, y + z * 1.05, z, 'b', C.ink, { max: w - aw - 40 }); T(c, amount, W - M, y + z * 1.05, z, 'b', C.ink, { al: 'right' });
      rr(c, x, y + h * .38, Math.max(14, w * by(v) / mx * e), h * .32, 12, v.me ? C.red : C.blue); T(c, `${K.num(v.days)} ${L.d}　${ele ? K.x1(v.dist / 1000) + ' km　' : ''}${v.top.toFixed(1)} km/h`, x, y + h * .7 + Math.min(46, h * .2), Math.min(36, h * .16 + 6), 'm', C.ink, { max: w });
    });
    foot(c, a, { ...o, name: '' }, C.ink);
  }
  root.Friends = { encode, decode, summary, draw };
})(globalThis);
