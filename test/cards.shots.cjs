// Contact sheets of the story cards in many situations, for looking at. Writes PNGs to $OUT.
//   OUT=/tmp/sheets node test/cards.shots.cjs                 every sheet
//   ONLY=one,year CARDS=cover,pass LNG=ja P=0.3 TW=520 ...    pick scenarios, cards, language, progress, thumb width
//   GPX=/path/day.gpx ONLY=gpx ...                            a real recording; ENGINE=/path/engine.js tries another engine
//   RIDE=board ...                                            snowboard instead of skis
//   LOOK=pixel ...                                            the pixel look
//   OLD=1 ...                                                 a browser without roundRect
//   CHECK=1 ...                                               no pictures: every sheet in all three languages, listing text that
//                                                             collides, leaves the story safe zone or gets too small; exit code 1 if any
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), env = process.env, OUT = env.OUT || require('os').tmpdir(), pick = k => env[k] ? env[k].split(',') : null;
const FONTS = `<link rel="stylesheet" href="${(fs.readFileSync(path.join(root, 'index.html'), 'utf8') + fs.readFileSync(path.join(root, 'app.js'), 'utf8')).match(/https:\/\/fonts\.googleapis\.com\/css2[^"'`]+/)[0]}">`;
const PAGE = `<!DOCTYPE html><meta charset="utf-8">${FONTS}<body>${['resorts.js', 'japan.js', 'engine.js', 'cards.js', 'pixel.js', 'terrain.js', 'art.js'].map(f => `<script src="${f}"></script>`).join('')}`;

