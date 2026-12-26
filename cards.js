// Story cards, 1080 x 1920. draw(ctx, id, stats, p, opt): p runs 0..1 for the entrance; p = 1 is the exported frame.
// Instagram covers the top 150 px or so and the very bottom, so everything that matters sits between y = 160 and y = 1850.
(function (root) {
  // Chrome before 99 and Safari before 16 have no roundRect; r is a number or [top left, top right, bottom right, bottom left]
  const X2 = root.CanvasRenderingContext2D && root.CanvasRenderingContext2D.prototype;
  if (X2 && !X2.roundRect) X2.roundRect = function (x, y, w, h, r) {
    const q = Array.isArray(r) ? r.map((_, i) => r[i] || 0) : [r, r, r, r]; while (q.length < 4) q.push(q[Math.max(0, q.length - 2)]);
    const k = Math.min(1, ...[[w, 0, 1], [h, 1, 2], [w, 2, 3], [h, 3, 0]].map(([l, i, j]) => q[i] + q[j] > 0 ? l / (q[i] + q[j]) : 1)), [a, b, c, d] = q.map(v => v * k);
    this.moveTo(x + a, y); this.arcTo(x + w, y, x + w, y + h, b); this.arcTo(x + w, y + h, x, y + h, c); this.arcTo(x, y + h, x, y, d); this.arcTo(x, y, x + w, y, a); this.closePath();
  };
  const W = 1080, H = 1920, M = 84, IN = W - 2 * M;
  const C = { blue: '#1238d8', navy: '#0c2796', mid: '#4a68ea', ink: '#0b1026', snow: '#ffffff', red: '#ff3b1d', yellow: '#ffd91a', pink: '#ffb8cf', ice: '#a9e2ff' };
  const s_ = (n, w) => `${n} ${w}${+n === 1 ? '' : 's'}`, pct = x => Math.round(x * 100);
  const TX = {
    zh: {
      season: '雪季回顧', recap: '滑雪年度回顧', life: '生涯滑雪回顧', named: (n, s) => `${n} 的${s}`, so: '進行中', fin: '已封板', sample: '示範資料',
      days: '滑雪天數', runs: '趟數', dist: '滑行距離', vert: '累積落差', top: '最高時速', resorts: '雪場', day: '天', run: '趟', nd: n => `${n} 天`, nr: n => `${n} 趟`, na: n => `${n} 座雪場`,
      cover: n => `${n} 天，每一天都是一座山`, coverR: n => `${n} 趟，每一趟都是一座山`,
      vh: '你一共往下滑了', unit: '公尺', fuji: x => `等於從富士山頂滑到海平面 ${x} 次`, fuji1: '差不多是從富士山頂滑到海平面', part: x => `從富士山頂往下滑，已經滑完 ${x}%`, left: x => `還剩 ${x} m`, ten: '一座代表 10 次',
      dh: '你一共滑了', lap: x => `等於繞操場 ${x} 圈`, yam: x => `等於繞山手線 ${x} 圈`, far: (a, b, x) => x ? `等於${a}到${b}直線距離的 ${x} 倍` : `差不多是${a}到${b}的直線距離`, places: [['台北', '台中', 132], ['台北', '高雄', 295], ['東京', '大阪', 403], ['東京', '札幌', 833], ['札幌', '福岡', 1419], ['台北', '東京', 2107]], farDay: '滑最遠的一天', farRun: '最長一趟',
      mapH: n => `點亮了 ${n} 個都道府縣`, map1: n => `點亮了${n}`, mapS: n => `每一個點都是一座去過的雪場，共 ${n} 座`, abroad: n => `海外 ${n} 座`,
      cmpS: '跟上一季比', cmpY: '跟去年比', sameS: '上一季也只算到同一天', sameY: '去年也只算到同一天', times: x => `${x} 倍`,
      seaH: '每一季的滑雪天數', resH: n => `你去了 ${n} 座雪場`, res1: '你滑過的路線', more: n => `還有 ${n} 座`, unk: '未命名雪場', unkP: p => `${p}的雪場`, sep: '、',
      calH: '這些日子你在雪上', streak: '最長連滑', firstD: '第一天', busy: '最瘋的月份', less: '落差少', lessD: '滑得少', most: '多', mostD: '多',
      spH: '最快的那一刻', spS: '線條越粗，速度越快', bdH: '最猛的一天', bd1: '你的滑雪日', r1: '第一趟', rn: '最後一趟', go: '出發', up: '搭纜車', down: '滑行',
      clH: '你都幾點在滑', clS: '每根長條是那半小時出發的趟數', clN: '傍晚五點以後', first: '最早第一趟', peak: '最常出發', time: '滑行時間', hr: '小時', min: '分鐘',
      tyH: '你是', longest: '最長一趟', high: '最高點', avg: '平均時速', pass: '雪季通行證', passY: '年度通行證', passL: '生涯通行證', pass1: '一日券', fav: '主場', at: '雪場',
      mon: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      type: {
        night: ['夜滑住民', a => a.night > .995 ? '每一趟都在傍晚五點後出發' : `${pct(a.night)}% 的趟數在傍晚五點後出發`], early: ['首班纜車控', a => a.days > 1 ? `通常 ${hm(a.medFirst)} 就滑下第一趟` : `${hm(a.firstRun)} 就滑下第一趟`],
        explore: ['雪場收藏家', a => `${a.days} 天跑了 ${a.resorts.length} 座雪場`], home: ['主場駐村者', a => a.resorts[0].days === a.days ? `${a.days} 天全都在同一座山` : `${a.days} 天裡有 ${a.resorts[0].days} 天在同一座山`],
        speed: ['直線信徒', a => `最高時速衝到 ${a.top.toFixed(1)} km/h`], grind: ['纜車回本王', a => a.days > 1 ? `平均每天滑掉 ${num(a.vpd)} 公尺落差` : `一天滑掉 ${num(a.vpd)} 公尺落差`],
        weekend: ['週末逃跑者', a => a.we > .995 ? '每個滑雪日都是週末' : `${pct(a.we)}% 的滑雪日是週末`], chill: ['悠哉享雪派', a => a.vert ? `平均時速 ${avg(a)} km/h${avg(a) < 25 ? '，不趕時間' : ''}` : '照自己的步調滑']
      }
    },
    ja: {
      season: 'シーズンふりかえり', recap: '年間ふりかえり', life: '通算ふりかえり', named: (n, s) => `${n}の${s}`, so: '進行中', fin: 'シーズンアウト', sample: 'サンプル',
      days: '滑走日数', runs: '滑走本数', dist: '滑走距離', vert: '累積標高差', top: '最高速度', resorts: 'スキー場', day: '日', run: '本', nd: n => `${n}日`, nr: n => `${n}本`, na: n => `${n}か所`,
      cover: n => `${n}日分の滑走が、${n}座の山に`, coverR: n => `${n}本の滑走が、${n}座の山に`,
      vh: '滑り降りた標高差', unit: 'メートル', fuji: x => `富士山の頂上から海抜0mまで ${x}回分`, fuji1: '富士山の頂上から海抜0mまでとほぼ同じ', part: x => `富士山の頂上から ${x}% 滑り降りたところ`, left: x => `残り ${x} m`, ten: '1つで10回分',
      dh: '滑った距離', lap: x => `400mトラック ${x}周分`, yam: x => `山手線 ${x}周分`, far: (a, b, x) => x ? `${a}〜${b}の直線距離の${x}倍` : `${a}〜${b}の直線距離とほぼ同じ`, places: [['東京', '長野', 178], ['東京', '大阪', 403], ['東京', '札幌', 833], ['札幌', '福岡', 1419], ['札幌', '那覇', 2247]], farDay: 'いちばん長く滑った日', farRun: '最長の1本',
      mapH: n => `${n}都道府県で滑った`, map1: n => `${n}で滑った`, mapS: n => `点は訪れたスキー場、全${n}か所`, abroad: n => `海外 ${n}か所`,
      cmpS: '昨シーズンと比べて', cmpY: '去年と比べて', sameS: '昨シーズンも同じ日までの記録で比較', sameY: '去年も同じ日までの記録で比較', times: x => `${x}倍`,
      seaH: 'シーズン別の滑走日数', resH: n => `${n}か所のゲレンデへ`, res1: '滑ったライン', more: n => `ほか${n}か所`, unk: '名称未設定', unkP: p => `${p}のスキー場`, sep: '、',
      calH: '雪の上にいた日', streak: '最長連続', firstD: '初滑り', busy: 'いちばん滑った月', less: '標高差 小', lessD: '距離 小', most: '大', mostD: '長',
      spH: 'いちばん速かった瞬間', spS: '線が太いほど速い', bdH: 'いちばん滑った日', bd1: 'この日の滑走', r1: '1本目', rn: '最後の1本', go: 'スタート', up: 'リフト', down: '滑走',
      clH: '滑り出した時刻', clS: '棒は30分ごとの本数', clN: '17時以降', first: '最も早い1本目', peak: 'ピーク', time: '滑走時間', hr: '時間', min: '分',
      tyH: 'あなたは', longest: '最長の1本', high: '最高地点', avg: '平均速度', pass: 'シーズン券', passY: '年間パス', passL: '生涯パス', pass1: '1日券', fav: 'ホームゲレンデ', at: 'スキー場',
      mon: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      type: {
        night: ['ナイター族', a => a.night > .995 ? 'すべて17時以降の滑走' : `${pct(a.night)}%が17時以降の滑走`], early: ['朝イチ番長', a => a.days > 1 ? `1本目はだいたい ${hm(a.medFirst)}` : `1本目は ${hm(a.firstRun)}`],
        explore: ['ゲレンデ収集家', a => `${a.days}日で${a.resorts.length}か所のスキー場へ`], home: ['ホームの住人', a => a.resorts[0].days === a.days ? `${a.days}日すべて同じ山` : `${a.days}日のうち${a.resorts[0].days}日が同じ山`],
        speed: ['直滑降の使者', a => `最高速度 ${a.top.toFixed(1)} km/h`], grind: ['元取りの鬼', a => a.days > 1 ? `1日平均 標高差${num(a.vpd)} m` : `1日で標高差${num(a.vpd)} m`],
        weekend: ['週末の逃亡者', a => a.we > .995 ? '滑走日はすべて週末' : `滑走日の${pct(a.we)}%が週末`], chill: ['まったり滑走派', a => a.vert ? `平均 ${avg(a)} km/h${avg(a) < 25 ? '、急がず滑る' : ''}` : '自分のペースで滑る']
      }
    },
    en: {
      season: 'Season on snow', recap: 'Year on snow', life: 'Life on snow', named: (n, s) => `${n}${/s$/i.test(n) ? "'" : "'s"} ${s[0].toLowerCase() + s.slice(1)}`, so: 'SO FAR', fin: 'FINAL', sample: 'SAMPLE',
      days: 'Days', runs: 'Runs', dist: 'Distance', vert: 'Vertical', top: 'Top speed', resorts: 'Ski areas', day: '', run: '', nd: n => s_(n, 'day'), nr: n => s_(n, 'run'), na: n => s_(n, 'ski area'),
      cover: n => `${n} days, each one a mountain`, coverR: n => `${n} runs, each one a mountain`,
      vh: 'You descended', unit: 'metres', fuji: x => `${x} times from Mt. Fuji's summit to the sea`, fuji1: "About Mt. Fuji's summit down to the sea", part: x => `${x}% of the way down Mt. Fuji`, left: x => `${x} m to go`, ten: 'Each one stands for 10',
      dh: 'You covered', lap: x => `${s_(x, 'lap')} of a running track`, yam: x => `${s_(x, 'lap')} of Tokyo's Yamanote line`, far: (a, b, x) => x ? `${x} times ${a} to ${b}, as the crow flies` : `About ${a} to ${b}, as the crow flies`, places: [['Tokyo', 'Nagano', 178], ['Tokyo', 'Osaka', 403], ['Tokyo', 'Sapporo', 833], ['Sapporo', 'Fukuoka', 1419], ['Sapporo', 'Naha', 2247]], farDay: 'Longest day', farRun: 'Longest run',
      mapH: n => `${n} prefectures lit up`, map1: n => `${n} lit up`, mapS: n => `Every dot is a ski area you visited, ${n} in all`, abroad: n => `${n} abroad`,
      cmpS: 'Against last season', cmpY: 'Against last year', sameS: 'Last season counted up to the same date', sameY: 'Last year counted up to the same date', times: x => `${x}×`,
      seaH: 'Days by season', resH: n => `You visited ${n} ski areas`, res1: 'The lines you took', more: n => `and ${n} more`, unk: 'Unnamed ski area', unkP: p => `Ski area in ${p}`, sep: ', ',
      calH: 'Your days on snow', streak: 'Best streak', firstD: 'First day', busy: 'Busiest month', less: 'less vertical', lessD: 'less distance', most: 'more', mostD: 'more',
      spH: 'Your fastest moment', spS: 'The thicker the line, the faster', bdH: 'Your biggest day', bd1: 'Your day on snow', r1: 'First run', rn: 'Last run', go: 'Start', up: 'Lift', down: 'Downhill',
      clH: 'When you drop in', clS: 'Runs started in each half hour', clN: 'After 5 pm', first: 'Earliest first run', peak: 'Peak', time: 'Downhill time', hr: 'h', min: 'min',
      tyH: 'You are', longest: 'Longest run', high: 'Highest point', avg: 'Average speed', pass: 'Season pass', passY: 'Annual pass', passL: 'Lifetime pass', pass1: 'Day ticket', fav: 'Home mountain', at: 'Ski area',
      mon: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      type: {
        night: ['The Night Rider', a => a.night > .995 ? 'Every run started after 5 pm' : `${pct(a.night)}% of runs started after 5 pm`], early: ['The Early Bird', a => a.days > 1 ? `First run usually by ${hm(a.medFirst)}` : `First run at ${hm(a.firstRun)}`],
        explore: ['The Collector', a => `${a.resorts.length} ski areas in ${s_(a.days, 'day')}`], home: ['The Local', a => a.resorts[0].days === a.days ? `All ${a.days} days on one mountain` : `${a.resorts[0].days} of ${a.days} days on one mountain`],
        speed: ['The Straightliner', a => `Topped out at ${a.top.toFixed(1)} km/h`], grind: ['The Lift Pass Hero', a => a.days > 1 ? `${num(a.vpd)} m of vertical a day` : `${num(a.vpd)} m of vertical in one day`],
        weekend: ['The Weekend Escapee', a => a.we > .995 ? 'Every ski day was at the weekend' : `${pct(a.we)}% of ski days were at the weekend`], chill: ['The Easy Rider', a => a.vert ? `${avg(a)} km/h on average${avg(a) < 25 ? ', no rush' : ''}` : 'Skiing at your own pace']
      }
    }
  };

  // ---- words and numbers
  const num = x => Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, ',');
  const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
  const x1 = x => x >= 20 ? num(x) : x.toFixed(1), xs = x => x >= 20 || Math.abs(x - Math.round(x)) < .05 ? num(x) : x.toFixed(1), avg = a => Math.round(a.dist / Math.max(1, a.move) * 3.6);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => 1 - (1 - clamp(t, 0, 1)) ** 3, at = (p, a, b) => ease((p - a) / (b - a));
  const short = n => n.length > 6 ? n.replace(/(スノーリゾート|リゾートスキー場|スキーリゾート|温泉スキー場|高原スキー場|スキー場)$/, m => m.startsWith('温泉') ? '温泉' : m.startsWith('高原') ? '高原' : '').trim() || n : n;
  const two = y => String(y % 100).padStart(2, '0'), label = k => k === 'all' ? 'ALL' : k[0] === 'y' ? k.slice(1) : two(+k.slice(1)) + '/' + two(+k.slice(1) + 1);
  const title = (a, L) => a.key === 'all' ? L.life : a.key[0] === 's' ? L.season : L.recap, dt = d => +d.slice(5, 7) + '/' + +d.slice(8), place = (r, L) => short(r) || nowhere || L.unk;
  const when = (a, d) => (a.key === 'all' ? d.slice(0, 4) + '/' : '') + dt(d);
  const span = a => a.days === 1 ? a.dates[0].replace(/-0?/g, '/') : a.key === 'all' ? a.dates[0].slice(0, 4) + ' – ' + a.dates[a.days - 1].slice(0, 4) : dt(a.dates[0]) + ' – ' + dt(a.dates[a.days - 1]);
  const last = L => L[L.length - 1], sum = (L, f) => L.reduce((a, x) => a + f(x), 0), maxBy = (L, f) => L.reduce((a, x) => f(x) > f(a) ? x : a);

  // ---- drawing helpers
  let rec = null, lang = 'zh', nowhere = '', pref = ''; // what to call a ski area without a name: by its prefecture when known
  const fam = k => k === 'n' ? '400 SZpx Anton, "Noto Sans TC", sans-serif' : (k === 'b' ? '900' : '500') + (lang === 'ja' ? ' SZpx "Noto Sans JP", "Noto Sans TC", sans-serif' : ' SZpx "Noto Sans TC", "Noto Sans JP", sans-serif');
  const font = (c, z, k) => { c.font = fam(k).replace('SZ', z); }, wide = (c, s, z, k) => { font(c, z, k); return c.measureText(String(s)).width; };
  // T draws one line; max shrinks it to fit. Returns the drawn width.
  function T(c, s, x, y, z, k, col, o = {}) {
    s = String(s); if (rec) { const f = fam(k); rec[f] = (rec[f] || '') + s; }
    let w = wide(c, s, z, k); if (o.max && w > o.max) w = wide(c, s, z *= o.max / w, k);
    c.fillStyle = col; c.textAlign = o.al || 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); return w;
  }
  // A big figure that counts up: size and unit stay where the final value puts them, unless the digits in between run wider.
  // One that has to shrink rises by half the height it lost; returns that, for the line below it.
  function figure(c, fin, cur, y, z, col, unit, uz) {
    const g = uz * .36, w = wide(c, fin, z, 'n'), max = IN - (unit ? wide(c, unit, uz, 'b') + g : 0), k = Math.min(1, max / w), up = (1 - k) * z * .43, v = T(c, cur, M - 4, y - up, z * k, 'n', col, { max });
    if (unit) T(c, unit, M + Math.max(w * k, v) + g, y - up, uz, 'b', col); return up;
  }
  // Break a name into two lines when one would have to shrink below 85 %, at the most natural place near the middle.
  function split(c, s, z, k, max) {
    if (wide(c, s, z, k) * .85 <= max) return [s]; let best = null, bw = 1e9;
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = s.slice(i); if (/[ーッャュョァィゥェォヶっゃゅょ、。）)」・\s]/.test(b)) continue;
      const cost = /[\s　]/.test(a) || /[（(「]/.test(b) ? 0 : /[A-Za-z0-9'.]/.test(a) && /[A-Za-z0-9'.]/.test(b) ? 9 : /^(スキー|スノー|リゾート|ゲレンデ|ファミリー|パーク|マウンテン|国際|高原|温泉|の)/.test(r) || a === '・' ? .1 : 1.2;
      const w = Math.max(wide(c, s.slice(0, i).trim(), z, k), wide(c, r, z, k)) + cost * max * .25; if (w < bw) { bw = w; best = i; }
    }
    return best ? [s.slice(0, best).trim(), s.slice(best)] : [s];
  }
  // The same, drawn; y is the baseline of the last line. All lines share one size.
  function name(c, s, x, y, z, col, max, k = 'b') { const L = split(c, s, z, k, max); z = Math.min(z, ...L.map(t => z * max / wide(c, t, z, k))); L.forEach((t, i) => T(c, t, x, y - (L.length - 1 - i) * z * 1.18, z, k, col)); return L.length > 1 ? z * 1.18 : 0; }
  const bg = (c, col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };
  const rr = (c, x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (col) { c.fillStyle = col; c.fill(); } };
  const dot = (c, x, y, r, col, ring, lw) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fillStyle = col; c.fill(); if (ring && r > 1) { c.strokeStyle = ring; c.lineWidth = lw; c.stroke(); } };
  const base = (P, y) => [[P[0][0], y], ...P, [last(P)[0], y]]; // a profile standing on the line y
  const path = (c, P, close) => { c.beginPath(); P.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); if (close) c.closePath(); };
  const head = (c, s, col, sub, sc) => { T(c, s, M, 236, 76, 'b', col, { max: IN }); if (sub) T(c, sub, M, 312, 42, 'm', sc || col, { max: IN }); };
  function foot(c, a, o, col, left) {
    const L = TX[lang], t = left || (a.key === 'all' ? L.life : label(a.key) + ' ' + title(a, L)), r = o.sample ? L.sample : 'YUKI RECAP', full = o.name && !left ? o.name + '　' + t : t, room = IN - wide(c, r, 34, 'b') - 40;
    T(c, wide(c, full, 34, 'b') <= room ? full : t, M, H - 84, 34, 'b', col, { max: room }); T(c, r, W - M, H - 84, 34, 'b', col, { al: 'right' });
  }
  // Labelled figures side by side: an even grid when they fit it, otherwise packed, shrinking together. S: [label, value, unit, colour, font]
  function row(c, y, S, col, z = 122, x = M, w = IN) {
    S = S.filter(Boolean); const n = S.length, need = z => S.map(([l, v, u, , k]) => Math.max(wide(c, l, 34, 'm'), wide(c, v, z * (k ? .8 : 1), k || 'n') + (u ? z * .12 + wide(c, u, 40, 'b') : 0)));
    let N = need(z); while (z > 56 && sum(N, q => q) + 44 * (n - 1) > w) N = need(z -= 4);
    const cell = (w + 40) / n, grid = N.every((q, i) => q <= cell - (i < n - 1 ? 44 : 40)), gap = n > 1 ? Math.min(120, (w - sum(N, q => q)) / (n - 1)) : 0; let X = x;
    S.forEach(([l, v, u, vc, k], i) => { if (grid) X = x + i * cell; T(c, l, X, y, 34, 'm', col); const q = T(c, v, X, y + z * 1.13 - (k ? z * .04 : 0), z * (k ? .8 : 1), k || 'n', vc || col); if (u) T(c, u, X + q + z * .12, y + z * 1.13, 40, 'b', col); X += N[i] + gap; });
  }
  const spent = (a, L) => a.move < 7200 ? [L.time, Math.max(1, Math.round(a.move / 60)), L.min] : [L.time, x1(a.move / 3600), L.hr];
  function pill(c, a, right, y, L, col = C.red) { if (!a.open && !a.closed) return 0; const s = a.open ? L.so : L.fin, w = wide(c, s, 34, 'b') + 48; rr(c, right - w, y, w, 60, 30, a.open ? C.yellow : col); T(c, s, right - w + 24, y + 42, 34, 'b', a.open ? C.ink : C.snow); return w; }
  // Project lon/lat into a box, north up, equal scale.
  function fit(P, x, y, w, h) {
    let a = 1e9, b = -1e9, q = 1e9, r = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); q = Math.min(q, p[1]); r = Math.max(r, p[1]); }
    const k = Math.cos((q + r) / 2 * Math.PI / 180), s = Math.min(w / Math.max(1e-6, (b - a) * k), h / Math.max(1e-6, r - q));
    return p => [x + w / 2 + (p[0] - (a + b) / 2) * k * s, y + h / 2 - (p[1] - (q + r) / 2) * s];
  }
  // n values read evenly along [x, y] points sorted by x
  function even(P, n) { const o = [], a = P[0][0], b = last(P)[0]; for (let i = 0, j = 0; i < n; i++) { const m = a + (b - a) * i / (n - 1); while (j < P.length - 2 && P[j + 1][0] < m) j++; const u = P[j], v = P[j + 1] || u, f = v[0] > u[0] ? clamp((m - u[0]) / (v[0] - u[0]), 0, 1) : 0; o.push(u[1] + (v[1] - u[1]) * f); } return o; }
  // Every run with the lift ride before it, as a mountain: elevation over ground distance, both ends brought down to 0.
  function hills(S) {
    const o = []; for (const s of S) { if (!s.hasEle) continue; const T = s.track, k = Math.cos(s.la * Math.PI / 180); let a = 0;
      for (let i = 1; i <= T.length; i++) if (T[i - 1][4] === 2 && (i === T.length || T[i][4] !== 2)) {
        const Q = T.slice(a, i), P = []; let d = 0; a = i - 1; if (Q.length < 3) continue; Q.forEach((q, j) => { if (j) d += Math.hypot((q[0] - Q[j - 1][0]) * k, q[1] - Q[j - 1][1]) * 111320; P.push([d, q[2]]); });
        const hi = Math.max(...P.map(q => q[1])), bot = last(P)[1]; if (hi - bot < 5) continue; if (hi - P[0][1] < (hi - bot) * .2) P.unshift([-d * .55, bot]); // the first lift ride is not in the track
        const w = d - P[0][0], e0 = P[0][1], v = even(P, 90).map((v, j) => Math.max(0, v - e0 - (bot - e0) * j / 89)), m = v.map((_, j) => sum(v.slice(Math.max(0, j - 2), j + 3), q => q) / v.slice(Math.max(0, j - 2), j + 3).length), t = Math.max(...m); if (t > 0 && d > 0) o.push({ w, h: hi - bot, s, v: m.map(q => q / t), k: m.indexOf(t) });
      } }
    return o;
  }

  // The mountains of the cover, the goggles and the pass, tallest first: one per run for a trip of up to three days, otherwise one per day.
  // Without any elevation they are plain mountains, one per day, as high as the day was long.
  const memo = new WeakMap(), once = (a, f) => memo.get(a) || (memo.set(a, f(a)), memo.get(a));
  const plain = (d, i) => { const k = 32 + i * 37 % 24, v = Array.from({ length: 90 }, (_, j) => { const t = j <= k ? j / k : (89 - j) / (89 - k); return Math.max(0, t * .96 + t * (1 - t) * .3 * Math.sin(t * 8 + i * 2) + (t > .93 ? .04 : t * .043)); }), m = Math.max(...v); const h = Math.max(1, d.dist); return { h, w: h * (5 + i * 7 % 3), v: v.map(x => x / m), k: v.indexOf(m) }; };
  const range = a => {
    const few = a.days <= 3, R = few ? hills(a.S) : a.byDay.map(d => { const h = hills(d.L); return h.length ? { ...maxBy(h, q => q.h), h: d.vert } : null; }).filter(Boolean), Q = R.length ? R : a.byDay.map(plain);
    return { few, all: R.length === (few ? a.runs : a.days), Q: Q.sort((x, y) => y.h - x.h) };
  };
  function cover(c, a, p, o) {
    const L = TX[lang], { few, all, Q } = once(a, range), n = Q.length, gr = H - 178, y1 = gr + 46, y0 = 800; bg(c, C.blue);
    // All stand on one ground line and each is lower than the one behind it, so every summit shows; the biggest is red.
    Q.forEach((q, i) => {
      const u = n > 1 ? i / (n - 1) : 0, e = at(p, i / n * .55, i / n * .55 + .45), rel = q.h / Q[0].h, h = (y1 - y0) * (i ? .86 - .3 * u - .3 * (1 - rel) : 1) * e, w = h * clamp(q.w / q.h / 5.5, .8, 1.25) * 1.75, x = n === 1 ? W * .46 : W * (.02 + .96 * ((.7 + i * .618) % 1)), k = q.k;
      const P = q.v.map((v, j) => [x + w * (j - k) / 89, y1 - v * h]), tip = P[k]; c.lineJoin = 'round';
      path(c, base(P, y1), true); c.fillStyle = i ? C.blue : C.red; c.fill(); path(c, [...P.slice(k), [last(P)[0], y1], ...[[.02, 0], [.05, .2], [-.01, .38], [.05, .58], [.01, .78]].map(([u, v]) => [tip[0] + w * u, y1 - h * v])], true); c.fillStyle = i ? C.navy : '#d92508'; c.fill();
      path(c, base(P, y1)); c.strokeStyle = C.snow; c.lineWidth = n > 40 ? 4 : n > 14 ? 5 : 7; c.stroke();
    });
    c.fillStyle = C.blue; c.fillRect(0, gr, W, H); c.fillStyle = C.snow; c.fillRect(0, gr - 3, W, n > 14 ? 5 : 7);
    const pw = pill(c, a, W - M, 180, L), full = o.name ? L.named(o.name, title(a, L)) : title(a, L), one = wide(c, full, 76, 'b') * .8 <= IN - (pw && pw + 30), y = one ? 640 : 670;
    if (one) T(c, full, M, 236, 76, 'b', C.snow, { max: IN - (pw && pw + 30) }); else { T(c, o.name, M, 218, 64, 'b', C.snow, { max: IN - (pw && pw + 30) }); T(c, title(a, L), M, 300, 64, 'b', C.snow, { max: IN }); }
    T(c, label(a.key), M - 6, y, 400, 'n', C.snow, { max: IN }); T(c, all && n > 1 ? (few ? L.coverR(n) : L.cover(n)) : a.days > 1 ? `${L.nd(a.days)}　${a.resorts.length > 1 ? L.na(a.resorts.length) : place(a.resorts[0].name, L)}` : place(a.S[0].resort, L), M, y + (one ? 96 : 84), 42, 'm', C.snow, { max: IN }); foot(c, a, o, C.snow, span(a));
  }

  function calendar(c, a, p, o) {
    const L = TX[lang]; bg(c, C.snow);
    if (a.key === 'all' && a.seasons.length > 1) {
      head(c, L.seaH, C.ink); const R = a.seasons.slice(-18), n = R.length, mx = Math.max(...R.map(r => r[1])), h = Math.min(250, 1190 / n), z = Math.min(84, h * .62), lw = wide(c, '88/88', z, 'n') + 30;
      R.forEach(([y, d], i) => { const yy = 330 + i * h, b = h * .74, w = Math.max(10, (IN - lw - 130) * d / mx * at(p, i * .05, i * .05 + .5)); T(c, label('s' + y), M, yy + b / 2 + z * .41, z, 'n', C.ink); rr(c, M + lw, yy, w, b, [0, 12, 12, 0], d === mx ? C.red : C.blue); T(c, d, M + lw + w + 18, yy + b / 2 + z * .41, z, 'n', C.ink); });
      row(c, 1610, [[L.days, a.days, L.day], a.streak > 1 && [L.streak, a.streak, L.day], [L.resorts, a.resorts.length, '']], C.ink); return foot(c, a, o, C.ink);
    }
    // one block of day tiles per month, darker blue for more vertical; the only month of a short season gets a giant numeral
    head(c, L.calH, C.ink); const val = {}; for (const d of a.byDay) val[d.date] = d[a.main]; const mx = a.best[a.main], ms = [...new Set(a.dates.map(d => d.slice(0, 7)))].slice(-12), n = ms.length, leg = a.days > 4;
    const G = ms.map(m => { const f = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1, 1)).getUTCDay(), d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate(); return { m, f, d, w: Math.ceil((f + d) / 7) }; }), wk = sum(G, g => g.w), gap = n > 6 ? 12 : 22, one = n === 1;
    const month = (m, x, y, z, col) => { if (lang === 'en') return T(c, L.mon[m - 1].toUpperCase(), x, y, z, 'n', col); const w = T(c, m, x, y, z, 'n', col); return T(c, '月', x + w + z * .08, y, z * .46, 'b', col); };
    const top = one ? 660 : 300, x0 = one ? M : M + 200, cw = (W - M - x0 + 10) / 7, ch = Math.min(one ? cw : 112, ((leg ? 1470 : 1530) - top - gap * (n - 1)) / wk), z = one ? 300 : Math.min(118, ch * 2.2, lang === 'en' ? 16500 / Math.max(...ms.map(m => wide(c, L.mon[+m.slice(5) - 1].toUpperCase(), 100, 'n'))) : 200); let y = top, k = 0;
    G.forEach(({ m, f, d: N, w }) => {
      month(+m.slice(5), M - (one ? 6 : 0), one ? 590 : y + z * .87, z, one ? C.red : C.ink);
      for (let d = 1; d <= N; d++) {
        const j = f + d - 1, tx = x0 + (j % 7) * cw, ty = y + Math.floor(j / 7) * ch, tw = cw - 10, th = ch - (ch > 60 ? 10 : ch > 36 ? 7 : 4), v = val[m + '-' + String(d).padStart(2, '0')], r = Math.min(16, th * .28); rr(c, tx, ty, tw, th, r, '#e9edf6'); if (v == null) continue;
        const q = at(p, k / a.days * .6, k / a.days * .6 + .4), u = v / mx, g = 1 - q; k++; if (q <= 0) continue; rr(c, tx + tw * g / 2, ty + th * g / 2, tw * q, th * q, r * q, u > .8 ? C.blue : u > .55 ? C.mid : u > .3 ? '#8398f2' : '#b3c0f8'); const dz = Math.min(44, th * .74); if (q > .6 && dz >= 29) T(c, d, tx + tw / 2, ty + th / 2 + dz * .36, dz, 'b', u > .55 ? C.snow : C.ink, { al: 'center' });
      }
      y += w * ch + gap;
    });
    if (leg) { const w = T(c, a.main === 'vert' ? L.most : L.mostD, W - M, 1524, 32, 'm', C.ink, { al: 'right' }), x = W - M - w - 162; ['#b3c0f8', '#8398f2', C.mid, C.blue].forEach((q, i) => rr(c, x + i * 38, 1498, 30, 30, 8, q)); T(c, a.main === 'vert' ? L.less : L.lessD, x - 14, 1524, 32, 'm', C.ink, { al: 'right' }); }
    const bm = {}; a.dates.forEach(d => { bm[d.slice(5, 7)] = (bm[d.slice(5, 7)] || 0) + 1; }); const B = Object.entries(bm).sort((x, y) => y[1] - x[1]);
    row(c, 1610, [[L.days, a.days, L.day], a.streak > 1 ? [L.streak, a.streak, L.day] : [L.firstD, dt(a.dates[0])], B.length > 1 && B[0][1] > B[1][1] && [L.busy, L.mon[+B[0][0] - 1], '', C.red, 'b']], C.ink); foot(c, a, o, C.ink);
  }

  const prefName = (n, full) => { if (lang === 'en') return root.JAPAN.find(x => x[0] === n)[1]; if (lang === 'zh') n = n.replace(/[県広徳静]/g, x => ({ 県: '縣', 広: '廣', 徳: '德', 静: '靜' })[x]); return full || n === '北海道' ? n : n.slice(0, -1); };
  function map(c, a, p, o) {
    const L = TX[lang], got = Object.keys(a.prefs).sort((x, y) => a.prefs[y].length - a.prefs[x].length), n = a.points.length - a.abroad; bg(c, C.navy); head(c, got.length > 1 ? L.mapH(got.length) : L.map1(prefName(got[0], true)), C.snow, n > 1 && L.mapS(n), C.ice);
    // equirectangular at 37 N, Hokkaido to Kyushu; Okinawa has no ski areas and is left off
    const k = Math.cos(37 * Math.PI / 180), sc = 1.02 * (W - 80) / ((14590 - 12930) * k), X = x => 46 + (x - 12930) * k * sc, Y = y => (got.length > 1 || a.abroad ? 400 : 470) + (4560 - y) * sc; c.lineJoin = 'round';
    for (const lit of [0, 1]) for (const [pn, , R] of root.JAPAN) {
      const i = got.indexOf(pn); if ((i >= 0) !== !!lit || pn === '沖縄県') continue; const q = lit ? at(p, i / got.length * .6, i / got.length * .6 + .3) : 0;
      c.beginPath(); for (const r of R) { if (r[1] < 3080) continue; for (let j = 0; j < r.length; j += 2) c[j ? 'lineTo' : 'moveTo'](X(r[j]), Y(r[j + 1])); c.closePath(); }
      c.fillStyle = C.mid; c.fill(); if (q) { c.globalAlpha = q; c.fillStyle = C.yellow; c.fill(); c.globalAlpha = 1; } c.strokeStyle = C.navy; c.lineWidth = 3; c.stroke();
    }
    const q = at(p, .5, 1), D = a.points.filter(([lo, la]) => lo > 128 && lo < 146 && la > 30).map(([lo, la]) => [X(lo * 100), Y(la * 100)]);
    if (n === 1 && D.length === 1 && got[0] && !a.prefs[got[0]].includes('')) { // one ski area gets its name written in the open sea next to it
      const [x, y] = D[0], east = x < 430, tx = east ? 560 : M, ty = Math.max(500, y - (east ? -40 : 250)), nm = place(maxBy(a.resorts, r => r.best.lo > 128 && r.best.lo < 146 ? 1 : 0).name, L), mw = east ? W - M - tx : Math.max(330, x - M - 90), T2 = split(c, nm, 68, 'b', mw), nw = Math.min(mw, Math.max(...T2.map(t => wide(c, t, 68, 'b'))));
      c.globalAlpha = q; c.strokeStyle = C.snow; c.lineWidth = 5; path(c, east ? [[tx + nw, ty + 28], [tx, ty + 28], [x, y]] : [[tx, ty + 28], [tx + nw, ty + 28], [x, y]]); c.stroke(); name(c, nm, tx, ty, 68, C.snow, mw); c.globalAlpha = 1;
    }
    D.forEach(([x, y]) => dot(c, x, y, (n === 1 ? 18 : 13) * q, C.red, C.snow, n === 1 ? 6 : 4));
    const all = got.length > 1 ? got.map(x => prefName(x)) : []; if (a.abroad) all.unshift(L.abroad(a.abroad));
    // as many chips as fit in three rows, then a count of the rest
    const lay = z => { const w = s => wide(c, s, z, 'b') + z * .92, O = []; let x = M, r = 0, i = 0; for (; i < all.length; i++) { const v = w(all[i]); if (x + v > W - M) { x = M; if (++r > 2) break; } O.push([all[i], x, r, v]); x += v + 14; } if (i < all.length) { let t; do { t = O.pop(); i--; } while (t[1] + w('+' + (all.length - i)) > W - M); O.push(['+' + (all.length - i), t[1], t[2], w('+' + (all.length - i))]); } return [O, r]; };
    const z = lay(46)[1] > 1 ? 40 : 46, O = lay(z)[0], rh = z * 1.8; O.forEach(([s, x, r, w]) => { const y = 1545 + r * rh; rr(c, x, y, w, z * 1.5, z, C.yellow); T(c, s, x + z * .46, y + z * 1.1, z, 'b', C.ink); }); foot(c, a, o, C.snow);
  }

  // Tracks on a dark tile: thin for lifts and walking, bold for skiing.
  function tile(c, S, x, y, w, h, q, lw) {
    c.save(); rr(c, x, y, w, h, 28, C.ink); const g = Math.min(w, h) * .12, st = Math.ceil(sum(S, s => s.track.length) / 5000), A = S.map(s => s.track.filter((t, i, T) => i % st === 0 || i === T.length - 1)), pr = fit(A.reduce((a, t) => a.concat(t), []), x + g, y + g, w - 2 * g, h - 2 * g); c.lineJoin = c.lineCap = 'round';
    for (const k of [0, 1]) { c.strokeStyle = k ? C.snow : 'rgba(255,255,255,.38)'; c.lineWidth = k ? lw : lw * .5; c.beginPath(); A.forEach((T, j) => { const n = T.length * q, ele = S[j].hasEle; for (let i = 1; i < T.length && i <= n; i++) if (ele ? (T[i][4] === 2) === !!k : k) { c.moveTo(...pr(T[i - 1])); c.lineTo(...pr(T[i])); } }); c.stroke(); } c.restore();
  }
  function places(c, a, p, o) {
    const L = TX[lang], A = a.resorts, R = A.slice(0, 5), n = R.length, amt = r => a.main === 'vert' ? num(r.vert) + ' m' : x1(r.dist / 1000) + ' km', at_ = r => a.S.filter(s => s.resort === r.name); bg(c, C.yellow);
    if (n === 1) {
      const r = R[0], S = at_(r), run = sum(S, s => s.runs.length); head(c, L.res1, C.ink); const nm = split(c, place(r.name, L), 104, 'b', IN).length > 1; tile(c, S.length > 14 ? S.slice(-14) : S, M, 300, IN, nm ? 1010 : 1100, at(p, 0, 1), S.length > 3 ? 6 : 9);
      name(c, place(r.name, L), M, 1570, 104, C.ink, IN); T(c, [a.days > 1 ? L.nd(r.days) : dt(a.dates[0]), run && L.nr(run), a.days > 1 && amt(r)].filter(Boolean).join('　'), M, 1664, 54, 'm', C.ink, { max: IN }); return foot(c, a, o, C.ink);
    }
    head(c, L.resH(A.length), C.ink); const rest = A.slice(5).map(r => place(r.name, L)), h = (rest.length ? 1290 : 1450) / n;
    R.forEach((r, i) => {
      const q = at(p, i * .12, i * .12 + .5), y = 306 + i * h; c.save(); c.globalAlpha = q; c.translate((1 - q) * 80, 0);
      if (n === 2) { tile(c, [r.best], M, y, IN, h - 220, at(p, i * .12 + .1, 1), 7); name(c, place(r.name, L), M, y + h - 116, 72, C.ink, IN - 340); T(c, L.nd(r.days), W - M, y + h - 146, 52, 'b', C.ink, { al: 'right' }); T(c, amt(r), W - M, y + h - 88, 44, 'm', C.ink, { al: 'right' }); }
      else {
        // name and figures as one block, centred beside the tile
        const d = Math.min(h - 32, 400), x = M + d + 40, w = IN - d - 40, z0 = Math.min(66, d * .3), nm = place(r.name, L), two_ = split(c, nm, z0, 'b', w).length > 1, z = two_ && n > 3 ? z0 * .86 : z0, nz = Math.min(118, d * .4), gap = n > 3 ? 28 : 44, nh = z * .76 + (two_ ? z * 1.18 : 0), ny = y + (d - nh - gap - nz * .86) / 2 + nh, by = ny + gap + nz * .86;
        tile(c, [r.best], M, y, d, d, at(p, i * .12 + .1, 1), n === 3 ? 6 : 5); name(c, nm, x, ny, z, C.ink, w); const m = L.nd(r.days).split(String(r.days)), q2 = T(c, r.days, x, by, nz, 'n', C.ink); T(c, m[1].trim(), x + q2 + 14, by, 40, 'b', C.ink); T(c, amt(r), W - M, by, 44, 'm', C.ink, { al: 'right' });
      }
      c.restore();
    });
    if (rest.length) { // the others by name, in up to two lines
      const y = 306 + 5 * h + 26, O = ['']; let i = 0; for (; i < rest.length; i++) { const s = (last(O) ? L.sep : '') + rest[i], left = rest.length - i - 1, tail = left && O.length === 2 ? wide(c, `${L.sep}+${left}`, 40, 'm') : 0; if (wide(c, last(O) + s, 40, 'm') + tail <= IN) O[O.length - 1] += s; else if (O.length < 2) O.push(rest[i]); else break; }
      if (i < rest.length) O[1] += `${L.sep}+${rest.length - i}`; O.forEach((s, j) => T(c, s, M, y + 34 + j * 56, 40, 'm', C.ink, { max: IN }));
    }
    foot(c, a, o, C.ink);
  }

  function distance(c, a, p, o) {
    const L = TX[lang], q = at(p, 0, .8), km = a.dist / 1000, one = a.days === 1, R = one ? a.S.reduce((x, s) => x.concat(s.runs.map(r => r.d)), []) : a.byDay.map(d => d.dist); bg(c, C.snow); head(c, L.dh, C.ink);
    const kf = v => km >= 1000 ? num(v) : v.toFixed(1); const up = figure(c, kf(km), kf(km * q), 610, 340, C.ink, 'km', 72);
    const f = L.places.filter(x => km >= x[2]).pop(), t = f ? L.far(f[0], f[1], km / f[2] < 1.1 ? '' : xs(km / f[2])) : km >= 34.5 ? L.yam(xs(km / 34.5)) : km >= .38 ? L.lap(xs(km / .4)) : ''; T(c, t, M, 716 - up, 48, 'm', C.ink, { max: IN });
    // Laid end to end on one snaking line: every ski day, or every run of a single day, the longest in yellow. A lone stretch is marked off by the km.
    c.fillStyle = C.red; c.fillRect(0, 800, W, H - 800); const only = R.length < 2, Q = only ? Array.from({ length: clamp(Math.ceil(km), 1, 400) }, (_, i) => Math.min(1000, a.dist - i * 1000)) : R, big = Math.max(...R), tot = sum(Q, v => v), rows = 6, rh = 128, xa = M + 34, xb = W - M - 34, seg = xb - xa, len = rows * seg, y0 = 926;
    const pos = u => { const v = clamp(u, 0, len - .01), r = Math.floor(v / seg), g = v - r * seg; return [r % 2 ? xb - g : xa + g, y0 + r * rh]; }; let acc = 0, hit = false; c.lineCap = 'butt';
    Q.forEach((d, i) => {
      const s0 = acc / tot * len, s1 = (acc += d) / tot * len, e = Math.min(s1, len * q), best = !only && d === big && !hit; if (best) hit = true; if (e <= s0) return; c.strokeStyle = best ? C.yellow : i % 2 ? '#ffb7a9' : C.snow; c.lineWidth = 50; c.beginPath(); c.moveTo(...pos(s0));
      for (let r = Math.floor(s0 / seg) + 1; r * seg < e; r++) { const right = r % 2, x = right ? xb : xa, y = y0 + (r - 1) * rh; c.lineTo(x, y); c.arc(x, y + rh / 2, rh / 2, -Math.PI / 2, Math.PI / 2, !right); } c.lineTo(...pos(e)); c.stroke();
    });
    if (!only) { dot(c, M + 18, 1715, 18, C.yellow); const B = maxBy(a.byDay, d => d.dist); T(c, one ? `${L.farRun}　${x1(big / 1000)} km` : `${L.farDay}　${when(a, B.date)}　${x1(big / 1000)} km`, M + 56, 1731, 44, 'b', C.snow, { max: IN - 56 }); } foot(c, a, o, C.snow);
  }

  function fujiShape(x, y, w, h) { const f = new Path2D(); f.moveTo(x, y + h); f.bezierCurveTo(x + w * .25, y + h * .8, x + w * .36, y + h * .35, x + w * .43, y); f.lineTo(x + w * .47, y + h * .02); f.lineTo(x + w * .52, y); f.lineTo(x + w * .57, y + h * .015); f.bezierCurveTo(x + w * .64, y + h * .35, x + w * .75, y + h * .8, x + w, y + h); f.closePath(); return f; }
  function fuji(c, x, y, w, h, base, shade) {
    const f = fujiShape(x, y, w, h); c.save(); c.fillStyle = base; c.fill(f); c.clip(f); c.fillStyle = shade; c.beginPath(); c.moveTo(x + w * .52, y); c.bezierCurveTo(x + w * .5, y + h * .4, x + w * .62, y + h * .7, x + w * .58, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w, y); c.fill();
    const Z = [[.3, .36], [.37, .28], [.4, .42], [.45, .3], [.49, .47], [.53, .3], [.58, .41], [.62, .27], [.7, .37]].map(([u, v]) => [x + w * u, y + h * v]); path(c, [[x, y], [x + w * .2, y + h * .4], ...Z, [x + w, y]], true); c.fillStyle = C.snow; c.fill();
    c.globalAlpha = .16; path(c, [[x + w * .52, y], ...Z.slice(5), [x + w, y]], true); c.fillStyle = shade; c.fill(); c.restore();
  }
  function vertical(c, a, p, o) {
    const L = TX[lang], q = at(p, 0, .8), f = a.vert / 3776; bg(c, C.ice); head(c, L.vh, C.ink);
    const up0 = figure(c, num(a.vert), num(a.vert * q), 610, 340, C.ink, L.unit, 60);
    T(c, f < 1 ? L.part(f < .01 ? (f * 100).toFixed(1) : Math.min(99, Math.round(f * 100))) : f < 1.05 ? L.fuji1 : L.fuji(xs(f)), M, 716 - up0, 48, 'm', C.ink, { max: IN });
    if (f < 1) {
      // less than one Fuji: the way down it so far
      const x = -330, y = 900, fw = 1740, fh = 880, up = 200 * (1 - at(p, 0, .5)), P = []; dot(c, 850, 1010, 118, C.red); c.save(); c.translate(0, up); fuji(c, x, y, fw, fh, C.blue, C.navy); c.fillStyle = C.navy; c.fillRect(0, y + fh - 2, W, 500);
      for (let i = 0; i <= 200; i++) { const u = i / 200; P.push([x + fw * .475 + Math.sin(u * 26) * (22 + 150 * u) + u * 30, y + 6 + (fh - 60) * u]); } c.lineCap = c.lineJoin = 'round'; c.setLineDash([2, 30]); path(c, P); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 9; c.stroke(); c.setLineDash([]);
      const end = Math.max(2, Math.round(200 * f)), D = P.slice(0, Math.max(2, Math.round(200 * f * at(p, .1, .8)))); path(c, D); c.strokeStyle = C.snow; c.lineWidth = 34; c.stroke(); c.strokeStyle = C.red; c.lineWidth = 20; c.stroke(); const [dx, dy] = last(D); dot(c, dx, dy, 24, C.yellow, C.ink, 8);
      if (p > .7) { c.globalAlpha = at(p, .7, 1); const s = L.left(num(3776 - a.vert)), sw = wide(c, s, 44, 'b') + 48, [ex, ey] = P[end - 1], from = P[Math.max(0, end - 6)][0] > ex, r = ey < 1080 ? false : from ? ex - 44 - sw < 40 : ex + 44 + sw < W - 40; const g = ey < 1080 ? 76 : 44, px = r ? dx + g : dx - g - sw; rr(c, px, dy - 38, sw, 76, 38, C.ink); T(c, s, px + 24, dy + 16, 44, 'b', C.snow); c.globalAlpha = 1; } c.restore(); return foot(c, a, o, C.snow);
    }
    // sun, big Fuji, then a tally: one small Fuji per 3,776 m
    dot(c, 800, 960 + 60 * (1 - q), 128, C.red); fuji(c, -160, 910 + 240 * (1 - q), 1400, 620, C.blue, C.navy); c.fillStyle = C.navy; c.fillRect(0, 1528, W, H);
    const ten = f > 300, F = ten ? f / 10 : f, N = Math.ceil(F - .05), fits = r => { const w = IN / Math.max(5, Math.ceil(N / r)); return r * (w * .56 + 16) <= (ten ? 166 : 216) ? w : 0; }; let lines = 1; for (let r = 2; r < 12; r++) if (fits(r) > fits(lines)) lines = r;
    const per = Math.max(5, Math.ceil(N / lines)), gw = IN / per, gh = gw * .56, step = gh + 16, y0 = 1560 + Math.max(0, ((ten ? 150 : 200) - step * Math.ceil(N / per)) / 2);
    for (let i = 0; i < N; i++) { const x = M + (i % per) * gw, y = y0 + Math.floor(i / per) * step, part = F - i, s = fujiShape(x, y, gw * .9, gh); if (at(p, i / N * .7, i / N * .7 + .3) < .5) continue; if (part < 1) { c.globalAlpha = .3; c.fillStyle = C.ice; c.fill(s); c.globalAlpha = 1; } c.fillStyle = C.snow; if (part < 1) { c.save(); c.beginPath(); c.rect(x, y, gw * .9 * part, gh); c.clip(); c.fill(s); c.restore(); } else c.fill(s); }
    if (ten) T(c, L.ten, W - M, 1766, 32, 'm', C.ice, { al: 'right' }); foot(c, a, o, C.snow);
  }

  // Track of the fastest run as [lon, lat, km/h]. Without elevation there are no runs: take the quickest stretch of the day.
  function quick(s) {
    if (s.fast) return s.fast.p; const T = s.track, k = Math.cos(s.la * Math.PI / 180), V = T.map((t, i) => { const u = T[i - 1], m = i ? (t[3] - u[3]) * 60 : 0; return [t[0], t[1], m > 0 && m < 90 ? Math.min(s.top, Math.hypot((t[0] - u[0]) * k, t[1] - u[1]) * 111320 / m * 3.6) : 0]; });
    let b = 0; V.forEach((v, i) => { if (v[2] > V[b][2]) b = i; }); let i = b, j = b; const go = v => v && (v[2] > s.top * .18 || j - i < 8); while (j - i < 80 && (go(V[i - 1]) || go(V[j + 1]))) { if (go(V[j + 1])) j++; if (go(V[i - 1])) i--; } return V.slice(i, j + 1);
  }
  function speed(c, a, p, o) {
    const L = TX[lang], s = a.topS, q = at(p, 0, .8); bg(c, C.red); head(c, L.spH, C.snow);
    const up = figure(c, a.top.toFixed(1), (a.top * q).toFixed(1), 626, 390, C.snow, 'km/h', 64); T(c, `${when(a, s.date)}　${place(s.resort, L)}`, M, 730 - up, 48, 'm', C.snow, { max: IN });
    // turned so that the run always starts top right and ends bottom left: downhill is down, and it fills the card
    const P = quick(s), [lo, la] = P[0], k = Math.cos(la * Math.PI / 180), R = P.map(t => [(t[0] - lo) * k, t[1] - la]), [ex, ey] = last(R), len = R.reduce((m, t, i) => i ? m + Math.hypot(t[0] - R[i - 1][0], t[1] - R[i - 1][1]) : 0, 0), g = Math.hypot(ex, ey) > len * .3 ? Math.atan2(-1, -.8) - Math.atan2(ey, ex) : 0, [cs, sn] = [Math.cos(g), Math.sin(g)];
    const Q = R.map(([x, y]) => [x * cs - y * sn, x * sn + y * cs]), D = Q.map(fit(Q, M + 50, 840, IN - 100, 780)), n = (P.length - 1) * at(p, .1, 1); let b = 0; P.forEach((t, i) => { if (t[2] > P[b][2]) b = i; }); c.lineCap = 'round'; c.strokeStyle = C.snow;
    let Z = D.map((q, i) => [q[0], q[1], Math.min(P[i][2], a.top), i]); for (let k = 0; k < 3; k++) { const N = [Z[0]]; for (let i = 1; i < Z.length; i++) for (const f of [.25, .75]) N.push(Z[i].map((v, j) => Z[i - 1][j] + (v - Z[i - 1][j]) * f)); N.push(last(Z)); Z = N; } // corners cut three times
    let bp = Z[0]; for (let i = 1; i < Z.length && Z[i][3] <= n; i++) { c.lineWidth = 6 + 50 * (Z[i][2] / a.top) ** 2; path(c, [Z[i - 1], Z[i]]); c.stroke(); if (Math.abs(Z[i][3] - b) < Math.abs(bp[3] - b)) bp = Z[i]; }
    if (n >= b - .01) dot(c, bp[0], bp[1], 34 * at(p, .1 + .8 * b / D.length, 1), C.yellow, C.ink, 10); T(c, L.spS, M, 1731, 42, 'm', C.snow); foot(c, a, o, C.snow);
  }

  function bestday(c, a, p, o) {
    const L = TX[lang], B = a.best, one = a.days === 1, N = [...new Set(B.L.map(s => place(s.resort, L)))]; bg(c, C.snow);
    head(c, one ? L.bd1 : L.bdH, C.ink); const yr = a.key === 'all' ? B.date.slice(0, 4) : '', dw = T(c, dt(B.date), M - 4, 600, 330, 'n', C.red, { max: IN - (yr && wide(c, yr, 110, 'n') + 24) }), nm = N.join(L.sep), more = split(c, nm, 62, 'b', IN).length > 1 ? 66 : 0; if (yr) T(c, yr, M + dw + 24, 600, 110, 'n', C.ink); name(c, nm, M, 706 + more, 62, C.ink, IN);
    const S = B.L.filter(s => s.hasEle && s.track.length > 1), Q = S.reduce((x, s) => x.concat(s.track), []); if (Q.length) {
      const t0 = Math.min(...Q.map(t => t[3])), t1 = Math.max(...Q.map(t => t[3]), t0 + 2), lo = Math.min(...Q.map(t => t[2])), hi = Math.max(...Q.map(t => t[2]), lo + 1), x0 = M, y0 = 1400, h = 480 - more, X = m => x0 + 6 + (m - t0) / (t1 - t0) * (IN - 12), Y = e => y0 - 14 - (e - lo) / (hi - lo) * h;
      c.fillStyle = '#d9deea'; c.fillRect(M, Y(hi) - 1, IN, 3); c.fillRect(M, y0, IN, 3); T(c, `${num(hi)} m`, M, Y(hi) - 18, 36, 'm', C.ink);
      const lg = (Q.some(t => t[4] !== 2) ? [[C.red, L.down, 10], ['#9aa3bd', L.up, 6]] : []).map(([k, s, w]) => [k, s, w, wide(c, s, 36, 'm')]); let x = W - M + 36 - sum(lg, l => l[3] + 98); for (const [k, s, w, v] of lg) { c.fillStyle = k; c.fillRect(x, Y(hi) - 30 - w / 2, 46, w); T(c, s, x + 62, Y(hi) - 18, 36, 'm', C.ink); x += 62 + v + 36; }
      for (const s of S) {
        const T = s.track, D = T.map(t => [X(t[3]), Y(t[2])]); c.save(); c.beginPath(); c.rect(0, 0, X(t0 + (t1 - t0) * at(p, 0, 1)) + (p < 1 ? 0 : 20), H); c.clip(); path(c, [...D, [last(D)[0], y0], [D[0][0], y0]], true); c.fillStyle = C.pink; c.globalAlpha = .5; c.fill(); c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round';
        for (const k of [0, 1]) { c.strokeStyle = k ? C.red : '#9aa3bd'; c.lineWidth = k ? 9 : 5; c.beginPath(); T.forEach((t, i) => { if (i && (t[4] === 2 && t[3] - T[i - 1][3] < 4) === !!k) { c.moveTo(...D[i - 1]); c.lineTo(...D[i]); } }); c.stroke(); } c.restore();
      }
      const st = [1, 2, 5, 10, 15, 30, 60, 120, 180].find(v => (t1 - t0) / v <= 5.5) || 240; for (let m = Math.ceil(t0 / st) * st; m <= t1; m += st) { const x = X(m); c.fillStyle = '#9aa3bd'; c.fillRect(x - 1.5, y0, 3, 14); const s = hm(m).replace(/^0/, ''), v = wide(c, s, 34, 'm') / 2, u = clamp(x, M + v, W - M - v); if (Math.abs(u - x) < 30) T(c, s, u, y0 + 54, 34, 'm', C.ink, { al: 'center' }); }
    }
    const m = B.L.reduce((x, s) => x.concat(s.runs.map(r => r.m)), []).sort((x, y) => x - y), many = one && m.length > 1;
    row(c, 1560, [one ? [many ? L.r1 : L.go, hm(m[0]), ''] : [L.runs, B.runs, L.run], many ? [L.rn, hm(last(m)), ''] : [L.vert, num(B.vert), 'm'], many ? [L.runs, m.length, L.run] : [L.dist, x1(B.dist / 1000), 'km']], C.ink, 140); foot(c, a, o, C.ink);
  }

  function clock(c, a, p, o) {
    // a clock face: each half hour of the day sits where the hour hand would point, evening runs in red outside the morning ones
    const L = TX[lang], D = a.bins, pk = D.indexOf(Math.max(...D)); bg(c, C.ink); head(c, L.clH, C.snow, L.clS, C.ice);
    const slot = Array.from({ length: 24 }, () => [0, 0]); D.forEach((v, i) => { slot[i % 24][i >= 34 || i < 10 ? 1 : 0] += v; }); const mx = Math.max(...slot.map(s => s[0] + s[1])), night = slot.some(s => s[1]), x = W / 2, y = night ? 910 : 940, r0 = 200, r1 = 424, an = h => (h / 12 - .25) * 2 * Math.PI;
    dot(c, x, y, r1 + 14, '#1a2560'); for (let i = 0; i < 24; i++) { c.save(); c.translate(x, y); c.rotate(i / 24 * 2 * Math.PI); c.fillStyle = i % 2 ? '#2c3a86' : '#4a5cc0'; c.fillRect(-2, -r1 - 4, 4, i % 2 ? 14 : 26); c.restore(); }
    slot.forEach((s, i) => { let r = r0; const near = Math.abs((i - pk % 24 + 36) % 24 - 12), q = at(p, .1 + near * .02, .7 + near * .02); s.forEach((v, j) => { if (!v) return; const e = r + (r1 - r0) * v / mx * q, g = .012; c.fillStyle = i === pk % 24 && (pk >= 34 || pk < 10 ? 1 : 0) === j ? C.yellow : j ? C.red : C.ice; c.beginPath(); c.arc(x, y, r, an(i / 2) + g, an(i / 2 + .5) - g); c.arc(x, y, e, an(i / 2 + .5) - g, an(i / 2) + g, true); c.fill(); r = e; }); });
    dot(c, x, y, r0 - 12, C.ink); for (let h = 1; h <= 12; h++) T(c, h, x + Math.cos(an(h)) * (r1 + 60), y + Math.sin(an(h)) * (r1 + 60) + 17, 46, 'b', C.snow, { al: 'center' });
    T(c, L.peak, x, y - 50, 38, 'm', C.snow, { al: 'center', max: 300 }); T(c, hm(pk * 30), x, y + 74, 124, 'n', C.yellow, { al: 'center' });
    if (night) { dot(c, M + 14, 1494, 14, C.red); T(c, L.clN, M + 44, 1506, 36, 'm', C.snow); }
    row(c, 1610, [[L.first, hm(a.firstRun), ''], spent(a, L)], C.snow); foot(c, a, o, C.snow);
  }

  function compare(c, a, p, o) {
    const L = TX[lang], V = a.prev, q = at(p, 0, .8), S = a.key[0] === 's', r = a[a.main] / V[a.main], g = (r - 1) * 100; bg(c, C.yellow); head(c, S ? L.cmpS : L.cmpY, C.ink);
    const rf = v => r >= 10 ? L.times(x1(r * v)) : (g >= 0 ? '+' : '−') + num(Math.abs(g) * v) + '%'; const up = figure(c, rf(1), rf(q), 610, 340, g >= 0 ? C.red : C.ink); T(c, L[a.main], M, 710 - up, 60, 'b', C.ink); if (V.same) T(c, S ? L.sameS : L.sameY, M, 776 - up, 38, 'm', C.ink, { max: IN });
    const old = label(a.key[0] + (+a.key.slice(1) - 1)), R = [[L.days, a.days, V.days, v => num(v) + (L.day && ' ' + L.day)], [L.runs, a.runs, V.runs, v => num(v) + (L.run && ' ' + L.run)], [L.vert, a.vert, V.vert, v => num(v) + ' m'], [L.dist, a.dist / 1000, V.dist / 1000, v => x1(v) + ' km'], [L.top, a.top, V.top, v => v.toFixed(1) + ' km/h']].filter(x => x[1] && x[2]), y0 = V.same ? 850 : 800, h = Math.min(230, (1790 - y0) / R.length), b = h * .235;
    R.forEach(([l, n, m, f], i) => { const y = y0 + i * h, mx = Math.max(n, m), lw = 130, vw = Math.max(wide(c, f(n), 40, 'b'), wide(c, f(m), 40, 'b')) + 20, w = IN - lw - vw; T(c, l, M, y + 34, 40, 'b', C.ink); [[n, C.ink, label(a.key)], [m, '#c79f00', old]].forEach(([v, col, t], j) => { const yy = y + 50 + j * (b + 10), v2 = Math.max(8, w * v / mx * q); T(c, t, M, yy + b / 2 + 13, 36, 'm', C.ink, { max: lw - 16 }); rr(c, M + lw, yy, v2, b, [0, 8, 8, 0], col); T(c, f(v), M + lw + v2 + 16, yy + b / 2 + 14, 40, j ? 'm' : 'b', C.ink); }); }); foot(c, a, o, C.ink);
  }

  // What the goggles see for each rider type: sky from top to bottom, far and near ridge, and something of their own in the sky.
  const LENS = {
    night: [['#0b1026', C.navy, C.blue], C.mid, C.ink, c => { [[-330, -170], [-250, -60], [-190, -200], [60, -180], [150, -230], [330, -70], [360, -200], [-400, -30]].forEach(([x, y], i) => dot(c, x, y, i % 3 ? 5 : 8, C.snow)); c.beginPath(); c.arc(-60, -140, 74, -.9, 2.6); c.arc(-88, -156, 66, 2.45, -.62, true); c.closePath(); c.fillStyle = C.yellow; c.fill(); }],
    early: [['#ffb8cf', '#ff8a1d', C.yellow], C.red, C.ink, c => { for (let i = 0; i < 24; i++) { c.save(); c.translate(70, 40); c.rotate(i / 24 * 2 * Math.PI); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-34, -700); c.lineTo(34, -700); c.fill(); c.restore(); } dot(c, 70, 40, 150, C.snow); }],
    explore: [[C.blue, '#5aa9f0', C.ice], C.snow, C.ink, c => dot(c, -60, -150, 62, C.yellow)],
    home: [[C.yellow, '#ffe768', '#fff3b0'], C.blue, C.ink, c => dot(c, -240, -110, 84, C.red)],
    speed: [[C.red, '#ff5a1d', '#ff8a1d'], '#b81c00', C.ink, c => [[-420, -190, 300], [-60, -215, 420], [-500, -120, 210], [-200, -135, 330], [230, -130, 240], [-380, -50, 420], [120, -60, 360], [-470, 20, 260], [-90, 25, 300], [290, 15, 200]].forEach(([x, y, w], i) => rr(c, x, y, w, i % 3 ? 12 : 22, 11, i % 4 ? C.snow : C.yellow))],
    grind: [[C.red, '#ff8a1d', C.yellow], C.blue, C.ink, c => { c.strokeStyle = C.ink; c.lineWidth = 7; path(c, [[-520, -20], [520, -240]]); c.stroke(); for (const x of [-330, -90, 150, 390]) { const y = -20 - 220 * (x + 520) / 1040; c.fillStyle = C.ink; c.fillRect(x - 3, y, 6, 34); rr(c, x - 38, y + 30, 76, 62, 14, C.ink); rr(c, x - 28, y + 40, 25, 26, 4, C.ice); rr(c, x + 3, y + 40, 25, 26, 4, C.ice); } }],
    weekend: [['#7a1fd0', C.red, '#ff8a1d'], C.blue, C.ink, c => { dot(c, -40, -50, 170, C.yellow); c.fillStyle = '#ff4a1d'; for (let i = 0; i < 5; i++) c.fillRect(-240, -80 + i * 30, 400, 6 + i * 4); }],
    chill: [['#4fb4f2', C.ice, C.snow], C.blue, C.ink, c => { dot(c, -50, -150, 66, C.yellow); for (const [x, y, k] of [[-300, -130, 1], [40, -110, .7], [370, -150, .8]]) { rr(c, x - 110 * k, y, 220 * k, 52 * k, 26 * k, C.snow); dot(c, x - 30 * k, y, 46 * k, C.snow); dot(c, x + 36 * k, y + 6 * k, 34 * k, C.snow); } }]
  };
  function persona(c, a, p, o) {
    const L = TX[lang], [n, why] = L.type[a.type], q = at(p, 0, .7), [sky, far, near, extra] = LENS[a.type], one = a.days === 1; bg(c, C.pink); head(c, L.tyH, C.ink); const nz = Math.min(190, 190 * IN / wide(c, n, 190, 'b')), ny = 268 + nz * .9; T(c, n, M - 4, ny, nz, 'b', C.ink); T(c, why(a), M, ny + 46 + nz * .3, 50, 'm', C.ink, { max: IN });
    // goggles; the lens reflects the ridge of the best day
    c.save(); c.translate(W / 2, 1060 + 80 * (1 - q)); c.rotate(-.06); c.fillStyle = C.ink; c.fillRect(-700, -95, 1400, 190); c.fillStyle = C.red; c.fillRect(-700, -95, 1400, 36); c.fillStyle = C.snow; c.fillRect(-700, -20, 1400, 14); c.fillRect(-700, 20, 1400, 14);
    const g = k => { const f = new Path2D(), w = 455 * k, h = 285 * k; f.moveTo(-w * .75, -h); f.bezierCurveTo(-w * .3, -h * 1.12, w * .3, -h * 1.12, w * .75, -h); f.bezierCurveTo(w * 1.05, -h * .95, w * 1.05, h * .1, w * .86, h * .62); f.bezierCurveTo(w * .7, h * 1.08, w * .3, h * 1.02, w * .17, h * .62); f.bezierCurveTo(w * .08, h * .4, -w * .08, h * .4, -w * .17, h * .62); f.bezierCurveTo(-w * .3, h * 1.02, -w * .7, h * 1.08, -w * .86, h * .62); f.bezierCurveTo(-w * 1.05, h * .1, -w * 1.05, -h * .95, -w * .75, -h); f.closePath(); return f; };
    c.fillStyle = C.ink; c.fill(g(1.07)); const lens = g(.94); c.save(); c.clip(lens); const G = c.createLinearGradient(0, -290, 0, 190); sky.forEach((k, i) => G.addColorStop(i / 2, k)); c.fillStyle = G; c.fillRect(-520, -340, 1040, 680); const front = a.type === 'grind'; if (!front) extra(c);
    const R = once(a, range).Q, range3 = (from, col, y, h, X) => { X.forEach(([x, k], i) => { const m = R[(from + i) % R.length], mh = h * k * q, mw = h * k * 1.9; path(c, base(m.v.map((v, j) => [x + mw * (j - m.k) / 89, y - v * mh]), y), true); c.fillStyle = col; c.fill(); }); c.fillStyle = col; c.fillRect(-520, y - 14, 1040, 400); };
    range3(0, far, 170, 330, a.type === 'home' ? [[60, 1.12]] : a.type === 'explore' ? [[190, 1], [-290, .84], [40, .7], [-140, .62], [330, .74], [-430, .7]] : [[190, 1], [-40, .72], [-290, .84], [420, .66]]); if (front) extra(c); range3(4, near, 250, 200, [[-420, .8], [-170, 1], [90, .7], [330, .95]]);
    c.globalAlpha = .2; c.fillStyle = C.snow; path(c, [[-330, -340], [-190, -340], [-420, 340], [-560, 340]]); c.fill(); path(c, [[-150, -340], [-110, -340], [-340, 340], [-380, 340]]); c.fill(); c.restore(); c.strokeStyle = C.ink; c.lineWidth = 5; c.stroke(lens); c.restore();
    const time = spent(a, L), high = a.maxE > 0 && [L.high, num(a.maxE), 'm'];
    row(c, 1560, !a.longest ? [time, [L.top, a.top.toFixed(1), 'km/h']] : one ? [time, a.type === 'chill' ? high : [L.avg, avg(a), 'km/h']] : [[L.longest, x1(a.longest.d / 1000), 'km'], high], C.ink, 140); foot(c, a, o, C.ink);
  }

  // Bars under the pass. One day: its timeline with a bar for every run. Otherwise the calendar, with a bar for every ski day.
  function bars(c, a, x, y, w, h) {
    const B = [], day = d => Date.parse(d + 'T00:00:00Z') / 864e5; let t0, t1, tick;
    if (a.days === 1) { const Q = a.S.reduce((o, s) => o.concat(s.track), []), R = a.S.reduce((o, s) => o.concat(s.runs), []); t0 = Math.min(...Q.map(t => t[3])); t1 = Math.max(...Q.map(t => t[3]), t0 + 1); R.forEach(r => B.push([r.m, r.z / 60])); tick = (t1 - t0) / 90; }
    else { const f = a.dates[0], l = last(a.dates), e = Date.UTC(+l.slice(0, 4), +l.slice(5, 7), 1) / 864e5; t0 = day(f.slice(0, 7) + '-01'); t1 = Math.max(e, t0 + 121); a.dates.forEach(d => B.push([day(d), 1])); tick = Math.max(1, (t1 - t0) / 130); }
    const X = t => x + (t - t0) / (t1 - t0) * w, on = B.map(([t, d]) => [X(t), Math.max(4, d / (t1 - t0) * w * .82)]); c.fillStyle = C.ink; for (let t = t0, i = 0; t < t1 - tick / 2; t += tick, i++) { const u = X(t); if (!on.some(([v, d]) => u > v - 5 && u < v + d + 2)) c.fillRect(u, y, i % 7 ? 2 : 4, h * .72); } c.fillStyle = C.red; on.forEach(([v, d]) => { d = Math.min(d, x + w - v); if (d < 44) return c.fillRect(v, y, d, h); for (let u = 0, i = 0; u < d; i++) { const b = [16, 7, 12, 22, 5][i % 5]; c.fillRect(v + u, y, Math.min(b, d - u), h); u += b + [6, 9, 5][i % 3]; } });
  }
  function pass(c, a, p, o) {
    const L = TX[lang], q = at(p, 0, .6), one = a.days === 1, kind = one ? L.pass1 : a.key === 'all' ? L.passL : a.key[0] === 'y' ? L.passY : L.pass, x = M, y = 172, w = IN, h = 1566, hh = 466, dark = '#d92508'; bg(c, C.blue); c.save(); c.translate(0, -120 * (1 - q)); // it drops in from above
    rr(c, x + 18, y + 22, w, h, 56, C.navy); rr(c, x, y, w, h, 56, C.snow); c.save(); rr(c, x, y, w, h, 56); c.clip(); c.fillStyle = C.red; c.fillRect(x, y, w, hh);
    once(a, range).Q.slice(0, 5).forEach((m, i) => { const mh = 300 - i * 34, mw = mh * 1.9, cx = x + w * [.62, .18, .9, .4, .02][i]; path(c, base(m.v.map((v, j) => [cx + mw * (j - m.k) / 89, y + hh - v * mh]), y + hh), true); c.fillStyle = i % 2 ? '#e52d10' : dark; c.fill(); }); c.restore(); rr(c, W / 2 - 80, y + 38, 160, 34, 17, C.blue);
    const pw = pill(c, a, x + w - 50, y + 112, L, C.ink), room = w - 106 - (pw ? pw + 30 : 0); if (o.name && split(c, o.name, 52, 'b', room).length > 1) name(c, o.name, x + 56, y + 200, 52, C.snow, room); else { if (o.name) T(c, kind, x + 56, y + 126, 38, 'm', C.snow, { max: room }); T(c, o.name || kind, x + 56, y + (o.name ? 204 : 172), 68, 'b', C.snow, { max: room }); }
    const lw = T(c, one ? dt(a.dates[0]) : label(a.key), x + w - 50, y + hh - 44, 224, 'n', C.snow, { al: 'right', max: 420 }); T(c, L.type[a.type][0], x + 56, y + hh - 46, 60, 'b', C.snow, { max: w - 106 - lw - 36 });
    const time = spent(a, L), ele = a.vert > 0, G = [!one && [L.days, a.days, L.day], ele && [L.runs, num(a.runs), L.run], ele && [L.vert, num(a.vert), 'm'], [L.dist, x1(a.dist / 1000), 'km'], [L.top, a.top.toFixed(1), 'km/h'], one || a.resorts.length < 2 ? time : [L.resorts, a.resorts.length, ''], one && (!ele ? [L.avg, avg(a), 'km/h'] : a.runs > 1 ? [L.longest, x1(a.longest.d / 1000), 'km'] : [L.high, num(a.maxE), 'm'])].filter(Boolean).slice(0, 6);
    const rows = Math.ceil(G.length / 2), rh = 636 / rows, z = rows > 2 ? 122 : 136, cw = (w - 112 - 40) / 2; G.forEach(([l, v, u], i) => { const gx = x + 56 + (i % 2) * (cw + 40), gy = y + hh + 72 + Math.floor(i / 2) * rh, m = cw - (u ? wide(c, u, 40, 'b') + 16 : 0); T(c, l, gx, gy, 34, 'm', C.ink); const k = T(c, v, gx, gy + z * 1.13, z, 'n', C.ink, { max: m }); if (u) T(c, u, gx + k + 16, gy + z * 1.13, 40, 'b', C.ink); });
    c.fillStyle = '#d9deea'; c.fillRect(x + 56, y + 1144, w - 112, 3); const many = a.resorts.length > 1 && !one, once1 = many && a.resorts[0].days < 2; // nowhere is home yet when every area was visited once
    T(c, once1 ? `${L.bdH}　${dt(a.best.date)}` : many ? L.fav : L.at, x + 56, y + 1204, 34, 'm', C.ink); const home = once1 ? [...new Set(a.best.L.map(s => place(s.resort, L)))].join(L.sep) : a.resorts[0].name || !pref ? place(a.resorts[0].name, L) : pref; T(c, home, x + 56, y + 1282, 64, 'b', C.ink, { max: w - 112 });
    bars(c, a, x + 56, y + 1346, w - 112, 160); c.restore(); foot(c, a, { ...o, name: '' }, C.snow);
  }

  // ---- the deck: cards that would be empty or repeat another one are left out, and neighbours never share a ground colour
  const CARDS = { cover, calendar, map, places, distance, vertical, speed, bestday, clock, compare, friends: (...x) => root.Friends.draw(...x), persona, pass }; // friends.js draws its own
  const deck = a => {
    const ele = a.vert > 0, one = a.days === 1, ok = { calendar: !one, map: Object.keys(a.prefs).length > 0, places: !one || a.runs !== 1, distance: a.dist > 0, vertical: ele, speed: a.top > 0, bestday: ele, clock: !one && a.runs > 0, compare: !one && !!a.prev && a.prev[a.main] > 0, friends: !!(root.Friends && a.friends && a.friends.length) };
    const order = one && ele ? ['cover', 'bestday', 'map', 'places', 'distance', 'vertical', 'speed', 'friends', 'persona', 'pass'] : ele ? Object.keys(CARDS) : ['cover', 'calendar', 'map', 'distance', 'places', 'speed', 'compare', 'friends', 'persona', 'pass'];
    return order.filter(k => ok[k] !== false);
  };
  function draw(c, id, a, p, o) { lang = o.lang; pref = Object.keys(a.prefs).find(k => a.prefs[k].includes('')) || ''; pref = pref && prefName(pref, true); nowhere = pref && TX[lang].unkP(pref); c.save(); c.clearRect(0, 0, W, H); CARDS[id](c, a, p, o); c.restore(); }
  // Load exactly the glyphs the deck uses, so no card is exported with a fallback face.
  async function fonts(a, o) {
    const k = document.createElement('canvas'); k.width = k.height = 1; const c = k.getContext('2d'); rec = {}; for (const id of deck(a)) draw(c, id, a, 1, o); const r = rec; rec = null;
    await Promise.race([Promise.allSettled(Object.entries(r).map(([f, s]) => document.fonts.load(f.replace('SZ', 40), [...new Set(s + '0123456789.,:')].join('')))), new Promise(z => setTimeout(z, 6000))]);
  }
  root.Cards = { kit: { T, bg, rr, head, foot, at, wide, C, M }, TX, W, H, deck, draw, fonts, label, num, short, hm, x1 };
})(globalThis);
