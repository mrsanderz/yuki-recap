// Story cards, 1080 x 1920. draw(ctx, stats, p, opt): p runs 0..1 for the entrance; p = 1 is the exported frame.
(function (root) {
  const W = 1080, H = 1920, M = 84;
  const C = { blue: '#1238d8', ink: '#0b1026', snow: '#ffffff', red: '#ff3b1d', yellow: '#ffd91a', pink: '#ffb8cf', ice: '#a9e2ff' };
  const TX = {
    zh: {
      year: y => y + ' 年', season: '雪季', recap: '滑雪回顧', unit: '公尺', so: '進行中', fin: '封板', sr: '雪季回顧', life: '生涯滑雪回顧', days: '滑雪天數', runs: '趟數', dist: '滑行距離', vert: '累積落差', day: '天', run: '趟', sample: '示範資料',
      cover: n => `${n} 天，每一天都是一道稜線`, vh: '你一共往下滑了', dh: '你一共滑了', fuji: x => `等於從富士山頂滑到海平面 ${x} 次`, t101: x => `等於 ${x} 座台北 101`, around: (x, a, b) => a ? `等於${a}到${b}的直線距離 ${x} 倍` : `等於繞山手線 ${x} 圈`, places: [['台北', '高雄', 297], ['東京', '大阪', 397], ['東京', '福岡', 883], ['札幌', '那霸', 2244]], mapH: n => `點亮了 ${n} 個都道府縣`, mapS: n => `每一個點都是一座去過的雪場，共 ${n} 座`, abroad: n => `海外 ${n} 座`, cmpH: '跟上一季比', cmpY: '跟去年比', same: '和前一期同一天為止相比', whole: '和前一期整段相比', seaH: '每一季的滑雪天數',
      resH: n => n > 1 ? `你去了 ${n} 座雪場` : '你的唯一主場', more: n => `還有 ${n} 座`, unk: '未命名雪場', calH: '這些日子你在雪上', streak: '最長連滑', busy: '最瘋的月份', less: '落差少', most: '多',
      spH: '最快的那一刻', spS: '線條越粗，速度越快', bdH: '最猛的一天', up: '搭纜車', down: '滑行', clH: '你都幾點在滑', clS: '每根長條是半小時內出發的趟數', first: '最早第一趟', peak: '最常出發', tyH: '你是', longest: '最長一趟', top: '最高時速', high: '最高點', resorts: '雪場', time: '滑行時間', hr: '小時', pass: '雪季通行證', fav: '主場', mon: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'], wd: ['日', '一', '二', '三', '四', '五', '六'],
      type: { night: ['夜滑住民', a => `${Math.round(a.night * 100)}% 的趟數在傍晚五點後出發`], early: ['首班纜車員', a => `通常 ${hm(a.medFirst)} 就滑下第一趟`], explore: ['雪場收藏家', a => `${a.days} 天跑了 ${a.resorts.length} 座雪場`], home: ['主場駐村者', a => `${a.days} 天裡有 ${a.resorts[0].days} 天都在同一座山`], speed: ['直線信徒', a => `最高時速衝到 ${a.top.toFixed(1)} km/h`], grind: ['纜車回本王', a => `平均每天滑掉 ${num(a.vpd)} 公尺落差`], weekend: ['週末逃跑者', a => `${Math.round(a.we * 100)}% 的滑雪日是週末`], chill: ['悠哉享雪派', a => `${a.days} 天，照自己的步調滑`] }
    },
    ja: {
      year: y => y + '年', season: 'シーズン', recap: '滑走ふりかえり', unit: 'メートル', so: '進行中', fin: 'シーズンアウト', sr: 'シーズンふりかえり', life: '通算ふりかえり', days: '滑走日数', runs: '本数', dist: '滑走距離', vert: '累積標高差', day: '日', run: '本', sample: 'サンプル',
      cover: n => `${n}日分の滑走が、そのまま稜線に`, vh: '滑り降りた標高差', dh: '滑った距離', fuji: x => `富士山の頂上から海まで ${x}回分`, t101: x => `東京タワー ${x}本分`, around: (x, a, b) => a ? `${a}〜${b}の直線距離の${x}倍` : `山手線 ${x}周分`, places: [['東京', '名古屋', 259], ['東京', '大阪', 397], ['東京', '福岡', 883], ['札幌', '那覇', 2244]], mapH: n => `${n}都道府県を制覇`, mapS: n => `点は訪れたスキー場、全${n}か所`, abroad: n => `海外 ${n}か所`, cmpH: '昨シーズンと比べて', cmpY: '去年と比べて', same: '前の期間の同じ日までと比較', whole: '前の期間全体と比較', seaH: 'シーズン別の滑走日数',
      resH: n => n > 1 ? `${n}か所のゲレンデへ` : 'ホームゲレンデ一筋', more: n => `ほか${n}か所`, unk: '名称未設定', calH: '雪の上にいた日', streak: '最長連続', busy: 'いちばん滑った月', less: '標高差 小', most: '大',
      spH: 'いちばん速かった瞬間', spS: '線が太いほど速い', bdH: 'いちばん滑った日', up: 'リフト', down: '滑走', clH: '滑り出した時刻', clS: '棒は30分ごとの本数', first: '最速の1本目', peak: 'ピーク', tyH: 'あなたは', longest: '最長の1本', top: '最高速度', high: '最高地点', resorts: 'スキー場', time: '滑走時間', hr: '時間', pass: 'シーズンパス', fav: 'ホーム', mon: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'], wd: ['日', '月', '火', '水', '木', '金', '土'],
      type: { night: ['ナイター族', a => `${Math.round(a.night * 100)}%が17時以降の滑走`], early: ['始発リフト番長', a => `1本目はだいたい ${hm(a.medFirst)}`], explore: ['ゲレンデ収集家', a => `${a.days}日で${a.resorts.length}か所を制覇`], home: ['ホームの住人', a => `${a.days}日のうち${a.resorts[0].days}日が同じ山`], speed: ['直滑降の使者', a => `最高速度 ${a.top.toFixed(1)} km/h`], grind: ['リフト券の鬼', a => `1日平均 ${num(a.vpd)} m 滑走`], weekend: ['週末エスケーパー', a => `滑走日の${Math.round(a.we * 100)}%が週末`], chill: ['のんびり雪派', a => `${a.days}日、自分のペースで`] }
    },
    en: {
      recap: 'on snow', unit: 'metres', so: 'SO FAR', fin: 'FINAL', life: 'All my days on snow', days: 'Days', runs: 'Runs', dist: 'Distance', vert: 'Vertical', day: '', run: '', sample: 'SAMPLE',
      cover: n => `${n} days, each one a ridge line`, vh: 'You skied down', dh: 'You covered', fuji: x => `${x} times from Mt. Fuji's summit to the sea`, t101: x => `${x} Tokyo Towers stacked up`, around: (x, a, b) => a ? `${x} times ${a} to ${b}, as the crow flies` : `${x} laps of Tokyo's Yamanote line`, places: [['Tokyo', 'Nagoya', 259], ['Tokyo', 'Osaka', 397], ['Tokyo', 'Fukuoka', 883], ['Sapporo', 'Naha', 2244]],
      mapH: n => n > 1 ? `${n} prefectures lit up` : 'One prefecture lit up', mapS: n => n > 1 ? `Every dot is a ski area you visited, ${n} in all` : 'The dot is your ski area', abroad: n => `${n} abroad`, cmpH: 'Against last season', cmpY: 'Against last year', same: 'Up to the same date in the period before', whole: 'Against the whole period before', seaH: 'Days by season',
      resH: n => n > 1 ? `You visited ${n} ski areas` : 'Your one and only', more: n => `and ${n} more`, unk: 'Unnamed ski area', calH: 'Your days on snow', streak: 'Best streak', busy: 'Busiest month', less: 'less vertical', most: 'more', spH: 'Your fastest moment', spS: 'The thicker the line, the faster', bdH: 'Your biggest day', up: 'Lift', down: 'Skiing', clH: 'When you drop in', clS: 'Runs started in each half hour', first: 'Earliest first run', peak: 'Peak', tyH: 'You are', longest: 'Longest run', top: 'Top speed', high: 'Highest point', resorts: 'Ski areas', time: 'Time skiing', hr: 'h', pass: 'Season pass', fav: 'Home mountain', mon: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      type: { night: ['The Night Rider', a => `${Math.round(a.night * 100)}% of runs started after 5 pm`], early: ['First Chair', a => `First run usually by ${hm(a.medFirst)}`], explore: ['The Collector', a => `${a.resorts.length} ski areas in ${a.days} days`], home: ['The Local', a => `${a.resorts[0].days} of ${a.days} days on one mountain`], speed: ['Straightliner', a => `Topped out at ${a.top.toFixed(1)} km/h`], grind: ['Lift Pass Hero', a => `${num(a.vpd)} m of vertical a day`], weekend: ['Weekend Escapee', a => `${Math.round(a.we * 100)}% of days were weekends`], chill: ['Easy Rider', a => `${a.days} days at your own pace`] }
    }
  };
  const num = x => Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, ',');
  const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
  const x1 = x => x >= 20 ? num(x) : x.toFixed(1);
  const ease = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3, at = (p, a, b) => ease((p - a) / (b - a));
  const short = n => n.length > 6 ? n.replace(/(スノーリゾート|リゾートスキー場|スキーリゾート|温泉スキー場|高原スキー場|スキー場)$/, m => m.startsWith('温泉') ? '温泉' : m.startsWith('高原') ? '高原' : '') || n : n;
  const two = y => String(y % 100).padStart(2, '0'), label = k => k === 'all' ? 'ALL' : k[0] === 'y' ? k.slice(1) : two(+k.slice(1)) + '/' + two(+k.slice(1) + 1);
  const named = (o, L, s) => o.name ? (lang === 'zh' ? `${o.name} 的${s}` : lang === 'ja' ? `${o.name}の${s}` : `${o.name} ${s}`) : s;
  const title = (a, L) => a.key === 'all' ? L.life : lang === 'en' ? (a.key[0] === 's' ? 'Season ' : 'Year ') + L.recap : (a.key[0] === 's' ? L.sr : L.recap);

  let rec = null, lang = 'zh';
  const fam = k => k === 'n' ? '400 SZpx Anton, "Noto Sans TC", sans-serif' : (k === 'b' ? '900' : '500') + (lang === 'ja' ? ' SZpx "Noto Sans JP", "Noto Sans TC", sans-serif' : ' SZpx "Noto Sans TC", "Noto Sans JP", sans-serif');
  // T draws one line; max shrinks it to fit. Returns the drawn width.
  function T(c, s, x, y, z, k, col, o = {}) {
    s = String(s); const f = fam(k); if (rec) { rec[f] = (rec[f] || '') + s; }
    c.font = f.replace('SZ', z); let w = c.measureText(s).width;
    if (o.max && w > o.max) { z *= o.max / w; c.font = f.replace('SZ', z); w = c.measureText(s).width; }
    c.fillStyle = col; c.textAlign = o.al || 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); return w;
  }
  const bg = (c, col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  function foot(c, a, o, col) {
    const L = TX[lang]; T(c, (o.name ? o.name + '  ' : '') + (a.key === 'all' ? L.life : label(a.key) + ' ' + title(a, L)), M, H - 84, 34, 'b', col, { max: 640 });
    T(c, o.sample ? L.sample : 'YUKI RECAP', W - M, H - 84, 34, 'b', col, { al: 'right' });
  }
  const head = (c, s, col, y = 220) => T(c, s, M, y, 76, 'b', col, { max: W - 2 * M });
  function stat(c, x, y, l, v, u, col, z = 104, max = 400) {
    T(c, l, x, y, 34, 'm', col); const k = c.globalAlpha; T(c, v, x, y + z * 1.12, z, 'n', col, { max });
    c.font = fam('n').replace('SZ', z); const w = Math.min(max, c.measureText(v).width); if (u) T(c, u, x + w + 12, y + z * 1.12, 40, 'b', col); c.globalAlpha = k;
  }
  // Project lon/lat into a box, north up, equal scale.
  function fit(P, x, y, w, h) {
    let a = 1e9, b = -1e9, q = 1e9, r = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); q = Math.min(q, p[1]); r = Math.max(r, p[1]); }
    const k = Math.cos((q + r) / 2 * Math.PI / 180), s = Math.min(w / Math.max(1e-6, (b - a) * k), h / Math.max(1e-6, r - q));
    return p => [x + w / 2 + (p[0] - (a + b) / 2) * k * s, y + h / 2 - (p[1] - (q + r) / 2) * s];
  }
  // Elevation profile of a session, evenly resampled to n points in 0..1
  function prof(s, n) {
    if (!s.hasEle) return null; let sh = 0; const t = s.track.map((q, i, A) => { if (i) sh += Math.max(0, q[3] - A[i - 1][3] - 3); return [0, 0, q[2], q[3] - sh]; }); // breaks shrink to 3 min
    let lo = 1e9, hi = -1e9; for (const q of t) { lo = Math.min(lo, q[2]); hi = Math.max(hi, q[2]); }
    const o = [], a = t[0][3], b = t[t.length - 1][3]; for (let i = 0, j = 0; i < n; i++) { const m = a + (b - a) * i / (n - 1); while (j < t.length - 2 && t[j + 1][3] < m) j++; const u = t[j], v = t[j + 1] || u, f = v[3] > u[3] ? (m - u[3]) / (v[3] - u[3]) : 0; o.push((u[2] + (v[2] - u[2]) * Math.min(1, Math.max(0, f)) - lo) / (hi - lo || 1)); }
    return o;
  }

  function cover(c, a, p, o) {
    const L = TX[lang]; bg(c, C.blue);
    const S = a.S.filter(s => s.hasEle).slice(-34), n = S.length, big = Math.max(...S.map(s => s.vert), 1), hh = n > 1 ? Math.min(420, 190 + 900 / n) : 700, y1 = H - 210, y0 = 790 + hh * (n ? 0.45 + 0.55 * S[0].vert / big : 0);
    // Each ridge is one real day's elevation profile; height follows that day's vertical.
    S.forEach((s, i) => {
      const q = at(p, i / n * 0.6, i / n * 0.6 + 0.4), P = prof(s, 220), y = n > 1 ? y0 + (y1 - y0) * i / (n - 1) : y1, h = hh * (0.45 + 0.55 * s.vert / big) * q, best = s === a.best.L[0];
      c.beginPath(); P.forEach((v, j) => { const u = j / 219, e = Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** 0.45; c[j ? 'lineTo' : 'moveTo'](u * (W + 40) - 20, y - v * e * h); });
      c.lineWidth = best ? 9 : 5; c.lineJoin = 'round'; const path = new Path2D(); P.forEach((v, j) => { const u = j / 219, e = Math.sin(Math.PI * u) ** 0.45; path[j ? 'lineTo' : 'moveTo'](u * (W + 40) - 20, y - v * e * h); });
      const f = new Path2D(path); f.lineTo(W + 20, H); f.lineTo(-20, H); f.closePath(); c.fillStyle = best ? C.red : C.blue; c.fill(f); c.strokeStyle = C.snow; c.stroke(path);
      if (best) { c.save(); c.clip(f); c.fillStyle = C.red; c.fillRect(0, y, W, 6); c.restore(); }
    });
    if (!n) { const P = a.S.flatMap(s => s.track), pr = fit(a.topS.track, M, 900, W - 2 * M, 760); c.strokeStyle = C.snow; c.lineWidth = 6; c.beginPath(); a.topS.track.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...pr(q))); c.stroke(); }
    c.fillStyle = C.blue; c.fillRect(0, H - 190, W, 190);
    T(c, named(o, L, title(a, L)), M, 210, 76, 'b', C.snow, { max: W - 2 * M });
    T(c, label(a.key), M - 6, 640, 400, 'n', C.snow, { max: W - 2 * M });
    T(c, L.cover(a.days), M, 730, 42, 'm', C.snow, { max: W - 2 * M });
    if (a.open || a.closed) { c.font = fam('b').replace('SZ', 34); const s = a.open ? L.so : L.fin, w = c.measureText(s).width; rr(c, M, 72, w + 48, 60, 30); c.fillStyle = a.open ? C.yellow : C.red; c.fill(); T(c, s, M + 24, 114, 34, 'b', a.open ? C.ink : C.snow); } foot(c, a, { ...o, name: '' }, C.snow);
  }

  function fujiShape(x, y, w, h) { const f = new Path2D(); f.moveTo(x, y + h); f.bezierCurveTo(x + w * 0.25, y + h * 0.8, x + w * 0.36, y + h * 0.35, x + w * 0.43, y); f.lineTo(x + w * 0.47, y + h * 0.02); f.lineTo(x + w * 0.52, y); f.lineTo(x + w * 0.57, y + h * 0.015); f.bezierCurveTo(x + w * 0.64, y + h * 0.35, x + w * 0.75, y + h * 0.8, x + w, y + h); f.closePath(); return f; }
  function fuji(c, x, y, w, h, base, shade) {
    const f = fujiShape(x, y, w, h); c.save(); c.fillStyle = base; c.fill(f); c.clip(f);
    c.fillStyle = shade; c.beginPath(); c.moveTo(x + w * 0.52, y); c.bezierCurveTo(x + w * 0.5, y + h * 0.4, x + w * 0.62, y + h * 0.7, x + w * 0.58, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w, y); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y); const z = [[.3, .36], [.37, .28], [.4, .42], [.45, .3], [.49, .47], [.53, .3], [.58, .41], [.62, .27], [.7, .37]]; c.lineTo(x + w * 0.2, y + h * 0.4); for (const [u, v] of z) c.lineTo(x + w * u, y + h * v); c.lineTo(x + w, y); c.fill();
    c.globalAlpha = 0.16; c.fillStyle = shade; c.beginPath(); c.moveTo(x + w * 0.52, y); c.lineTo(x + w * 0.53, y + h * 0.3); c.lineTo(x + w * 0.58, y + h * 0.41); c.lineTo(x + w * 0.62, y + h * 0.27); c.lineTo(x + w * 0.7, y + h * 0.37); c.lineTo(x + w, y); c.fill(); c.restore();
  }
  function vertical(c, a, p, o) {
    const L = TX[lang], q = at(p, 0, 0.8); bg(c, C.ice);
    head(c, L.vh, C.ink); T(c, num(a.vert * q), M - 4, 600, 340, 'n', C.ink, { max: W - 2 * M }); T(c, L.unit, M, 680, 54, 'b', C.ink);
    const f = a.vert / 3776; T(c, f >= 1 ? L.fuji(x1(f)) : L.t101(x1(a.vert / (lang === 'zh' ? 508 : 333))), M, 780, 46, 'm', C.ink, { max: W - 2 * M });
    // sun, big Fuji, then a tally: one small Fuji per 3,776 m
    c.fillStyle = C.red; c.beginPath(); c.arc(800, 1010 + 60 * (1 - q), 128, 0, 7); c.fill();
    fuji(c, -160, 960 + 240 * (1 - q), 1400, 620, C.blue, '#0c2796'); c.fillStyle = '#0c2796'; c.fillRect(0, 1570, W, 350);
    if (f >= 1) {
      const N = Math.min(40, Math.ceil(f)), row = N > 20 ? 20 : N > 10 ? N : 10, gw = (W - 2 * M) / row, y = N > 20 ? 1600 : 1635; for (let i = 0; i < N; i++) { const part = Math.min(1, f - i), x = M + (i % row) * gw, yy = y + Math.floor(i / row) * (gw * 0.6 + 20); c.save(); c.globalAlpha = 0.3; c.fillStyle = C.ice; c.fill(fujiShape(x, yy, gw * 0.92, gw * 0.55)); c.globalAlpha = 1; c.beginPath(); c.rect(x, yy, gw * 0.92 * part, 200); c.clip(); c.fillStyle = C.snow; if (at(p, i / N * .7, i / N * .7 + .3) > .5) c.fill(fujiShape(x, yy, gw * 0.92, gw * 0.55)); c.restore(); }
    }
    foot(c, a, o, C.snow);
  }
  function distance(c, a, p, o) {
    const L = TX[lang], q = at(p, 0, 0.8), km = a.dist / 1000; bg(c, C.snow); head(c, L.dh, C.ink);
    T(c, km >= 1000 ? num(km * q) : (km * q).toFixed(1), M - 4, 600, 340, 'n', C.ink, { max: W - 2 * M }); T(c, 'km', M, 690, 60, 'b', C.ink);
    const d = L.places.filter(x => km >= x[2]).pop(); T(c, d ? L.around((km / d[2]).toFixed(1), d[0], d[1]) : L.around((km / 34.5).toFixed(1)), M, 780, 46, 'm', C.ink, { max: W - 2 * M });
    // every ski day laid end to end: one snaking line, red where you skied most
    c.fillStyle = C.red; c.fillRect(0, 880, W, 1040); const n = a.byDay.length, tot = a.dist, rows = 6, rh = 118, x0 = M + 40, x1_ = W - M - 40, seg = x1_ - x0, len = rows * seg, pos = u => { const v = Math.min(u, len - .01), r = Math.floor(v / seg), f = v - r * seg; return [r % 2 ? x1_ - f : x0 + f, 990 + r * rh]; };
    c.lineCap = 'butt'; let acc = 0; a.byDay.forEach((dd, i) => { const s0 = acc / tot * len, s1 = (acc += dd.dist) / tot * len, e = Math.min(s1, len * q), best = dd === a.byDay.reduce((x, y) => y.dist > x.dist ? y : x); if (e <= s0) return; c.strokeStyle = best ? C.yellow : i % 2 ? '#ffd3cb' : C.snow; c.lineWidth = 44; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pos(s0)); for (let r = Math.floor(s0 / seg) + 1; r * seg < e; r++) { const right = r % 2, x = right ? x1_ : x0, y = 990 + (r - 1) * rh; c.lineTo(x, y); c.arc(x, y + rh / 2, rh / 2, -Math.PI / 2, Math.PI / 2, !right); } c.lineTo(...pos(e)); c.stroke(); });
    const B = a.byDay.reduce((x, y) => y.dist > x.dist ? y : x); c.fillStyle = C.yellow; c.beginPath(); c.arc(M + 18, 1741, 18, 0, 7); c.fill(); T(c, `${dt(B.date)}　${x1(B.dist / 1000)} km`, M + 56, 1756, 44, 'b', C.snow); foot(c, a, o, C.snow);
  }

  function map(c, a, p, o) {
    const L = TX[lang], got = Object.keys(a.prefs), sea = '#0c2796'; bg(c, sea); head(c, L.mapH(got.length), C.snow); T(c, L.mapS(a.points.length - a.abroad), M, 300, 42, 'm', C.ice, { max: W - 2 * M });
    // equirectangular at 37 N, Hokkaido to Kyushu; Okinawa has no ski areas and is left off
    const k = Math.cos(37 * Math.PI / 180), sc = 1.02 * (W - 80) / ((14590 - 12930) * k), X = x => 46 + (x - 12930) * k * sc, Y = y => 400 + (4560 - y) * sc;
    c.lineJoin = 'round'; for (const lit of [0, 1]) for (const [n, , R] of root.JAPAN) { const i = got.indexOf(n); if ((i >= 0) !== !!lit || n === '沖縄県') continue; const q = lit ? at(p, i / got.length * .6, i / got.length * .6 + .3) : 0; c.beginPath(); for (const r of R) { if (r[1] < 3080) continue; for (let j = 0; j < r.length; j += 2) c[j ? 'lineTo' : 'moveTo'](X(r[j]), Y(r[j + 1])); c.closePath(); } c.fillStyle = '#4a68ea'; c.fill(); if (q) { c.globalAlpha = q; c.fillStyle = C.yellow; c.fill(); c.globalAlpha = 1; } c.strokeStyle = sea; c.lineWidth = 3; c.stroke(); }
    const q = at(p, .5, 1); for (const [lo, la] of a.points) if (lo > 128 && lo < 146 && la > 30) { c.fillStyle = C.red; c.strokeStyle = C.snow; c.lineWidth = 4; c.beginPath(); c.arc(X(lo * 100), Y(la * 100), 13 * q, 0, 7); c.fill(); if (q > .1) c.stroke(); }
    const E = lang === 'en' ? n => root.JAPAN.find(x => x[0] === n)[1] : n => n.replace(/[県府]$|(?<=東京)都$/, ''), all = got.sort((x, y) => a.prefs[y].length - a.prefs[x].length).map(E); if (a.abroad) all.push(L.abroad(a.abroad));
    let x = M, y = 1590, row = 0; for (const s of all) { c.font = fam('b').replace('SZ', 46); const w = c.measureText(s).width + 44; if (x + w > W - M) { x = M; y += 86; if (++row > 1) break; } rr(c, x, y - 52, w, 70, 35); c.fillStyle = C.yellow; c.fill(); T(c, s, x + 22, y, 46, 'b', C.ink); x += w + 14; }
    foot(c, a, o, C.snow);
  }

  function compare(c, a, p, o) {
    const L = TX[lang], V = a.prev, q = at(p, 0, .8), cur = a.key[0] === 's' ? L.cmpH : L.cmpY, m = a.main, g = (a[m] / V[m] - 1) * 100; bg(c, C.yellow); head(c, cur, C.ink);
    T(c, (g >= 0 ? '+' : '−') + num(Math.abs(g) * q) + '%', M - 4, 590, 330, 'n', g >= 0 ? C.red : C.ink, { max: W - 2 * M }); T(c, L[m], M, 680, 56, 'b', C.ink); T(c, V.same ? L.same : L.whole, M, 750, 38, 'm', C.ink, { max: W - 2 * M });
    const old = label(a.key[0] + (+a.key.slice(1) - 1)), R = [[L.days, a.days, V.days, num], [L.runs, a.runs, V.runs, num], [L.vert, a.vert, V.vert, v => num(v) + ' m'], [L.dist, a.dist / 1000, V.dist / 1000, v => x1(v) + ' km'], [L.top, a.top, V.top, v => v.toFixed(1) + ' km/h']].filter(x => x[1] && x[2]);
    R.forEach(([l, n, b, f], i) => { const y = 850 + i * 182, mx = Math.max(n, b), w = W - 2 * M - 330; T(c, l, M, y + 26, 38, 'b', C.ink); [[n, C.ink, label(a.key)], [b, '#b89a00', old]].forEach(([v, col, t], j) => { const yy = y + 48 + j * 52; T(c, t, M, yy + 32, 34, 'm', C.ink, { max: 120 }); c.fillStyle = col; rr(c, M + 130, yy, Math.max(8, w * v / mx * q), 40, [0, 8, 8, 0]); c.fill(); T(c, f(v), M + 146 + Math.max(8, w * v / mx * q), yy + 34, 38, j ? 'm' : 'b', C.ink, { max: 200 }); }); });
    foot(c, a, o, C.ink);
  }

  function places(c, a, p, o) {
    const L = TX[lang]; bg(c, C.yellow); head(c, L.resH(a.resorts.length), C.ink);
    const R = a.resorts.slice(0, 5), n = R.length, h = Math.min(290, 1340 / n), y0 = 320;
    if (n === 1) { const r = R[0]; tile(c, r.best, M, 320, W - 2 * M, 1000, at(p, 0, 1), 9); T(c, short(r.name || L.unk), M, 1470, 110, 'b', C.ink, { max: W - 2 * M }); T(c, `${r.days} ${L.day}`, M, 1580, 60, 'b', C.ink); }
    else R.forEach((r, i) => {
      const q = at(p, i * 0.12, i * 0.12 + 0.5), y = y0 + i * h, d = h - 34; c.save(); c.globalAlpha = q; c.translate((1 - q) * 80, 0);
      tile(c, r.best, M, y, d, d, at(p, i * .12 + .1, 1), 5);
      T(c, short(r.name || L.unk), M + d + 40, y + d * 0.42, 62, 'b', C.ink, { max: W - 2 * M - d - 40 });
      const w = T(c, r.days, M + d + 40, y + d * 0.92, d * 0.4, 'n', C.ink); T(c, L.day, M + d + 54 + w, y + d * 0.92, 38, 'b', C.ink);
      T(c, a.main === 'vert' ? num(r.vert) + ' m' : x1(r.dist / 1000) + ' km', W - M, y + d * 0.92, 44, 'm', C.ink, { al: 'right' }); c.restore();
    });
    if (a.resorts.length > 5) T(c, L.more(a.resorts.length - 5), M, y0 + n * h + 40, 42, 'b', C.ink); foot(c, a, o, C.ink);
  }
  function tile(c, s, x, y, w, h, q, lw) {
    c.save(); rr(c, x, y, w, h, 28); c.fillStyle = C.ink; c.fill(); const g = w * 0.13, pr = fit(s.track, x + g, y + g, w - 2 * g, h - 2 * g), n = s.track.length * q; c.lineJoin = c.lineCap = 'round';
    for (const k of [0, 1]) { c.strokeStyle = k ? C.snow : 'rgba(255,255,255,.35)'; c.lineWidth = k ? lw : lw * 0.5; c.beginPath(); s.track.forEach((t, i) => { if (!i || i > n) return; if ((t[4] === 2) === !!k || !s.hasEle && k) { c.moveTo(...pr(s.track[i - 1])); c.lineTo(...pr(t)); } }); c.stroke(); } c.restore();
  }

  function calendar(c, a, p, o) {
    const L = TX[lang]; bg(c, C.snow); head(c, L.calH, C.ink);
    if (a.key === 'all' && a.seasons.length > 1) {
      T(c, L.seaH, M, 300, 42, 'm', C.ink); const R = a.seasons.slice(-10), mx = Math.max(...R.map(r => r[1])), h = Math.min(150, 1150 / R.length);
      R.forEach(([y, n], i) => { const yy = 380 + i * h, w = (W - 2 * M - 320) * n / mx * at(p, i * .08, i * .08 + .5); T(c, label('s' + y), M, yy + h * .52, 56, 'n', C.ink); c.fillStyle = n === mx ? C.red : C.blue; rr(c, M + 190, yy, Math.max(8, w), h * .66, [0, 10, 10, 0]); c.fill(); T(c, n, M + 210 + w, yy + h * .52, 64, 'n', C.ink); });
      stat(c, M, 1610, L.days, a.days, L.day, C.ink, 110, 260); stat(c, M + 500, 1610, L.streak, a.streak, L.day, C.ink, 110, 200); return foot(c, a, o, C.ink);
    }
    const val = {}; for (const d of a.byDay) val[d.date] = d[a.main]; const mx = a.best[a.main];
    const ms = [...new Set(a.dates.map(d => d.slice(0, 7)))], shown = ms.slice(-9), cols = shown.length <= 2 ? 1 : shown.length <= 6 ? 2 : 3, rows = Math.ceil(shown.length / cols), gx = 60, gw = (W - 2 * M - gx * (cols - 1)) / cols, bh = Math.min(1180 / rows, gw * 1.12 + 90), cs = Math.min(gw / 7, (bh - 100) / 6);
    let k = 0; shown.forEach((m, i) => {
      const x = M + (i % cols) * (gw + gx), y = 330 + Math.floor(i / cols) * bh, Y = +m.slice(0, 4), Mo = +m.slice(5), f = new Date(Date.UTC(Y, Mo - 1, 1)).getUTCDay(), n = new Date(Date.UTC(Y, Mo, 0)).getUTCDate();
      T(c, L.mon[Mo - 1], x, y + 40, 50, 'b', C.ink);
      for (let d = 1; d <= n; d++) {
        const j = f + d - 1, cx = x + (j % 7 + .5) * cs, cy = y + 90 + (Math.floor(j / 7) + .5) * cs, key = m + '-' + String(d).padStart(2, '0'), v = val[key], r = cs * .44;
        if (v == null) { c.fillStyle = '#e3e7f2'; c.beginPath(); c.arc(cx, cy, r * .3, 0, 7); c.fill(); continue; }
        const q = at(p, k / a.days * .6, k / a.days * .6 + .4); k++; const u = v / mx, col = u > .8 ? '#1238d8' : u > .55 ? '#4a68ea' : u > .3 ? '#8398f2' : '#b3c0f8';
        c.fillStyle = col; c.beginPath(); c.arc(cx, cy, r * q, 0, 7); c.fill(); if (q > .6) T(c, d, cx, cy + cs * .15, cs * .42, 'b', u > .55 ? C.snow : C.ink, { al: 'center' });
      }
    });
    ['#b3c0f8', '#8398f2', '#4a68ea', '#1238d8'].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.arc(W - M - 190 + i * 40, 1495, 15, 0, 7); c.fill(); }); T(c, L.less, W - M - 222, 1507, 32, 'm', C.ink, { al: 'right' }); T(c, L.most, W - M, 1507, 32, 'm', C.ink, { al: 'right' });
    const bm = {}; a.dates.forEach(d => bm[d.slice(0, 7)] = (bm[d.slice(0, 7)] || 0) + 1); const b = Object.entries(bm).sort((x, y) => y[1] - x[1])[0];
    stat(c, M, 1610, L.days, a.days, L.day, C.ink, 110, 260); stat(c, M + 310, 1610, L.streak, a.streak, L.day, C.ink, 110, 200); T(c, L.busy, M + 620, 1610, 34, 'm', C.ink); T(c, L.mon[+b[0].slice(5) - 1], M + 620, 1728, 92, 'b', C.red, { max: 300 }); foot(c, a, o, C.ink);
  }

  function speed(c, a, p, o) {
    const L = TX[lang], s = a.topS, q = at(p, 0, .8); bg(c, C.red); head(c, L.spH, C.snow);
    const w = T(c, (a.top * q).toFixed(1), M - 4, 610, 380, 'n', C.snow, { max: 760 }); T(c, 'km/h', M + w + 24, 610, 60, 'b', C.snow);
    T(c, `${dt(s.date)}　${short(s.resort || L.unk)}`, M, 700, 46, 'm', C.snow, { max: W - 2 * M });
    const P = s.fast ? s.fast.p : s.track.map(t => [t[0], t[1], a.top * .5]), pr = fit(P, M + 60, 850, W - 2 * M - 120, 740), n = P.length * at(p, .1, 1); c.lineCap = 'round'; let b = 1; P.forEach((t, i) => { if (t[2] > P[b][2]) b = i; });
    for (let i = 1; i < P.length && i <= n; i++) { const [x0, y0] = pr(P[i - 1]), [x, y] = pr(P[i]); c.strokeStyle = C.snow; c.lineWidth = 5 + 46 * (Math.min(P[i][2], a.top) / a.top) ** 2.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke(); }
    if (n >= b && s.fast) { const [x, y] = pr(P[b]); c.fillStyle = C.yellow; c.strokeStyle = C.ink; c.lineWidth = 10; c.beginPath(); c.arc(x, y, 34, 0, 7); c.fill(); c.stroke(); }
    if (s.fast) T(c, L.spS, M, 1700, 40, 'm', C.snow); foot(c, a, o, C.snow);
  }
  const dt = d => +d.slice(5, 7) + '/' + +d.slice(8);

  function bestday(c, a, p, o) {
    const L = TX[lang], B = a.best; bg(c, C.snow); head(c, L.bdH, C.ink);
    T(c, dt(B.date), M - 4, 560, 300, 'n', C.red, { max: W - 2 * M }); T(c, [...new Set(B.L.map(s => short(s.resort || L.unk)))].join('、'), M, 660, 60, 'b', C.ink, { max: W - 2 * M });
    const S = B.L.filter(s => s.hasEle), Q = S.flatMap(s => s.track); if (Q.length) {
      let t0 = Math.floor(Math.min(...Q.map(t => t[3])) / 60), t1 = Math.ceil(Math.max(...Q.map(t => t[3])) / 60), lo = Math.min(...Q.map(t => t[2])), hi = Math.max(...Q.map(t => t[2])), y0 = 1370, h = 520, X = m => M + 110 + (m / 60 - t0) / (t1 - t0) * (W - 2 * M - 110), Y = e => y0 - 20 - (e - lo) / (hi - lo) * h, end = t0 * 60 + (t1 - t0) * 60 * at(p, 0, 1);
      for (const e of [lo, hi]) { c.fillStyle = '#d9deea'; c.fillRect(M + 110, Y(e), W - 2 * M - 110, 2); T(c, num(e) + 'm', M, Y(e) + 12, 34, 'm', C.ink); }
      for (const s of S) { c.save(); c.beginPath(); c.rect(0, 0, X(end), H); c.clip(); const f = new Path2D(); s.track.forEach((t, i) => f[i ? 'lineTo' : 'moveTo'](X(t[3]), Y(t[2]))); const g = new Path2D(f); g.lineTo(X(s.track.at(-1)[3]), y0); g.lineTo(X(s.track[0][3]), y0); c.fillStyle = C.pink; c.globalAlpha = .45; c.fill(g); c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round'; for (const k of [0, 1]) { c.strokeStyle = k ? C.red : '#9aa3bd'; c.lineWidth = k ? 8 : 4; c.beginPath(); s.track.forEach((t, i) => { if (i && (t[4] === 2) === !!k) { const u = s.track[i - 1]; c.moveTo(X(u[3]), Y(u[2])); c.lineTo(X(t[3]), Y(t[2])); } }); c.stroke(); } c.restore(); }
      const st = Math.ceil((t1 - t0) / 6); for (let i = t0; i <= t1; i += st) T(c, i % 24 + ':00', X(i * 60), y0 + 50, 32, 'm', C.ink, { al: i === t0 ? 'left' : i + st > t1 ? 'right' : 'center' });
      c.fillStyle = C.red; c.fillRect(M, 762, 46, 10); let w = T(c, L.down, M + 60, 778, 34, 'm', C.ink); c.fillStyle = '#9aa3bd'; c.fillRect(M + 100 + w, 764, 46, 6); T(c, L.up, M + 160 + w, 778, 34, 'm', C.ink);
    }
    stat(c, M, 1530, L.runs, B.runs, L.run, C.ink, 130, 200); stat(c, M + 300, 1530, L.vert, num(B.vert), 'm', C.ink, 130, 290); stat(c, M + 690, 1530, L.dist, x1(B.dist / 1000), 'km', C.ink, 130, 170); foot(c, a, o, C.ink);
  }

  function clock(c, a, p, o) {
    const L = TX[lang]; bg(c, C.ink); head(c, L.clH, C.snow); T(c, L.clS, M, 300, 40, 'm', C.ice);
    const x = W / 2, y = 910, r0 = 210, r1 = 430, mx = Math.max(...a.bins), pk = a.bins.indexOf(mx), an = m => m / 1440 * 2 * Math.PI + Math.PI / 2;
    // 24 h dial, midnight at the bottom and noon at the top; day half is lit
    c.fillStyle = '#17204a'; c.beginPath(); c.arc(x, y, r1 + 10, 0, 7); c.fill(); c.fillStyle = '#22307a'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r1 + 10, an(360), an(1080)); c.fill(); c.fillStyle = C.ink; c.beginPath(); c.arc(x, y, r0 - 14, 0, 7); c.fill();
    a.bins.forEach((v, i) => { if (!v) return; const q = at(p, .1 + Math.abs(i - pk) * .02, .7 + Math.abs(i - pk) * .01), g = 2 * Math.PI / 48, s = an(i * 30) + g * .1; c.fillStyle = i === pk ? C.yellow : C.ice; c.beginPath(); c.arc(x, y, r0, s, s + g * .8); c.arc(x, y, r0 + (r1 - r0) * v / mx * q, s + g * .8, s, true); c.fill(); });
    for (const h of [0, 3, 6, 9, 12, 15, 18, 21]) T(c, h, x + Math.cos(an(h * 60)) * (r1 + 58), y + Math.sin(an(h * 60)) * (r1 + 58) + 16, 44, 'b', C.snow, { al: 'center' });
    T(c, L.peak, x, y - 40, 38, 'm', C.snow, { al: 'center' }); T(c, hm(pk * 30), x, y + 80, 120, 'n', C.yellow, { al: 'center' });
    stat(c, M, 1560, L.first, hm(a.firstRun), '', C.snow, 120, 320); stat(c, M + 500, 1560, L.time, x1(a.move / 3600), L.hr, C.snow, 120, 260); foot(c, a, o, C.snow);
  }

  function persona(c, a, p, o) {
    const L = TX[lang], [n, why] = L.type[a.type], q = at(p, 0, .7); bg(c, C.pink); head(c, L.tyH, C.ink);
    T(c, n, M, 410, 190, 'b', C.ink, { max: W - 2 * M }); T(c, why(a), M, 510, 48, 'm', C.ink, { max: W - 2 * M });
    // goggles; the lens reflects the ridge of the best day
    c.save(); c.translate(W / 2, 1090 + 200 * (1 - q)); c.rotate(-.06); c.fillStyle = C.ink; c.fillRect(-700, -95, 1400, 190); c.fillStyle = C.red; c.fillRect(-700, -95, 1400, 36); c.fillStyle = C.snow; c.fillRect(-700, -20, 1400, 14); c.fillRect(-700, 20, 1400, 14);
    const g = k => { const f = new Path2D(), w = 455 * k, h = 275 * k; f.moveTo(-w * .75, -h); f.bezierCurveTo(-w * .3, -h * 1.12, w * .3, -h * 1.12, w * .75, -h); f.bezierCurveTo(w * 1.05, -h * .95, w * 1.05, h * .1, w * .86, h * .62); f.bezierCurveTo(w * .7, h * 1.08, w * .3, h * 1.02, w * .17, h * .62); f.bezierCurveTo(w * .08, h * .4, -w * .08, h * .4, -w * .17, h * .62); f.bezierCurveTo(-w * .3, h * 1.02, -w * .7, h * 1.08, -w * .86, h * .62); f.bezierCurveTo(-w * 1.05, h * .1, -w * 1.05, -h * .95, -w * .75, -h); f.closePath(); return f; };
    c.fillStyle = C.ink; c.fill(g(1.07)); const lens = g(.94); c.clip(lens); const G = c.createLinearGradient(0, -280, 0, 280); G.addColorStop(0, C.red); G.addColorStop(.5, '#ff8a1d'); G.addColorStop(1, C.yellow); c.fillStyle = G; c.fillRect(-520, -330, 1040, 660);
    c.fillStyle = C.snow; c.beginPath(); c.arc(210, -110, 62, 0, 7); c.fill(); const s = a.best.L[0], P = prof(s, 160);
    if (P) [[C.blue, 70, 230, 0], [C.ink, 175, 190, 40]].forEach(([col, y, h, sh]) => { c.fillStyle = col; c.beginPath(); c.moveTo(-520, 330); P.forEach((v, i) => c.lineTo(-520 + 1040 * i / 159, y - P[(i + sh) % 160] * h * q)); c.lineTo(520, 330); c.fill(); });
    c.globalAlpha = .22; c.fillStyle = C.snow; c.beginPath(); c.moveTo(-330, -330); c.lineTo(-190, -330); c.lineTo(-420, 330); c.lineTo(-560, 330); c.fill(); c.beginPath(); c.moveTo(-150, -330); c.lineTo(-110, -330); c.lineTo(-340, 330); c.lineTo(-380, 330); c.fill(); c.restore();
    stat(c, M, 1560, a.longest ? L.longest : L.dist, x1((a.longest ? a.longest.d : a.dist) / 1000), 'km', C.ink, 130, 300); stat(c, M + 500, 1560, a.maxE > 0 ? L.high : L.days, a.maxE > 0 ? num(a.maxE) : a.days, a.maxE > 0 ? 'm' : L.day, C.ink, 130, 320); foot(c, a, o, C.ink);
  }

  function pass(c, a, p, o) {
    const L = TX[lang], q = at(p, 0, .6); bg(c, C.blue); c.save(); c.translate(0, 160 * (1 - q)); const x = M, y = 170, w = W - 2 * M, h = 1500;
    c.fillStyle = '#0c2796'; rr(c, x + 18, y + 22, w, h, 56); c.fill(); rr(c, x, y, w, h, 56); c.fillStyle = C.snow; c.fill(); c.save(); rr(c, x, y, w, h, 56); c.clip(); c.fillStyle = C.red; c.fillRect(x, y, w, 420);
    const s = a.best.L[0], P = prof(s, 200); if (P) { c.fillStyle = '#d92508'; c.beginPath(); c.moveTo(x, y + 420); P.forEach((v, i) => c.lineTo(x + w * i / 199, y + 400 - v * 210)); c.lineTo(x + w, y + 420); c.fill(); } c.restore();
    c.fillStyle = C.blue; rr(c, W / 2 - 80, y + 40, 160, 34, 17); c.fill();
    T(c, o.name || L.pass, x + 56, y + 190, 66, 'b', C.snow, { max: 480 }); if (a.open || a.closed) T(c, a.open ? L.so : L.fin, x + w - 50, y + 180, 40, 'b', C.snow, { al: 'right' }); T(c, L.type[a.type][0], x + 56, y + 360, 58, 'b', C.snow, { max: 400 }); T(c, label(a.key), x + w - 50, y + 360, 230, 'n', C.snow, { al: 'right', max: 400 });
    const G = [[L.days, a.days, L.day], [L.runs, a.runs || '-', L.run], [L.vert, a.vert ? num(a.vert) : '-', 'm'], [L.dist, x1(a.dist / 1000), 'km'], [L.top, a.top.toFixed(1), 'km/h'], [L.resorts, a.resorts.length, '']];
    G.forEach(([l, v, u], i) => stat(c, x + 56 + (i % 2) * 430, y + 500 + Math.floor(i / 2) * 215, l, v, u, C.ink, 122, 290));
    c.fillStyle = '#d9deea'; c.fillRect(x + 56, y + 1130, w - 112, 3); T(c, L.fav, x + 56, y + 1190, 34, 'm', C.ink); T(c, short(a.resorts[0].name || L.unk), x + 56, y + 1262, 62, 'b', C.ink, { max: w - 112 });
    // barcode: one bar per day of the period, tall where you skied
    const d0 = Date.parse((a.key[0] === 'y' ? a.key.slice(1) + '-01-01' : (a.key === 'all' ? a.dates[0].slice(0, 4) : a.key.slice(1)) + '-07-01') + 'T00:00:00Z'), set = new Set(a.dates.map(d => (Date.parse(d + 'T00:00:00Z') - d0) / 864e5)), bw = (w - 112) / 366; for (let i = 0; i < 366; i++) { const on = set.has(i); if (!on && i % 3) continue; c.fillStyle = on ? C.red : C.ink; c.fillRect(x + 56 + i * bw, y + 1310, on ? 6 : 2, on ? 140 : 100); }
    c.restore(); foot(c, a, { ...o, name: '' }, C.snow);
  }

  const has = a => a.vert > 0;
  const LIST = [['cover', cover, () => 1], ['calendar', calendar, () => 1], ['map', map, a => Object.keys(a.prefs).length > 0], ['places', places, () => 1], ['distance', distance, a => a.dist > 0], ['vertical', vertical, has], ['speed', speed, a => a.top > 0], ['bestday', bestday, has], ['clock', clock, a => a.runs > 0], ['compare', compare, a => a.prev && a.prev[a.main] > 0], ['persona', persona, () => 1], ['pass', pass, () => 1]];
  const deck = a => LIST.filter(l => l[2](a)).map(l => l[0]);
  function draw(c, id, a, p, o) { lang = o.lang; c.save(); c.clearRect(0, 0, W, H); LIST.find(l => l[0] === id)[1](c, a, p, o); c.restore(); }
  // Load exactly the glyphs the deck uses, so no card is exported with a fallback face.
  async function fonts(a, o) {
    const k = document.createElement('canvas'); k.width = k.height = 1; const c = k.getContext('2d'); rec = {}; for (const id of deck(a)) draw(c, id, a, 1, o); const r = rec; rec = null;
    await Promise.race([Promise.allSettled(Object.entries(r).map(([f, s]) => document.fonts.load(f.replace('SZ', 40), [...new Set(s + '0123456789.,:')].join('')))), new Promise(z => setTimeout(z, 6000))]);
  }
  root.Cards = { kit: { T, bg, rr, head, foot, at, C, M }, TX, W, H, deck, draw, fonts, label, num, short, hm, x1 };
})(globalThis);