// ---- runs in the page
function lab(gpx, RIDE, LOOK) {
  const S0 = Engine.sample(), TODAY = '2026-12-26', box = {}; for (const l of RESORTS.split('\n')) { const a = l.split('|'); box[a[0]] = [(+a[1] + +a[3]) / 2, (+a[2] + +a[4]) / 2]; }
  let id = 0, seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, add = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  // A sample session moved to another date and ski area, cut to n runs and scaled to the given totals.
  function mk(i, date, place, { n, v, d, top, at = 0, ele = true, name = place, pos } = {}) {
    const s = JSON.parse(JSON.stringify(S0[i % S0.length])), T = s.track; s.date = date; s.id = 'x' + id++; s.t0 = Date.parse(date + 'T00:00:00Z') / 1000; s.t1 = s.t0 + 28800; s.resort = name;
    if (n && n < s.runs.length) { const m = s.runs[n].m; s.runs.length = n; let j = T.findIndex(t => t[3] >= m); while (j > 1 && T[j - 1][4] !== 2) j--; T.length = j; s.lifts = n; }
    const sum = k => s.runs.reduce((a, r) => a + r[k], 0), kv = v ? v / sum('v') : 1, kd = d ? d / sum('d') : 1, ks = top ? top / Math.max(...s.runs.map(r => r.s)) : 1, lo = Math.min(...T.map(t => t[2])), c = pos || box[place];
    if (!c) throw new Error('no such ski area ' + place);
    const mv = p => { p[0] = c[0] + (p[0] - s.lo) * kd; p[1] = c[1] + (p[1] - s.la) * kd; }; T.forEach(t => { mv(t); t[2] = Math.round(lo + (t[2] - lo) * kv); t[3] += at; }); if (s.fast) { s.fast.p.forEach(p => { mv(p); p[2] *= ks; }); s.fast.d *= kd; s.fast.v *= kv; }
    s.runs.forEach(r => { r.v = Math.round(r.v * kv); r.d = Math.round(r.d * kd); r.s = +(r.s * ks).toFixed(1); r.z = Math.round(r.z * kd / ks); r.m += at; }); s.la = c[1]; s.lo = c[0]; s.maxE = Math.max(...T.map(t => t[2]));
    s.vert = sum('v'); s.dist = sum('d'); s.move = sum('z'); s.top = Math.max(...s.runs.map(r => r.s));
    if (!ele) { s.hasEle = false; s.vert = 0; s.runs = []; s.fast = null; s.maxE = null; s.lifts = 0; T.forEach(t => { t[2] = null; t[4] = 0; }); s.dist = Math.round(s.dist * 1.8); }
    return s;
  }
  const HP = '白馬八方尾根', small = { n: 10, v: 1518, d: 8600, top: 21.1 };
  const A25 = ['白馬八方尾根', '野沢温泉スキー場', '栂池高原', '竜王スキーパーク', '苗場スキー場', 'かぐらスキー場', '赤倉観光リゾートスキー場', 'ガーラ湯沢スノーリゾート', 'ニセコユナイテッド', 'ルスツリゾートスキー場', 'キロロリゾート', '札幌国際スキー場', '安比高原スキー場', '網張温泉スキー場', '蔵王温泉スキー場', '星野リゾート 猫魔スキー場', 'グランデコスノーリゾート', 'たざわ湖スキー場', '石打丸山スキー場', 'みやぎ蔵王えぼしリゾート', 'ハンターマウンテン塩原スキー場', 'ホワイトワールド尾瀬岩鞍', 'ダイナランドスキー場', '妙高杉ノ原スキー場', 'びわ湖バレイ スキー場']; // 25 in 12 prefectures
  const long = (n, A = A25) => { let d = '2025-12-06'; const L = []; for (let i = 0; i < n; i++) { L.push(mk(i, d, A[i < A.length ? i : Math.floor(rnd() * rnd() * 7)], { v: 2600 + rnd() * 5200 })); d = add(d, rnd() < .55 ? 1 : 1 + Math.floor(rnd() * 5)); } return L; };
  const years = () => [3, 5, 9, 12, 14, 18, 9, 21, 22, 25, 12].flatMap((n, y) => { let d = `${2016 + y}-12-0${y === 10 ? 1 : 9}`; return Array.from({ length: n }, (_, i) => { const s = mk(i + y, d, A25[Math.floor(rnd() * Math.min(A25.length, 3 + y * 2))]); d = add(d, y === 10 ? 2 : 1 + Math.floor(rnd() * 7)); return s; }); });
  const own = p => S0.filter(s => p(s.date)), agg = (S, key, closed) => Engine.aggregate(S, key, { today: TODAY, closed }), cur = d => d > '2026-07';
  const one = o => mk(20, '2026-12-22', HP, { ...small, ...o });
  // name: [sessions, key, options, season closed by hand]
  const SC = {
    one: () => [[one()], 's2026'],
    two: () => [[mk(20, '2026-12-19', HP), mk(21, '2026-12-20', HP)], 's2026', { name: 'Yan' }],
    three: () => [[mk(6, '2026-12-05', 'かぐらスキー場'), mk(20, '2026-12-19', HP), mk(21, '2026-12-20', '竜王スキーパーク')], 's2026'],
    year: () => [S0, 's2025', { sample: true }],
    sofar: () => [S0, 's2026', { name: 'Yan' }],
    calyear: () => [S0, 'y2026', {}],
    sixty: () => [long(60), 's2025', { name: 'Yan' }],
    life: () => [years(), 'all', { name: '小雪' }],
    abroad: () => [[mk(3, '2026-01-10', 'Zermatt', { pos: [7.72, 45.98] }), mk(4, '2026-01-11', 'Zermatt', { pos: [7.72, 45.98] }), mk(8, '2026-01-13', 'Verbier', { pos: [7.25, 46.08] }), mk(9, '2026-02-20', 'Whistler Blackcomb', { pos: [-122.95, 50.09] })], 's2025', { name: 'Mika' }],
    noele: () => [[mk(3, '2026-01-10', '苗場スキー場', { ele: false }), mk(4, '2026-01-11', '苗場スキー場', { ele: false }), mk(8, '2026-02-13', 'かぐらスキー場', { ele: false }), mk(9, '2026-02-20', HP, { ele: false }), mk(10, '2026-02-21', HP, { ele: false })], 's2025'],
    noele1: () => [[one({ ele: false })], 's2026'],
    single: () => [[one({ n: 1, v: 146, d: 910, top: 24.6 })], 's2026'],
    night: () => [[mk(6, '2026-12-11', '苗場スキー場', { n: 7, at: 480 }), mk(7, '2026-12-18', '苗場スキー場', { n: 6, at: 500 }), mk(8, '2026-12-19', '苗場スキー場', { n: 8, at: 470 }), mk(9, '2026-12-25', 'かぐらスキー場', { n: 5, at: 510 })], 's2026', { name: '夜貓' }],
    worse: () => [[...long(24).map((s, i) => { s.date = add('2024-12-20', i * 3); return s; }), ...own(d => d > '2025-07' && d < '2026-02-08')], 's2025'],
    first: () => [own(d => d > '2025-07' && !cur(d)), 's2025', { name: 'Ken' }],
    names: () => [[mk(6, '2026-12-05', '星野リゾート 猫魔スキー場'), mk(20, '2026-12-19', '小海', { pos: [138.45, 36.03], name: 'シャトレーゼスキーリゾート八ヶ岳' }), mk(21, '2026-12-20', '', { pos: [140.7, 39.1], name: '' }), mk(14, '2026-12-21', '厚沢部町民スキー場（太鼓山スキー場）'), mk(15, '2026-12-22', '', { pos: [138.5, 36.4], name: 'Karuizawa Prince Hotel Snow Resort East' })], 's2026', { name: 'すずきのゆきやまだいすきクラブ会長補佐' }],
    name1: () => [[one({ name: 'シャトレーゼスキーリゾート八ヶ岳' })], 's2026', { name: 'Maximilian Featherst' }],
    noname: () => [[one({ name: '' })], 's2026', { name: 'Yan' }],
    huge: () => { const L = long(60, [...A25, 'ふじてんスノーリゾート', '八甲田国際スキー場', '富良野スキー場']); L.forEach(s => { s.runs.forEach(r => { r.v *= 9; r.d *= 9; }); s.vert *= 9; s.dist *= 9; s.move *= 9; s.top = 128.4; }); return [L, 's2025', { name: 'Yan' }]; },
    tiny: () => [[one({ n: 2, v: 31, d: 412, top: 6.4 })], 's2026'],
    ...(gpx ? { gpx: () => [Engine.sessionsFrom(Engine.parseGPX(gpx)), 's2026'] } : {})
  };
  const type = (a, k) => ({ ...a, type: k, night: .64, medFirst: 512, we: .93, vpd: 5867 });
  const get = n => { seed = 11; const [S, key, o = {}, closed] = SC[n](); return { a: agg(S, key, closed), o }; };
  // Sheets that are not one deck: [stats, card, options, caption]
  const MIX = {
    states: () => { const s1 = SC.one()[0], S = [[s1, 's2026'], [s1, 's2026', 1], [s1, 'y2026'], [S0, 's2025'], [S0, 'y2026'], [S0, 'all']]; return ['cover', 'pass'].flatMap(id => S.map(([s, k, c]) => [agg(s, k, c), id, {}])); },
    types: () => { const a = get('year').a; return ['night', 'early', 'explore', 'home', 'speed', 'grind', 'weekend', 'chill'].map(k => [type(a, k), 'persona', {}]); },
    types1: () => { const a = get('one').a; return ['night', 'early', 'speed', 'grind', 'chill'].flatMap(k => [[type(a, k), 'persona', {}], [type(a, k), 'pass', {}]]); }
  };
  const big = document.createElement('canvas'); big.width = 1080; big.height = 1920; const bc = big.getContext('2d');
  // Boxes of all text drawn on a card, in card pixels
  let ink = []; const ft = bc.fillText; bc.fillText = function (s, x, y) { const m = bc.measureText(s), t = bc.getTransform(); if (s.trim() && bc.globalAlpha > .05) ink.push({ s, x0: t.e + x - m.actualBoundingBoxLeft, x1: t.e + x + m.actualBoundingBoxRight, y0: t.f + y - m.actualBoundingBoxAscent, y1: t.f + y + m.actualBoundingBoxDescent, z: +bc.font.match(/([\d.]+)px/)[1] }); return ft.call(bc, s, x, y); };
  const faults = () => ink.flatMap((a, i) => [
    ...(a.y0 < 160 || a.y1 > 1850 || a.x0 < 40 || a.x1 > 1040 ? [`outside: "${a.s}" ${[a.x0, a.y0, a.x1, a.y1].map(Math.round)}`] : []), ...(a.z < 29 ? [`small: "${a.s}" ${a.z.toFixed(1)} px`] : []),
    ...ink.slice(i + 1).filter(b => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1).map(b => `collide: "${a.s}" / "${b.s}"`)]);
  window.lab = {
    names: [...Object.keys(SC), ...Object.keys(MIX)],
    async sheets(n, { lang, cards, p, tw, per }) {
      let L; if (MIX[n]) L = MIX[n](); else { const { a, o } = get(n); L = Cards.deck(a).map(id => [a, id, o]); }
      if (cards) L = L.filter(x => cards.includes(x[1])); if (p.length > 1) L = L.flatMap(x => p.map(q => [...x, q]));
      for (const a of new Set(L.map(x => x[0]))) await Cards.fonts(a, { lang, look: LOOK, name: '', ...L.find(x => x[0] === a)[2] });
      if (!tw) return { bad: L.flatMap(([a, id, o, q]) => { ink = []; Cards.draw(bc, id, a, q == null ? p[0] : q, { lang, ride: RIDE, look: LOOK, name: '', sample: false, ...o }); if (LOOK === 'pixel') ink = Pixel.boxes().filter(b => b.a > .05); const F = {}; for (const f of new Set(faults())) (F[f.split(':')[0]] = F[f.split(':')[0]] || []).push(f); return Object.values(F).map(b => `${id}${q == null ? '' : ' at ' + q} ${b.slice(0, 3).join(', ')}${b.length > 3 ? ` and ${b.length - 3} more` : ''}`); }) };
      const out = [], th = Math.round(tw * 16 / 9), g = 8; for (let i = 0; i < L.length; i += per) {
        const Q = L.slice(i, i + per), cols = Math.min(Q.length, Math.max(1, Math.floor(1864 / (tw + g)))), c = document.createElement('canvas'); c.width = cols * (tw + g) + g; c.height = Math.ceil(Q.length / cols) * (th + g) + g; const x = c.getContext('2d'); x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
        Q.forEach(([a, id, o, q], j) => { Cards.draw(bc, id, a, q == null ? p[0] : q, { lang, ride: RIDE, look: LOOK, name: '', sample: false, ...o }); x.drawImage(big, g + j % cols * (tw + g), g + Math.floor(j / cols) * (th + g), tw, th); }); out.push(c.toDataURL('image/png'));
      }
      return { out, n: L.length, ids: L.map(x => x[1]).join(' ') };
    }
  };

}

(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/favicon/.test(m.text()) && errs.push(m.text()));
  await p.route('http://cards.test/**', r => { const f = new URL(r.request().url()).pathname; r.fulfill(f === '/' ? { body: PAGE, contentType: 'text/html;charset=utf-8' } : f === '/favicon.ico' ? { status: 204 } : { body: fs.readFileSync(f === '/engine.js' && env.ENGINE || path.join(root, f)), contentType: 'text/javascript;charset=utf-8' }); });
  if (env.OLD) await p.addInitScript(() => { delete CanvasRenderingContext2D.prototype.roundRect; }); await p.goto('http://cards.test/'); await p.evaluate(`(${lab})(${JSON.stringify(env.GPX ? fs.readFileSync(env.GPX, 'utf8') : '')}, ${JSON.stringify(env.RIDE || 'ski')}, ${JSON.stringify(env.LOOK || '')})`);
  const names = pick('ONLY') || await p.evaluate(() => window.lab.names), P = (pick('P') || ['1']).map(Number), tw = +env.TW || 300, per = +env.PER || (tw > 460 ? 3 : tw > 360 ? 8 : 12); let k = 0;
  if (env.CHECK) { let bad = 0; for (const n of names) for (const lang of pick('LNG') || ['zh', 'ja', 'en']) { const r = await p.evaluate(([n, o]) => window.lab.sheets(n, o), [n, { lang, cards: pick('CARDS'), p: P, tw: 0, per: 1 }]); r.bad.forEach(f => { bad++; console.log(n, lang, f); }); } if (bad) errs.push(bad + ' faults'); else console.log('no faults'); }
  else for (const n of names) { const lang = env.LNG || ['zh', 'ja', 'en'][k++ % 3], r = await p.evaluate(([n, o]) => window.lab.sheets(n, o), [n, { lang, cards: pick('CARDS'), p: P, tw, per }]); r.out.forEach((u, i) => fs.writeFileSync(path.join(OUT, `${n}-${lang}${P.length > 1 || P[0] === 1 ? '' : '-p' + P[0]}${r.out.length > 1 ? '-' + (i + 1) : ''}.png`), Buffer.from(u.split(',')[1], 'base64'))); console.log(n, lang, r.n, r.ids); }
  await b.close(); if (errs.length) { console.error([...new Set(errs)].join('\n')); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
