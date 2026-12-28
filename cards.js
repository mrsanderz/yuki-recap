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
  const C = { ink: '#10263b', deep: '#17354f', sea: '#2f6d9a', mid: '#79a9cd', ice: '#cfe3f2', snow: '#ffffff', hot: '#ee6a35', rust: '#b8420f', gold: '#f6c64b' };
  const s_ = (n, w) => `${n} ${w}${+n === 1 ? '' : 's'}`, pct = x => Math.round(x * 100);
  const TX = {
    zh: {
      season: '雪季回顧', recap: '滑雪年度回顧', life: '生涯滑雪回顧', named: (n, s) => `${n} 的${s}`, so: '進行中', fin: '已封板', sample: '示範資料',
      days: '滑雪天數', runs: '趟數', dist: '滑行距離', vert: '累積落差', top: '最高時速', resorts: '雪場', day: '天', run: '趟', nd: n => `${n} 天`, nr: n => `${n} 趟`, na: n => `${n} 座雪場`,
      rackH: b => b ? '一塊雪板就是一天' : '一根雪板就是一天', rackS: '越高，那天滑得越多',
      vh: '你一共往下滑了', unit: '公尺', fuji: x => `等於從富士山頂滑到海平面 ${x} 次`, fuji1: '差不多是從富士山頂滑到海平面', part: x => `從富士山頂往下滑，已經滑完 ${x}%`, left: x => `還剩 ${x} m`, ten: '一座代表 10 次',
      dh: '你一共滑了', lap: x => `等於繞操場 ${x} 圈`, yam: x => `等於繞山手線 ${x} 圈`, far: (a, b, x) => x ? `等於${a}到${b}直線距離的 ${x} 倍` : `差不多是${a}到${b}的直線距離`, places: [['台北', '台中', 132], ['台北', '高雄', 295], ['東京', '大阪', 403], ['東京', '札幌', 833], ['札幌', '福岡', 1419], ['台北', '東京', 2107]], farDay: '滑最遠的一天', farRun: '最長一趟',
      mapH: n => `點亮了 ${n} 個都道府縣`, map1: n => `點亮了${n}`, mapS: n => `每一個點都是一座去過的雪場，共 ${n} 座`, abroad: n => `海外 ${n} 座`,
      yrH: y => `${y} 年的每個月`, yrBest: '最猛的月份', yrMon: '有滑雪的月份', yrMonU: '個月', topH: (n, y) => `${y} 年最猛的 ${n} 天`, topS: ['照當天的累積落差排名', '照當天的滑行距離排名'], cmpS: '跟上一季比', cmpY: '跟去年比', sameS: d => `上一季也只算到 ${d}`, sameY: d => `去年也只算到 ${d}`, times: x => `${x} 倍`,
      seaH: '每一季的滑雪天數', resH: n => `你去了 ${n} 座雪場`, res1: '你滑過的路線', more: n => `還有 ${n} 座`, unk: '未命名雪場', unkP: p => `${p}的雪場`, sep: '、',
      calH: '這些日子你在雪上', streak: '最長連滑', firstD: '第一天', busy: '最瘋的月份', less: '落差少', lessD: '滑得少', most: '多', mostD: '多',
      spH: '最快的那一刻', bdH: '最猛的一天', bd1: '你的滑雪日', r1: '第一趟', rn: '最後一趟', go: '出發', up: '搭纜車', down: '滑行',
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
      rackH: b => b ? '1枚の板が、1日分' : '1本の板が、1日分', rackS: '高いほど、よく滑った日',
      vh: '滑り降りた標高差', unit: 'メートル', fuji: x => `富士山の頂上から海抜0mまで ${x}回分`, fuji1: '富士山の頂上から海抜0mまでとほぼ同じ', part: x => `富士山の頂上から ${x}% 滑り降りたところ`, left: x => `残り ${x} m`, ten: '1つで10回分',
      dh: '滑った距離', lap: x => `400mトラック ${x}周分`, yam: x => `山手線 ${x}周分`, far: (a, b, x) => x ? `${a}〜${b}の直線距離の${x}倍` : `${a}〜${b}の直線距離とほぼ同じ`, places: [['東京', '長野', 178], ['東京', '大阪', 403], ['東京', '札幌', 833], ['札幌', '福岡', 1419], ['札幌', '那覇', 2247]], farDay: 'いちばん長く滑った日', farRun: '最長の1本',
      mapH: n => `${n}都道府県で滑った`, map1: n => `${n}で滑った`, mapS: n => `点は訪れたスキー場、全${n}か所`, abroad: n => `海外 ${n}か所`,
      yrH: y => `${y}年の月ごと`, yrBest: 'いちばん滑った月', yrMon: '滑った月の数', yrMonU: 'か月', topH: (n, y) => `${y}年のベスト${n}デー`, topS: ['その日の累積標高差の順', 'その日の滑走距離の順'], cmpS: '昨シーズンと比べて', cmpY: '去年と比べて', sameS: d => `昨シーズンも ${d} までの記録で比較`, sameY: d => `去年も ${d} までの記録で比較`, times: x => `${x}倍`,
      seaH: 'シーズン別の滑走日数', resH: n => `${n}か所のゲレンデへ`, res1: '滑ったライン', more: n => `ほか${n}か所`, unk: '名称未設定', unkP: p => `${p}のスキー場`, sep: '、',
      calH: '雪の上にいた日', streak: '最長連続', firstD: '初滑り', busy: 'いちばん滑った月', less: '標高差 小', lessD: '距離 小', most: '大', mostD: '長',
      spH: 'いちばん速かった瞬間', bdH: 'いちばん滑った日', bd1: 'この日の滑走', r1: '1本目', rn: '最後の1本', go: 'スタート', up: 'リフト', down: '滑走',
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
      rackH: b => b ? 'One board for every day' : 'One ski for every day', rackS: 'The taller, the more you covered',
      vh: 'You descended', unit: 'metres', fuji: x => `${x} times from Mt. Fuji's summit to the sea`, fuji1: "About Mt. Fuji's summit down to the sea", part: x => `${x}% of the way down Mt. Fuji`, left: x => `${x} m to go`, ten: 'Each one stands for 10',
      dh: 'You covered', lap: x => `${s_(x, 'lap')} of a running track`, yam: x => `${s_(x, 'lap')} of Tokyo's Yamanote line`, far: (a, b, x) => x ? `${x} times ${a} to ${b}, as the crow flies` : `About ${a} to ${b}, as the crow flies`, places: [['Tokyo', 'Nagano', 178], ['Tokyo', 'Osaka', 403], ['Tokyo', 'Sapporo', 833], ['Sapporo', 'Fukuoka', 1419], ['Sapporo', 'Naha', 2247]], farDay: 'Longest day', farRun: 'Longest run',
      mapH: n => `${n} prefectures lit up`, map1: n => `${n} lit up`, mapS: n => `Every dot is a ski area you visited, ${n} in all`, abroad: n => `${n} abroad`,
      yrH: y => `Your ${y}, month by month`, yrBest: 'Biggest month', yrMon: 'Months on snow', yrMonU: '', topH: (n, y) => `Top ${n} days of ${y}`, topS: ['Ranked by vertical', 'Ranked by distance'], cmpS: 'Against last season', cmpY: 'Against last year', sameS: d => `Last season counted up to ${d}`, sameY: d => `Last year counted up to ${d}`, times: x => `${x}×`,
      seaH: 'Days by season', resH: n => `You visited ${n} ski areas`, res1: 'The lines you took', more: n => `and ${n} more`, unk: 'Unnamed ski area', unkP: p => `Ski area in ${p}`, sep: ', ',
      calH: 'Your days on snow', streak: 'Best streak', firstD: 'First day', busy: 'Busiest month', less: 'less vertical', lessD: 'less distance', most: 'more', mostD: 'more',
      spH: 'Your fastest moment', bdH: 'Your biggest day', bd1: 'Your day on snow', r1: 'First run', rn: 'Last run', go: 'Start', up: 'Lift', down: 'Downhill',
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
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => 1 - (1 - clamp(t, 0, 1)) ** 3, at = (p, a, b) => ease((p - a) / (b - a));
  const short = n => n.length > 6 ? n.replace(/(スノーリゾート|リゾートスキー場|スキーリゾート|温泉スキー場|高原スキー場|スキー場)$/, m => m.startsWith('温泉') ? '温泉' : m.startsWith('高原') ? '高原' : '').trim() || n : n;
  const two = y => String(y % 100).padStart(2, '0'), label = k => k === 'all' ? 'ALL' : k[0] === 'y' ? k.slice(1) : two(+k.slice(1)) + '/' + two(+k.slice(1) + 1);
  const title = (a, L) => a.key === 'all' ? L.life : a.key[0] === 's' ? L.season : L.recap, dt = d => +d.slice(5, 7) + '/' + +d.slice(8), place = (r, L) => short(r) || nowhere || L.unk;
  const when = (a, d) => (a.key === 'all' ? d.slice(0, 4) + '/' : '') + dt(d);
  const span = a => a.days === 1 ? a.dates[0].replace(/-0?/g, '/') : a.key === 'all' ? a.dates[0].slice(0, 4) + ' – ' + a.dates[a.days - 1].slice(0, 4) : dt(a.dates[0]) + ' – ' + dt(a.dates[a.days - 1]);
  const last = L => L[L.length - 1], sum = (L, f) => L.reduce((a, x) => a + f(x), 0), maxBy = (L, f) => L.reduce((a, x) => f(x) > f(a) ? x : a);

  // ---- drawing helpers
  let rec = null, px = null, lang = 'zh', nowhere = '', pref = ''; // what to call a ski area without a name: by its prefecture when known
  const fam = k => k === 'n' ? '400 SZpx Anton, "Noto Sans TC", sans-serif' : (k === 'b' ? '900' : '500') + (lang === 'ja' ? ' SZpx "Noto Sans JP", "Noto Sans TC", sans-serif' : ' SZpx "Noto Sans TC", "Noto Sans JP", sans-serif');
  const font = (c, z, k) => { c.font = fam(k).replace('SZ', z); }, wide = (c, s, z, k) => { if (px) return px.wide(c, s, z, k); font(c, z, k); return c.measureText(String(s)).width; };
  // T draws one line; max shrinks it to fit. Returns the drawn width.
  function T(c, s, x, y, z, k, col, o) {
    o = o || {};
    s = String(s); if (px) return px.text(c, s, x, y, z, k, col, o); if (rec) { const f = fam(k); rec[f] = (rec[f] || '') + s; }
    let w = wide(c, s, z, k); if (o.max && w > o.max) w = wide(c, s, z *= o.max / w, k);
    c.fillStyle = col; c.textAlign = o.al || 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); return w;
  }
  // A big figure that counts up: size and unit stay where the final value puts them, unless the digits in between run wider.
  // One that has to shrink rises by half the height it lost; returns that, for the line below it.
  function figure(c, fin, cur, y, z, col, unit, uz) {
    const g = uz * .36, max = IN - (unit ? wide(c, unit, uz, 'b') + g : 0), z0 = z; if (px) z = px.size(fin, z, max); const w = wide(c, fin, z, 'n'), k = Math.min(1, max / w), up = px ? Math.max(0, z0 - z) * .43 : (1 - k) * z * .43, v = T(c, cur, M - 4, y - up, z * k, 'n', col, { max });
    if (unit) T(c, unit, M + Math.max(w * k, v) + g, y - up, uz, 'b', col); return up;
  }
  // Break a name into two lines when one would have to shrink below 85 %, at the most natural place near the middle.
  function split(c, s, z, k, max) {
    if (wide(c, s, px ? 34 : z, k) * (px ? 1 : .85) <= max && (!px || z < 57 || s.length < 12 || wide(c, s, z, k) <= max)) return [s]; let best = null, bw = 1e9;
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = s.slice(i); if (/[ーッャュョァィゥェォヶっゃゅょ、。）)」・\s]/.test(b)) continue;
      const cost = /[\s　]/.test(a) || /[（(「]/.test(b) ? 0 : /[A-Za-z0-9'.]/.test(a) && /[A-Za-z0-9'.]/.test(b) ? 9 : /^(スキー|スノー|リゾート|ゲレンデ|ファミリー|パーク|マウンテン|国際|高原|温泉|の)/.test(r) || a === '・' ? .1 : 1.2;
      const w = Math.max(wide(c, s.slice(0, i).trim(), z, k), wide(c, r, z, k)) + cost * max * .25; if (w < bw) { bw = w; best = i; }
    }
    return best ? [s.slice(0, best).trim(), s.slice(best)] : [s];
  }
  // The same, drawn; y is the baseline of the last line. All lines share one size.
  function name(c, s, x, y, z, col, max, k = 'b') { const L = split(c, s, z, k, max); z = Math.min(z, ...L.map(t => z * max / wide(c, t, z, k))); while (px && z > 57 && L.some(t => wide(c, t, z, k) > max)) z -= 18; L.forEach((t, i) => T(c, t, x, y - (L.length - 1 - i) * z * 1.18, z, k, col, px && { max })); return L.length > 1 ? z * 1.18 : 0; }
  const bg = (c, col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };
  // Pictures from art.js, decoded by fonts(). A card drawn before that shows plain colour where a picture goes.
  const IMG = {}; let art = null, HILLS = null;
  let cam = 1; // how far the camera has settled while a card comes in
  const scene = (c, k, col, veil) => { if (px && px.scene(c, k)) return; const z = /japan|aerial|jacket/.test(k) ? 1 : 1 + .16 * (1 - cam); bg(c, col); if (IMG[k]) c.drawImage(IMG[k], W / 2 * (1 - z), 1050 * (1 - z), W * z, H * z); if (veil) bg(c, veil); };
  const pic = (c, k, x, y, w, h) => { if (px) { const q = px.pic(c, k, x, y, w, h); if (q) return q; } const i = IMG[k]; if (i) c.drawImage(i, x, y, w, h || w * i.height / i.width); return i ? h || w * i.height / i.width : 0; };
  const loadArt = () => art || (art = (async () => {
    for (let i = 0; !root.ART && i < 600; i++) await new Promise(r => setTimeout(r, 50));
    await Promise.all(Object.entries(root.ART || {}).map(([k, u]) => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; r(); }; i.onerror = r; i.src = 'data:image/webp;base64,' + u; })));
    const G = root.TERRAIN; if (G) await new Promise(r => { // heights come as grey squares in one picture
      const i = new Image(); i.onerror = r; i.onload = () => { try { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, i.width, i.height).data, px = new Uint8Array(d.length / 4); for (let k = 0; k < px.length; k++) px[k] = d[k * 4]; HILLS = { n: G.n, cols: G.cols, w: i.width, px, list: G.areas.split('\n').map((l, i) => { const [name, la, lo, side, a, b] = l.split('|'); return { i, name, la: +la, lo: +lo, side: +side, lo_: +a, hi_: +b }; }) }; } catch { } r(); }; i.src = G.img;
    });
    if (!root.ART) art = null;
  })());
  // Loose snow thrown up at (x, y) over a width s, away from the direction of travel. The same flakes every time.
  function spray(c, x, y, s, dir, n, q = 1) {
    let z = 7; const r = () => (z = z * 16807 % 2147483647) / 2147483647; c.fillStyle = C.snow; const Q = [];
    for (let i = 0; i < n; i++) { const u = r() ** .8, a = r() * 1.1 - .12, d = s * u * q, e = .25 + r() * .6, k = 1 + r() * s * .024 * (1.2 - u); if (px) { if (i % 4 === 0) Q.push([x + dir * d * Math.cos(a), y - d * Math.sin(a) * .9 + u * u * s * .22, k, e < .4 && '#c6e4fd']); continue; } c.globalAlpha = e * (1 - u * .75); c.beginPath(); c.arc(x + dir * d * Math.cos(a), y - d * Math.sin(a) * .9 + u * u * s * .22, k, 0, 7); c.fill(); } if (px) px.specks(c, Q); c.globalAlpha = 1;
  }
  const flakes = (c, n, p, a = .8) => { let z = 11; const r = () => (z = z * 16807 % 2147483647) / 2147483647; const Q = []; c.fillStyle = C.snow; for (let i = 0; i < n; i++) { const k = 1.5 + r() * 4.5, e = .3 + r() * .7; if (px) { Q.push([r() * W + (1 - p) * 40 * k, (r() * H + p * 60 * k) % H, k * .8]); continue; } c.globalAlpha = a * e; c.beginPath(); c.arc(r() * W + (1 - p) * 40 * k, (r() * H + p * 60 * k) % H, k, 0, 7); c.fill(); } if (px) px.specks(c, Q); c.globalAlpha = 1; };
  const panel = (c, x, y, w, h) => { c.save(); c.shadowColor = 'rgba(16,38,59,.28)'; c.shadowBlur = 40; c.shadowOffsetY = 14; rr(c, x, y, w, h, 36, 'rgba(250,252,254,.93)'); c.restore(); };
  const rr = (c, x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (col) { c.fillStyle = col; c.fill(); } };
  const dot = (c, x, y, r, col, ring, lw) => { if (px && r < 24) return px.dot(c, x, y, r, col, ring); c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fillStyle = col; c.fill(); if (ring && r > 1) { c.strokeStyle = ring; c.lineWidth = lw; c.stroke(); } };
  const base = (P, y) => [[P[0][0], y], ...P, [last(P)[0], y]]; // a profile standing on the line y
  const path = (c, P, close) => { c.beginPath(); P.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); if (close) c.closePath(); };
  const head = (c, s, col, sub, sc) => { const d = (1 - cam) * 70, g = c.globalAlpha; c.globalAlpha = g * cam; T(c, s, M, 236 - d, 76, 'b', col, { max: IN }); if (sub) T(c, sub, M, 312 - d, 42, 'm', sc || col, { max: IN }); c.globalAlpha = g; };
  function foot(c, a, o, col, left) {
    const L = TX[lang], t = left || (a.key === 'all' ? L.life : label(a.key) + ' ' + title(a, L)), r = o.sample ? L.sample : 'YUKI RECAP', full = o.name && !left ? o.name + '　' + t : t, room = IN - wide(c, r, 34, 'b') - 40;
    T(c, wide(c, full, 34, 'b') <= room ? full : t, M, H - 84, 34, 'b', col, { max: room }); T(c, r, W - M, H - 84, 34, 'b', col, { al: 'right' });
  }
  // Labelled figures side by side: an even grid when they fit it, otherwise packed, shrinking together. S: [label, value, unit, colour, font]
  // A finished number on its way up from zero; clock times and words stay as they are. `now` is how far the card has come in.
  let now = 1; const cnt = (v, q) => { const t = String(v); if (q >= 1 || !/^[\d,]+(\.\d+)?$/.test(t)) return v; const n = +t.replace(/,/g, '') * q, d = (t.split('.')[1] || '').length; return d ? n.toFixed(d) : num(n); };
  function row(c, y, S, col, z = 122, x = M, w = IN) {
    S = S.filter(Boolean); const n = S.length, need = z => S.map(([l, v, u, , k]) => Math.max(wide(c, l, 34, 'm'), wide(c, v, z * (k ? .8 : 1), k || 'n') + (u ? z * .12 + wide(c, u, 40, 'b') : 0)));
    let N = need(z); while (z > 56 && sum(N, q => q) + 44 * (n - 1) > w) N = need(z -= 4);
    const cell = (w + 40) / n, grid = N.every((q, i) => q <= cell - (i < n - 1 ? 44 : 40)), gap = n > 1 ? Math.min(120, (w - sum(N, q => q)) / (n - 1)) : 0; let X = x;
    S.forEach(([l, v, u, vc, k], i) => { if (grid) X = x + i * cell; T(c, l, X, y, 34, 'm', col); const zz = z * (k ? .8 : 1), q = wide(c, v, zz, k || 'n'); T(c, cnt(v, at(now, .1 + i * .12, .7 + i * .12)), X, y + z * 1.13 - (k ? z * .04 : 0), zz, k || 'n', vc || col); if (u) T(c, u, X + q + z * .12, y + z * 1.13, 40, 'b', col); X += N[i] + gap; });
  }
  const spent = (a, L) => a.move < 7200 ? [L.time, Math.max(1, Math.round(a.move / 60)), L.min] : [L.time, x1(a.move / 3600), L.hr];
  function pill(c, a, right, y, L, col = C.rust) { if (!a.open && (!a.closed || a.key[0] === 'y')) return 0; const s = a.open ? L.so : L.fin, w = wide(c, s, 34, 'b') + 48; rr(c, right - w, y, w, 60, 30, a.open ? C.gold : col); T(c, s, right - w + 24, y + 42, 34, 'b', a.open ? C.ink : C.snow); return w; }
  // Project lon/lat into a box, north up, equal scale.
  function fit(P, x, y, w, h) {
    let a = 1e9, b = -1e9, q = 1e9, r = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); q = Math.min(q, p[1]); r = Math.max(r, p[1]); }
    const k = Math.cos((q + r) / 2 * Math.PI / 180), s = Math.min(w / Math.max(1e-6, (b - a) * k), h / Math.max(1e-6, r - q));
    return p => [x + w / 2 + (p[0] - (a + b) / 2) * k * s, y + h / 2 - (p[1] - (q + r) / 2) * s];
  }

  function cover(c, a, p, o) {
    const L = TX[lang], q = at(p, 0, .85), w = 1 - q; scene(c, 'day', '#5f9ccb'); c.save();
    if (o.ride === 'board') { // in the air over the slope, its shadow on the snow below
      c.fillStyle = 'rgba(28,62,100,.26)'; c.filter = 'none'; c.beginPath(); c.ellipse(560 - 900 * w, 1640, 250 - 60 * q, 34, -.06, 0, 7); c.fill(); spray(c, 520 - 500 * w, 1655, 230, -1, 420, q); c.save(); c.translate(590 - 1000 * w, 1225 + 420 * w - 700 * w * q); c.rotate(-.7 * w); pic(c, 'board1', -340, -375, 680); c.restore();
    } else { c.translate(-1000 * w, -330 * w); c.fillStyle = 'rgba(28,62,100,.24)'; c.beginPath(); if (px) c.ellipse(690, 1636, 250, 32, .2, 0, 7); else c.ellipse(620, 1642, 330, 26, .04, 0, 7); c.fill(); pic(c, 'ski1', 170, 1070, 790); if (px) { spray(c, 560, 1600, 330, -1, 900, q); spray(c, 720, 1650, 170, -1, 240, q); } else spray(c, 330, 1650, 330, -1, 900, q), spray(c, 560, 1660, 150, -1, 240, q); }
    c.restore(); flakes(c, 70, p, .7);
    const pw = pill(c, a, W - M, 180, L), full = o.name ? L.named(o.name, title(a, L)) : title(a, L), one = wide(c, full, 76, 'b') * .8 <= IN - (pw && pw + 30), y = one ? 640 : 670;
    if (one) T(c, full, M, 236, 76, 'b', C.snow, { max: IN - (pw && pw + 30) }); else { T(c, o.name, M, 218, 64, 'b', C.snow, { max: IN - (pw && pw + 30) }); T(c, title(a, L), M, 300, 64, 'b', C.snow, { max: IN }); }
    c.globalAlpha = at(p, 0, .3); T(c, label(a.key), M - 6, y - 220 * (1 - at(p, 0, .5)), 400, 'n', C.snow, { max: IN }); c.globalAlpha = at(p, .4, .8); const n = a.S.reduce((x, s) => x + s.runs.length, 0);
    T(c, [L.nd(Math.max(1, Math.round(a.days * at(p, .35, .95)))), a.resorts.length > 1 ? L.na(Math.max(1, Math.round(a.resorts.length * at(p, .35, .95)))) : n && L.nr(Math.max(1, Math.round(n * at(p, .35, .95))))].filter(Boolean).join('　'), M, y + (one ? 96 : 84), 50, 'b', C.snow, { max: IN }); c.globalAlpha = 1; foot(c, a, o, C.ink, span(a));
  }

  function calendar(c, a, p, o) {
    const L = TX[lang]; if (px) bg(c, '#ffffff'); else scene(c, 'snow', '#eef4f9', 'rgba(255,255,255,.35)');
    if (a.key === 'all' && a.seasons.length > 1) {
      head(c, L.seaH, C.ink); const R = a.seasons.slice(-18), n = R.length, mx = Math.max(...R.map(r => r[1])), h = Math.min(250, 1190 / n), z = Math.min(84, h * .62), lw = wide(c, '88/88', z, 'n') + 30;
      R.forEach(([y, d], i) => { const yy = 330 + i * h, b = h * .74, w = Math.max(10, (IN - lw - 130) * d / mx * at(p, i * .05, i * .05 + .5)); T(c, label('s' + y), M, yy + b / 2 + z * .41, z, 'n', C.ink); rr(c, M + lw, yy, w, b, [0, 12, 12, 0], d === mx ? C.hot : C.sea); T(c, d, M + lw + w + 18, yy + b / 2 + z * .41, z, 'n', C.ink); });
      row(c, 1610, [[L.days, a.days, L.day], a.streak > 1 && [L.streak, a.streak, L.day], [L.resorts, a.resorts.length, '']], C.ink); return foot(c, a, o, C.ink);
    }
    // one block of day tiles per month, darker blue for more vertical; the only month of a short season gets a giant numeral
    head(c, L.calH, C.ink); const val = {}; for (const d of a.byDay) val[d.date] = d[a.main]; const mx = a.best[a.main], ms = [...new Set(a.dates.map(d => d.slice(0, 7)))].slice(-12), n = ms.length, leg = a.days > 4;
    const G = ms.map(m => { const f = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1, 1)).getUTCDay(), d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate(); return { m, f, d, w: Math.ceil((f + d) / 7) }; }), wk = sum(G, g => g.w), gap = n > 6 ? 12 : 22, one = n === 1;
    const month = (m, x, y, z, col) => { if (lang === 'en') return T(c, L.mon[m - 1].toUpperCase(), x, y, z, 'n', col); const w = T(c, m, x, y, z, 'n', col); return T(c, '月', x + w + z * .08, y, z * .46, 'b', col); };
    const S9 = v => px ? Math.floor(v / 9) * 9 : v, top = S9(one ? 660 : 300), x0 = S9(one ? M : M + 200), cw = S9((W - M - x0 + 10) / 7), ch = S9(Math.min(one ? cw : 112, ((leg ? 1470 : 1530) - top - gap * (n - 1)) / wk)), z = one ? 300 : Math.min(118, ch * 2.2, ...(px && lang === 'en' ? ms.map(m => px.size(L.mon[+m.slice(5) - 1].toUpperCase(), 118, 190)) : []), lang === 'en' ? 16500 / Math.max(...ms.map(m => wide(c, L.mon[+m.slice(5) - 1].toUpperCase(), 100, 'n'))) : 200); let y = top, k = 0;
    G.forEach(({ m, f, d: N, w }) => {
      month(+m.slice(5), M - (one ? 6 : 0), one ? 590 : y + z * .87, z, one ? C.rust : C.ink);
      for (let d = 1; d <= N; d++) {
        const j = f + d - 1, tx = x0 + (j % 7) * cw, ty = y + Math.floor(j / 7) * ch, tw = cw - (px ? 9 : 10), th = ch - (px ? 9 : ch > 60 ? 10 : ch > 36 ? 7 : 4), v = val[m + '-' + String(d).padStart(2, '0')], r = px ? 0 : Math.min(16, th * .28); rr(c, tx, ty, tw, th, r, px ? '#c6e4fd' : 'rgba(120,158,194,.20)'); if (v == null) continue;
        const q = at(p, k / a.days * .6, k / a.days * .6 + .4), u = v / mx, g = 1 - q; k++; if (q <= 0) continue; rr(c, tx + tw * g / 2, ty + th * g / 2, tw * q, th * q, r * q, u > .99 ? C.hot : u > .75 ? C.deep : u > .5 ? C.sea : u > .28 ? '#5f98c4' : '#94bddc'); const dz = Math.min(44, th * .74); if (q > .6 && dz >= 29) T(c, d, tx + tw / 2, ty + th / 2 + dz * .36, dz, 'b', u > .5 && u <= .99 ? C.snow : C.ink, { al: 'center' });
      }
      y += w * ch + (px ? Math.max(9, S9(gap)) : gap);
    });
    if (leg) { const w = T(c, a.main === 'vert' ? L.most : L.mostD, W - M, 1524, 32, 'm', C.ink, { al: 'right' }), x = W - M - w - 200; ['#94bddc', '#5f98c4', C.sea, C.deep, C.hot].forEach((q, i) => rr(c, x + i * 38, 1498, 30, 30, 8, q)); T(c, a.main === 'vert' ? L.less : L.lessD, x - 14, 1524, 32, 'm', C.ink, { al: 'right' }); }
    const bm = {}; a.dates.forEach(d => { bm[d.slice(5, 7)] = (bm[d.slice(5, 7)] || 0) + 1; }); const B = Object.entries(bm).sort((x, y) => y[1] - x[1]);
    row(c, 1610, [[L.days, a.days, L.day], a.streak > 1 ? [L.streak, a.streak, L.day] : [L.firstD, dt(a.dates[0])], B.length > 1 && B[0][1] > B[1][1] && [L.busy, L.mon[+B[0][0] - 1], '', C.rust, 'b']], C.ink); foot(c, a, o, C.ink);
  }

  // A rack with one ski or board per day; the ones that did more stand higher in the snow.
  function rack(c, a, p, o) {
    const L = TX[lang], b = o.ride === 'board', D = a.byDay, n = D.length, mx = a.best[a.main], best = D.findIndex(d => d.date === a.best.date); scene(c, 'mist', '#a9cbe3'); head(c, L.rackH(b), C.ink, L.rackS);
    const big = a.main === 'vert' ? num(mx) + ' m' : x1(mx / 1000) + ' km'; const lab = `${when(a, a.best.date)}　${big}`, lw = wide(c, lab, 44, 'b') / 2;
    const rows = n > 18 ? 2 : 1, per = Math.ceil(n / rows), base0 = rows > 1 ? [1010, 1575] : [1530];
    for (let r = 0; r < rows; r++) {
      const Q = D.slice(r * per, (r + 1) * per), y1 = base0[r], room = y1 - (r ? 1090 : 440), w0 = IN - 40, ar = b ? 5.2 : 15, tall = Math.min(room, b ? 1000 : 1060), sw = tall / ar, step = Math.min(w0 / Q.length, sw * 1.25), x0 = W / 2 - step * (Q.length - 1) / 2;
      const G = c.createLinearGradient(0, y1 - 70, 0, y1 + 40); G.addColorStop(0, 'rgba(244,249,253,0)'); G.addColorStop(1, 'rgba(244,249,253,1)');
      c.save(); c.beginPath(); c.rect(0, 0, W, y1); c.clip();
      Q.forEach((d, i) => { const j = r * per + i, e = at(p, j / n * .5, j / n * .5 + .5), h = tall * (.24 + .76 * d[a.main] / mx) * e, x = x0 + i * step, hot = j === best, k = hot ? 1 : [0, 2, 3, 4, 5, 6, 7][(j * 5 + (j / 7 | 0)) % 7], im = IMG[(b ? 'bd' : 'sk') + k]; if (px) return px.gear(c, hot ? 0 : k, b, x - sw / 2, y1 - h, sw, tall); c.save(); c.translate(x, y1); c.rotate(((j * 37 % 11) - 5) * .0035); c.shadowColor = 'rgba(16,38,59,.35)'; c.shadowBlur = 14; c.shadowOffsetX = 9; if (im) c.drawImage(im, -sw / 2, -h, sw, tall); else { c.fillStyle = hot ? C.hot : C.sea; c.fillRect(-sw / 2, -h, sw, tall); } c.restore(); });
      c.restore(); if (best >= r * per && best < (r + 1) * per && p > .6) T(c, lab, clamp(x0 + (best - r * per) * step, M + lw, W - M - lw), y1 - tall - 26, 44, 'b', C.rust, { al: 'center' }); const ry = y1 - Math.min(190, tall * .2); c.save(); c.shadowColor = 'rgba(16,38,59,.4)'; c.shadowBlur = 16; c.shadowOffsetY = 10; pic(c, 'rail', 24, ry, W - 48); c.restore();
      // the snow they stand in
      c.save(); c.beginPath(); c.moveTo(-20, y1 + 6); for (let i = 0; i <= 40; i++) c.lineTo(i * 27.5 - 10, y1 - 8 - 9 * Math.sin(i * .9 + r) - 6 * Math.sin(i * 2.3)); c.lineTo(W + 20, y1 + 6); c.lineTo(W + 20, r === rows - 1 ? H : y1 + 74); c.lineTo(-20, r === rows - 1 ? H : y1 + 74); c.closePath(); const g = c.createLinearGradient(0, y1 - 20, 0, r === rows - 1 ? H : y1 + 74); g.addColorStop(0, '#ffffff'); g.addColorStop(1, r === rows - 1 ? '#d9e7f3' : 'rgba(236,244,250,0)'); c.fillStyle = g; c.fill(); c.restore();
    }
    row(c, 1622, [[L.days, a.days, L.day], a.vert > 0 ? [L.vert, num(a.vert), 'm'] : [L.dist, x1(a.dist / 1000), 'km']], C.ink, 112); foot(c, a, o, C.ink);
  }

  const prefName = (n, full) => { if (lang === 'en') return root.JAPAN.find(x => x[0] === n)[1]; if (lang === 'zh') n = n.replace(/[県広徳静]/g, x => ({ 県: '縣', 広: '廣', 徳: '德', 静: '靜' })[x]); return full || n === '北海道' ? n : n.slice(0, -1); };
  function map(c, a, p, o) {
    const L = TX[lang], got = Object.keys(a.prefs).sort((x, y) => a.prefs[y].length - a.prefs[x].length), n = a.points.length - a.abroad; scene(c, px ? 'sea' : 'japan', '#2d5f86'); head(c, got.length > 1 ? L.mapH(got.length) : L.map1(prefName(got[0], true)), C.snow, n > 1 && L.mapS(n), C.ice);
    // equirectangular at 37 N, Hokkaido to Kyushu; Okinawa has no ski areas and is left off
    const k = Math.cos(37 * Math.PI / 180), sc = 1.02 * (W - 80) / ((14590 - 12930) * k), X = x => 46 + (x - 12930) * k * sc, Y = y => 430 + (4560 - y) * sc; c.lineJoin = 'round';
    const land = R => { c.beginPath(); for (const r of R) { if (r[1] < 3080) continue; for (let j = 0; j < r.length; j += 2) c[j ? 'lineTo' : 'moveTo'](X(r[j]), Y(r[j + 1])); c.closePath(); } };
    if (px) { const J = root.JAPAN.filter(j => j[0] !== '沖縄県').flatMap(j => j[2]); land(J); c.save(); c.translate(18, 18); c.fillStyle = '#0b0f20'; c.fill(); c.translate(-18, -18); c.strokeStyle = '#8cc4fa'; c.lineWidth = 16; c.stroke(); c.fillStyle = C.snow; c.fill(); c.strokeStyle = '#c6e4fd'; c.lineWidth = 1; c.stroke(); c.restore(); } // the whole country in snow, with a hard shadow
    for (const lit of [0, 1]) for (const [pn, , R] of root.JAPAN) {
      const i = got.indexOf(pn); if ((i >= 0) !== !!lit || pn === '沖縄県') continue; const q = lit ? at(p, i / got.length * .6, i / got.length * .6 + .3) : 0;
      if (px && !lit) continue; land(R); if (px) { if (q) { c.globalAlpha = q; c.fillStyle = '#d98a24'; c.fill(); c.strokeStyle = '#8a4a12'; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1; } continue; }
      if (q) { c.save(); c.globalAlpha = q; c.globalCompositeOperation = 'multiply'; c.fillStyle = '#ffa552'; c.fill(); c.restore(); c.globalAlpha = q; c.strokeStyle = '#d9621f'; c.lineWidth = 2.5; c.stroke(); c.globalAlpha = 1; } else if (!lit) { c.strokeStyle = 'rgba(47,109,154,.28)'; c.lineWidth = 1.5; c.stroke(); }
    }
    const q = at(p, .5, 1), D = a.points.filter(([lo, la]) => lo > 128 && lo < 146 && la > 30).map(([lo, la]) => [X(lo * 100), Y(la * 100)]);
    if (n === 1 && D.length === 1 && got[0] && !a.prefs[got[0]].includes('')) { // one ski area gets its name written in the open sea next to it
      const [x, y] = D[0], east = x < 430, tx = east ? 560 : M, ty = Math.max(500, y - (east ? -40 : 250)), nm = place(maxBy(a.resorts, r => r.best.lo > 128 && r.best.lo < 146 ? 1 : 0).name, L), mw = east ? W - M - tx : Math.max(330, x - M - 90), T2 = split(c, nm, 68, 'b', mw), nw = Math.min(mw, Math.max(...T2.map(t => wide(c, t, 68, 'b'))));
      c.globalAlpha = q; c.strokeStyle = C.snow; c.lineWidth = 5; path(c, east ? [[tx + nw, ty + 28], [tx, ty + 28], [x, y]] : [[tx, ty + 28], [tx + nw, ty + 28], [x, y]]); c.stroke(); name(c, nm, tx, ty, 68, C.snow, mw); c.globalAlpha = 1;
    }
    D.forEach(([x, y]) => dot(c, x, y, (n === 1 ? 18 : 13) * q, C.rust, C.snow, n === 1 ? 6 : 4));
    const all = got.length > 1 ? got.map(x => prefName(x)) : []; if (a.abroad) all.unshift(L.abroad(a.abroad));
    // as many chips as fit in three rows, then a count of the rest
    const lay = z => { const w = s => wide(c, s, z, 'b') + z * .92, O = []; let x = M, r = 0, i = 0; for (; i < all.length; i++) { const v = w(all[i]); if (x + v > W - M) { x = M; if (++r > 2) break; } O.push([all[i], x, r, v]); x += v + 14; } if (i < all.length) { let t; do { t = O.pop(); i--; } while (t[1] + w('+' + (all.length - i)) > W - M); O.push(['+' + (all.length - i), t[1], t[2], w('+' + (all.length - i))]); } return [O, r]; };
    const z = lay(46)[1] > 1 ? 40 : 46, O = lay(z)[0], rh = z * 1.8; O.forEach(([s, x, r, w]) => { const y = 1545 + r * rh; rr(c, x, y, w, z * 1.5, z, C.gold); T(c, s, x + z * .46, y + z * 1.1, z, 'b', C.ink); }); foot(c, a, o, C.snow);
  }

  // ---- the mountain under the tracks: real heights for Japan (terrain.js), elsewhere a surface through the heights on the tracks themselves
  function ground(S, name) {
    const P = S.flatMap(s => s.track), la = P.reduce((a, t) => a + t[1], 0) / P.length, lo = P.reduce((a, t) => a + t[0], 0) / P.length, kx = 111320 * Math.cos(la * Math.PI / 180), ky = 110570; let best = null;
    if (HILLS) for (const h of HILLS.list) { const dx = (lo - h.lo) * kx, dy = (la - h.la) * ky, d = Math.hypot(dx, dy) * (h.name === name ? .2 : 1); if (Math.abs(dx) < h.side / 2 && Math.abs(dy) < h.side / 2 && (!best || d < best.d)) best = { h, d }; }
    if (best) {
      const { h } = best, n = HILLS.n, o = h.i, in_ = P.filter(t => Math.abs(t[0] - h.lo) * kx < h.side * .49 && Math.abs(t[1] - h.la) * ky < h.side * .49).length;
      if (in_ > .97 * P.length) { const H = new Float32Array(n * n), A = HILLS.px, w = HILLS.w, ox = o % HILLS.cols * n, oy = Math.floor(o / HILLS.cols) * n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = h.lo_ + A[(oy + y) * w + ox + x] / 255 * (h.hi_ - h.lo_); return { H: soft(H, n), n, side: h.side, la: h.la, lo: h.lo, kx, ky }; }
    }
    const E = P.filter(t => t[2] != null); if (E.length < 20) return null;
    const x0 = Math.min(...P.map(t => t[0])), x1 = Math.max(...P.map(t => t[0])), y0 = Math.min(...P.map(t => t[1])), y1 = Math.max(...P.map(t => t[1])), side = Math.max(1200, 1.7 * Math.max((x1 - x0) * kx, (y1 - y0) * ky)), n = 48, g = { n, side, la: (y0 + y1) / 2, lo: (x0 + x1) / 2, kx, ky }, H = new Float32Array(n * n), st = Math.ceil(E.length / 500), Q = E.filter((t, i) => i % st === 0).map(t => [((t[0] - g.lo) * kx / side + .5) * n, (.5 - (t[1] - g.la) * ky / side) * n, t[2]]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, b = 0; for (const q of Q) { const d = (q[0] - x - .5) ** 2 + (q[1] - y - .5) ** 2, w = 1 / (d * d + 1.5); a += w * q[2]; b += w; } H[y * n + x] = a / b; }
    g.H = soft(soft(H, n), n); return g;
  }
  const soft = (H, n) => { const R = new Float32Array(n * n), K = [1, 2, 1]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, b = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const u = x + i, v = y + j; if (u < 0 || v < 0 || u >= n || v >= n) continue; const w = K[i + 1] * K[j + 1]; a += w * H[v * n + u]; b += w; } R[y * n + x] = a / b; } return R; };
  // four times finer through cubic B-splines, so that no facets show in the light
  const fine = g => {
    const n = g.n, m = n * 4, B = t => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], K = [], A = new Float32Array(n * m), R = new Float32Array(m * m), at_ = i => clamp(i, 0, n - 1);
    for (let i = 0; i < m; i++) { const u = (i + .5) / 4 - .5, f = Math.floor(u); K.push([f, B(u - f)]); }
    for (let y = 0; y < n; y++) for (let x = 0; x < m; x++) { const [f, b] = K[x]; let v = 0; for (let q = 0; q < 4; q++) v += b[q] * g.H[y * n + at_(f - 1 + q)]; A[y * m + x] = v; }
    for (let y = 0; y < m; y++) { const [f, b] = K[y]; for (let x = 0; x < m; x++) { let v = 0; for (let q = 0; q < 4; q++) v += b[q] * A[at_(f - 1 + q) * m + x]; R[y * m + x] = v; } } return { ...g, H: R, n: m };
  };
  const hillAt = (g, X, Y) => { const n = g.n, u = clamp((X / g.side + .5) * n - .5, 0, n - 1.001), v = clamp((.5 - Y / g.side) * n - .5, 0, n - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * n + i, H = g.H; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + n] * (1 - a) + H[k + n + 1] * a) * b; };
  // Seen from the foot of the runs, 38 degrees down. Painted once per area at half size, column by column from near to far, then kept.
  const kept = new Map();
  function relief(S, name, low) {
    const id = name + low + S.map(s => s.id || s.t0).join() + !!HILLS; if (kept.has(id)) return kept.get(id); const g0 = ground(S, name); if (!g0) return null; const g = fine(g0);
    let ux = 0, uy = 0; for (const s of S) for (let i = 1; i < s.track.length; i++) { const a = s.track[i - 1], b = s.track[i]; if (b[4] === 2 && a[2] != null && b[2] != null) { const d = a[2] - b[2]; ux += (a[0] - b[0]) * g.kx * d; uy += (a[1] - b[1]) * g.ky * d; } }
    const m = Math.hypot(ux, uy); if (m) { ux /= m; uy /= m; } else { ux = 0; uy = 1; }
    const tilt = 38 * Math.PI / 180, sn = Math.sin(tilt), cs = Math.cos(tilt) * 1.25, flat = (X, Y) => [X * uy - Y * ux, (X * ux + Y * uy) * sn + hillAt(g, X, Y) * cs], xy = t => [(t[0] - g.lo) * g.kx, (t[1] - g.la) * g.ky];
    const F = S.flatMap(s => s.track.filter(t => t[4]).map(t => flat(...xy(t)))), a0 = Math.min(...F.map(f => f[0])), a1 = Math.max(...F.map(f => f[0])), b0 = Math.min(...F.map(f => f[1])), b1 = Math.max(...F.map(f => f[1])), k = Math.min(860 / Math.max(500, a1 - a0), (low ? 760 : 840) / Math.max(400, b1 - b0)), cx = (a0 + a1) / 2, cy = (b0 + b1) / 2, MY = low ? 870 : 915;
    const to = (X, Y) => { const f = flat(X, Y); return [540 + (f[0] - cx) * k, MY - (f[1] - cy) * k]; };
    // paint
    const w = 540, h = 960, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), im = c.createImageData(w, h), D = im.data, half = g.side / 2, step = 1.6 / k / sn, reach = g.side * .72;
    const near = new Uint8Array(160 * 160), cell = (X, Y) => { const i = Math.floor((X / g.side + .5) * 160), j = Math.floor((Y / g.side + .5) * 160); return i < 0 || j < 0 || i > 159 || j > 159 ? -1 : j * 160 + i; }; const cw = g.side / 160, pad = Math.max(1, Math.ceil(26 / cw));
    for (const s of S) for (let q = 1; q < s.track.length; q++) if (s.track[q][4] === 2) { const A = xy(s.track[q - 1]), B = xy(s.track[q]), N = Math.max(1, Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1]) / cw)); if (N * cw > 400) continue; for (let e = 0; e <= N; e++) for (let i = -pad; i <= pad; i++) for (let j = -pad; j <= pad; j++) { const z = cell(A[0] + (B[0] - A[0]) * e / N + i * cw, A[1] + (B[1] - A[1]) * e / N + j * cw); if (z >= 0) near[z] = 1; } }
    const e = Math.max(12, g.side / g.n); for (let px = 0; px < w; px++) {
      const f = cx + (px * 2 - 540) / k; let top = h; for (let d = -reach; d < reach; d += step) {
        const X = f * uy + d * ux, Y = -f * ux + d * uy; if (Math.abs(X) > half || Math.abs(Y) > half) continue; const z = hillAt(g, X, Y), y = Math.floor((MY - (d * sn + z * cs - cy) * k) / 2); if (y >= top) continue; if (y < 0) break;
        const gx = (hillAt(g, X + e, Y) - z) / e, gy = (hillAt(g, X, Y + e) - z) / e, l = 1 / Math.sqrt(1 + gx * gx + gy * gy), sx = -uy * .72 + ux * .35, sy = ux * .72 + uy * .35, sh = clamp((-(gx * sx + gy * sy) * 1.5 + .62) * l * 1.12, 0, 1), edge = clamp(Math.min(half - Math.abs(X), half - Math.abs(Y)) / (g.side * .12), 0, 1);
        for (let v = Math.min(top, h) - 1; v >= y; v--) { const o = (v * w + px) * 4; D[o] = 112 + 143 * sh; D[o + 1] = 150 + 104 * sh; D[o + 2] = 196 + 59 * sh; D[o + 3] = 255 * edge; } top = y;
      }
    }
    c.putImageData(im, 0, 0); const LT = new Float32Array(120 * 214).fill(-1); // the light alone, one value per 9 x 9 card pixels, for the pixel look
    for (let y = 0; y < 213; y++) for (let x = 0; x < 120; x++) { let a = 0, n = 0; for (let v = 0; v < 5; v++) for (let u = 0; u < 5; u++) { const o = (Math.min(h - 1, (y * 4.5 | 0) + v) * w + Math.min(w - 1, (x * 4.5 | 0) + u)) * 4; if (D[o + 3] > 90) { a += (D[o] - 112) / 143; n++; } } if (n > 12) LT[y * 120 + x] = a / n; }
    // trees, back to front, never on what was skied
    let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, Tn = [], gap = 15 / k; for (let d = reach; d > -reach; d -= gap) for (let f = cx - 560 / k; f < cx + 560 / k; f += gap) {
      const F_ = f + (rnd() - .5) * gap, D_ = d + (rnd() - .5) * gap, X = F_ * uy + D_ * ux, Y = -F_ * ux + D_ * uy, keep = rnd(), size = .75 + rnd() * .5; if (Math.abs(X) > half * .93 || Math.abs(Y) > half * .93) continue; const z = cell(X, Y); if (z < 0 || near[z]) continue;
      const wood = Math.sin(X / 310 + 1.3 * Math.sin(Y / 270)) + Math.sin(Y / 230 + 1.7 * Math.sin(X / 410)); if (wood < -.55 + keep * .9) continue; Tn.push([...to(X, Y), size]);
    }
    for (const [x, y, q] of Tn) { const X = x / 2, Y = y / 2, W_ = 2.6 * q, h_ = 8 * q; if (Y < 0 || Y > h) continue; c.fillStyle = 'rgba(60,92,128,.28)'; c.beginPath(); c.ellipse(X + 2.5, Y, 3.4 * q, 1.2 * q, 0, 0, 7); c.fill(); c.fillStyle = '#35566b'; c.beginPath(); c.moveTo(X, Y - h_); c.lineTo(X + W_, Y); c.lineTo(X - W_, Y); c.fill(); c.fillStyle = 'rgba(240,247,252,.85)'; c.beginPath(); c.moveTo(X, Y - h_); c.lineTo(X - W_ * .15, Y - h_ * .1); c.lineTo(X - W_, Y); c.fill(); }
    const R = { cv, LT, Tn, at: t => to(...xy(t)) }; if (kept.size > 5) kept.delete(kept.keys().next().value); kept.set(id, R); return R;
  }
  // One skier, one dot: every fix of every day in the order it was recorded, never cut. A lift is drawn as the straight cable it is,
  // between the very points where it was got on and off. w is how long the dot takes over a step: lifts go by faster than runs.
  function lay(S, at_) {
    const L = []; let sum_ = 0; for (const s of S) {
      const T = s.track, kd = i => s.hasEle ? T[i][4] : 2; for (let i = 1; i < T.length;) {
        const k = kd(i); let j = i; while (j + 1 < T.length && kd(j + 1) === k) j++; const P = T.slice(i - 1, j + 1).map(at_), A = P[0], B = last(P), dx = B[0] - A[0], dy = B[1] - A[1], dd = dx * dx + dy * dy; let len = 0; for (let q = 1; q < P.length; q++) len += Math.hypot(P[q][0] - P[q - 1][0], P[q][1] - P[q - 1][1]);
        if (k === 1 && dd > .72 * len * len) { let m = 0; for (const q of P) { m = Math.max(m, clamp(((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / (dd || 1), 0, 1)); q[0] = A[0] + dx * m; q[1] = A[1] + dy * m; } }
        const W_ = [sum_]; for (let q = 1; q < P.length; q++) W_.push(sum_ += Math.min(400, Math.hypot(P[q][0] - P[q - 1][0], P[q][1] - P[q - 1][1])) * [.35, .5, 1][k]); L.push({ k, P, W: W_, s, m: T.slice(i - 1, j + 1).map(t => t[3]) }); i = j + 1;
      }
      sum_ += 120;
    }
    return { L, all: sum_ - 120 };
  }
  // The dot at share q of the way: what is drawn so far, where it is, and the day and time it was there.
  function played(R, q) {
    const g = R.all * q, D = []; let tip = null; for (const x of R.L) { if (x.W[0] > g && D.length) break; if (last(x.W) <= g) { D.push(x); tip = { p: last(x.P), s: x.s, m: last(x.m) }; continue; } let i = 1; while (x.W[i] < g) i++; const f = (g - x.W[i - 1]) / (x.W[i] - x.W[i - 1] || 1), A = x.P[i - 1], B = x.P[i], e = [lerp(A[0], B[0], f), lerp(A[1], B[1], f)]; D.push({ ...x, P: [...x.P.slice(0, i), e] }); tip = { p: e, s: x.s, m: lerp(x.m[i - 1], x.m[i], f) }; break; }
    return { D, tip };
  }
  const flats = new Map(), flat = (S, y, h) => { const id = S.map(s => s.id || s.t0).join() + h; if (!flats.has(id)) { if (flats.size > 5) flats.clear(); flats.set(id, { at: fit(S.flatMap(s => s.track), M + 60, y + 60, IN - 120, h - 120) }); } return flats.get(id); };
  function trail(c, a, p, o, r) {
    const L = TX[lang], S = a.S.filter(s => s.resort === r.name), run = sum(S, s => s.runs.length), amt = v => a.main === 'vert' ? num(v.vert) + ' m' : x1(v.dist / 1000) + ' km', B = [...S].sort((x, y) => x.t0 - y.t0), U = B.slice(-14), nm = split(c, place(r.name, L), 104, 'b', IN).length > 1, M3 = U.every(s => s.hasEle && s.track.some(t => t[4] === 2)) ? relief(U, r.name, nm) : null; // without heights there is no telling runs from lifts
    const Z = M3 || flat(U, 300, nm ? 1010 : 1100); Z.lay = Z.lay || lay(U, Z.at); const { D, tip } = played(Z.lay, clamp((p - .03) / .92, 0, 1)), end = at(p, .95, 1);
    if (!M3) scene(c, 'snow', '#eef4f9'); else {
      if (px) px.hills(c, M3); else {
      const G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#7fb0dc'); G.addColorStop(.32, '#d3e6f5'); G.addColorStop(.7, '#eef5fb'); G.addColorStop(1, '#f7fafd'); c.fillStyle = G; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = 'high'; c.drawImage(M3.cv, 0, 0, W, H);
      { const Q = c.createLinearGradient(0, 250, 0, 520); Q.addColorStop(0, 'rgba(150,192,227,.96)'); Q.addColorStop(1, 'rgba(180,212,236,0)'); c.fillStyle = '#7fb0dc'; const Q0 = c.createLinearGradient(0, 0, 0, 250); Q0.addColorStop(0, 'rgba(127,176,220,1)'); Q0.addColorStop(1, 'rgba(150,192,227,.96)'); c.fillStyle = Q0; c.fillRect(0, 0, W, 250); c.fillStyle = Q; c.fillRect(0, 250, W, 270); }
      const V = c.createLinearGradient(0, 1240, 0, 1520); V.addColorStop(0, 'rgba(247,250,253,0)'); V.addColorStop(1, 'rgba(247,250,253,.94)'); c.fillStyle = V; c.fillRect(0, 1240, W, H - 1240);
      }
      // highest and lowest point skied
      const E = U.flatMap(s => s.track.filter(t => t[4] === 2 && t[2] != null)); if (E.length && p > .02) { const hi = maxBy(E, t => t[2]), lo = maxBy(E, t => -t[2]); for (const [t, up] of [[hi, 1], [lo, 0]]) { const [x, y] = M3.at(t), s = `${num(t[2])} m`, w = wide(c, s, 38, 'b') + 40, X = clamp(x - w / 2, M, W - M - w), Y = up ? y - 104 : y + 40; c.globalAlpha = cam; path(c, [[x, y], [x, up ? Y + 60 : Y]]); c.strokeStyle = C.ink; c.lineWidth = 4; c.stroke(); dot(c, x, y, 9, C.snow, C.ink, 4); rr(c, X, Y, w, 62, 31, C.ink); T(c, s, X + 20, Y + 45, 38, 'b', C.snow); c.globalAlpha = 1; } }
      const lg = [[C.hot, L.down, 10], ['#24405c', L.up, 5]]; let x = M; for (const [k, s, w] of lg) { c.fillStyle = k; c.fillRect(x, 300 - w / 2, 46, w); x += 62 + T(c, s, x + 62, 313, 38, 'm', C.ink) + 44; }
    }
    // days gone by step back while the next one is drawn, and all come forward at the end
    c.save(); c.lineJoin = c.lineCap = 'round'; const z = U.length > 4 ? 6 : U.length > 2 ? 7 : 9, now_ = tip && tip.s, old = x => x.s !== now_ ? lerp(.38, 1, end) : 1;
    for (const x of D) if (x.k !== 2) { path(c, x.P); c.globalAlpha = old(x) * (x.k ? 1 : .6); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = x.k ? 7 : 5; c.stroke(); c.strokeStyle = x.k ? '#24405c' : '#4f7391'; c.lineWidth = x.k ? 4 : 3; c.stroke(); }
    for (const w of [z * 1.9, z]) { c.strokeStyle = w === z ? C.hot : '#fff'; c.lineWidth = w; for (const x of D) if (x.k === 2) { c.globalAlpha = old(x); path(c, x.P); c.stroke(); } }
    c.globalAlpha = 1; if (p < 1 && tip) { c.globalAlpha = 1 - end; dot(c, ...tip.p, 17, C.gold, C.ink, 6); const s = `${dt(tip.s.date)}　${hm(tip.m)}`, w = wide(c, s, 44, 'b'); rr(c, W - M - w - 48, 268, w + 48, 70, 35, C.gold); T(c, s, W - M - 24, 319, 44, 'b', C.ink, { al: 'right' }); } c.restore();
    // the figures are those of the moment
    const sofar = p >= 1 || !tip ? null : B.filter(s => s.t0 <= tip.s.t0), F = s => s !== now_ ? 1 : clamp(sum(D.filter(x => x.s === s && x.k === 2), x => last(x.W) - x.W[0]) / (sum(Z.lay.L.filter(x => x.s === s && x.k === 2), x => last(x.W) - x.W[0]) || 1), 0, 1), sum_ = f => sofar ? sum(sofar, s => f(s) * F(s)) : sum(B, f), days = sofar ? new Set(sofar.map(s => s.date)).size : r.days;
    head(c, L.res1, C.ink); name(c, place(r.name, L), M, 1570, 104, C.ink, IN); T(c, [a.days > 1 ? L.nd(days) : dt(a.dates[0]), run && L.nr(sofar ? sum(sofar, s => s !== now_ ? s.runs.length : s.runs.filter(q => q.m <= tip.m).length) : run), a.days > 1 && amt(sofar ? { vert: sum_(s => s.vert), dist: sum_(s => s.dist) } : r)].filter(Boolean).join('　'), M, 1664, 54, 'm', C.ink, { max: IN }); foot(c, a, o, C.ink);
  }
  const tracks = (c, a, p, o) => trail(c, a, p, o, a.resorts[0]);
  function places(c, a, p, o) {
    const L = TX[lang], A = a.resorts, R = A.slice(0, 5), n = R.length, amt = r => a.main === 'vert' ? num(r.vert) + ' m' : x1(r.dist / 1000) + ' km';
    if (n === 1) return trail(c, a, p, o, R[0]);
    // A signpost in the trees: one arrow per ski area, the most visited on top
    scene(c, 'mist', '#a9cbe3'); const rest = A.slice(5).map(r => place(r.name, L)), top = 330, bot = rest.length ? 1590 : 1680, h = Math.min(262, (bot - top) / n), k = h / 262, y0 = top + (bot - top - h * n) * .35;
    const post = IMG.post; c.save(); c.shadowColor = 'rgba(16,38,59,.4)'; c.shadowBlur = 24; c.shadowOffsetX = 12; if (px) { c.beginPath(); c.rect(0, 0, W, bot + 45); c.clip(); for (let y = y0 + 40; y < bot + 60; y += 288) px.pic(c, 'post', 504, y, 72, 288); } else if (post) for (let y = y0 + 40; y < bot + 60; y += 290) c.drawImage(post, 0, 0, post.width, Math.min(post.height, (bot + 60 - y) / 296 * post.height), 513, y, 55, Math.min(296, bot + 60 - y)); else { c.fillStyle = '#7a5a43'; c.fillRect(513, y0 + 40, 55, bot + 20 - y0); } c.restore();
    c.fillStyle = 'rgba(247,251,254,.96)'; c.beginPath(); c.ellipse(540, bot + 66, 210, 30, 0, 0, 7); c.fill();
    R.forEach((r, i) => {
      const e = at(p, i * .1, i * .1 + .5), y = y0 + i * h, f = i % 2, w = 980, ph = w * .2135, m = [0, 1, 1, 0, 2][i], col = ['#17293c', '#c8372d', '#2b8f5c'][m]; if (e <= 0) return;
      c.save(); c.globalAlpha = px ? 1 : Math.min(1, e * 2); c.translate(W / 2 + (f ? -1 : 1) * (1 - e) * (px ? 1080 : 260), y + ph / 2); if (!px) c.rotate((f ? 1 : -1) * .012); c.save(); if (f) c.scale(-1, 1); c.shadowColor = 'rgba(16,38,59,.42)'; c.shadowBlur = 26; c.shadowOffsetY = 14; if (!pic(c, 'plank' + m, -w / 2, -ph / 2, w)) { path(c, [[-w / 2, -80], [w * .4, -80], [w / 2, 0], [w * .4, 80], [-w / 2, 80]], true); c.fillStyle = col; c.fill(); } c.restore();
      const xl = -w / 2 + (f ? 150 : 46), xr = w / 2 - (f ? 46 : 150), d = L.nd(Math.max(1, Math.round(r.days * e))), dw = wide(c, d, 62, 'b'), room = xr - xl - dw - 34, z = 58, nm = place(r.name, L), two_ = split(c, nm, z, 'b', room).length > 1; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 2; name(c, nm, xl, two_ ? 60 : 44, two_ ? 50 : z, C.snow, room); T(c, d, xr, 26, 62, 'b', C.snow, { al: 'right' }); T(c, amt({ vert: r.vert * e, dist: r.dist * e }), xr, 76, 38, 'm', C.snow, { al: 'right' }); c.restore();
    });
    head(c, L.resH(A.length), C.ink); if (!px) flakes(c, 90, p, .9);
    if (rest.length) { // the others by name, in up to two lines
      const y = 1680, O = ['']; let i = 0; for (; i < rest.length; i++) { const s = (last(O) ? L.sep : '') + rest[i], left = rest.length - i - 1, tail = left && O.length === 2 ? wide(c, `${L.sep}+${left}`, 40, 'm') : 0; if (wide(c, last(O) + s, 40, 'm') + tail <= IN) O[O.length - 1] += s; else if (O.length < 2) O.push(rest[i]); else break; }
      if (i < rest.length) O[1] += `${L.sep}+${rest.length - i}`; O.forEach((s, j) => T(c, s, M, y + 20 + j * 54, 40, 'm', C.ink, { max: IN }));
    }
    foot(c, a, o, C.ink);
  }

  function distance(c, a, p, o) {
    const L = TX[lang], q = at(p, 0, .8), km = a.dist / 1000, one = a.days === 1, R = one ? a.S.reduce((x, s) => x.concat(s.runs.map(r => r.d)), []) : a.byDay.map(d => d.dist); scene(c, 'aerial', '#eef4f9'); pic(c, 'aerial', -90, -160, W + 180); head(c, L.dh, C.ink);
    const kf = v => km >= 1000 ? num(v) : v.toFixed(1); const up = figure(c, kf(km), kf(km * q), 610, 340, C.ink, 'km', 72);
    const f = L.places.filter(x => km >= x[2]).pop(), t = f ? L.far(f[0], f[1], km / f[2] < 1.1 ? '' : xs(km / f[2])) : km >= 34.5 ? L.yam(xs(km / 34.5)) : km >= .38 ? L.lap(xs(km / .4)) : ''; T(c, t, M, 716 - up, 48, 'm', C.ink, { max: IN });
    // Laid end to end on one snaking line: every ski day, or every run of a single day, the longest in orange. A lone stretch is marked off by the km.
    const only = R.length < 2, Q = only ? Array.from({ length: clamp(Math.ceil(km), 1, 400) }, (_, i) => Math.min(1000, a.dist - i * 1000)) : R, big = Math.max(...R), tot = sum(Q, v => v), rows = 6, rh = 128, xa = M + 34, xb = W - M - 34, seg = xb - xa, len = rows * seg, y0 = 926;
    const pos = u => { const v = clamp(u, 0, len - .01), r = Math.floor(v / seg), g = v - r * seg; return [r % 2 ? xb - g : xa + g, y0 + r * rh]; }; let acc = 0, hit = false; c.lineCap = 'butt';
    Q.forEach((d, i) => {
      const s0 = acc / tot * len, s1 = (acc += d) / tot * len, e = Math.min(s1, len * q), best = !only && d === big && !hit; if (best) hit = true; if (e <= s0) return; c.beginPath(); c.moveTo(...pos(s0));
      for (let r = Math.floor(s0 / seg) + 1; r * seg < e; r++) { const right = r % 2, x = right ? xb : xa, y = y0 + (r - 1) * rh; c.lineTo(x, y); c.arc(x, y + rh / 2, rh / 2, -Math.PI / 2, Math.PI / 2, !right); } c.lineTo(...pos(e));
      // pressed into the snow: lit lower edge, blue groove, two ski or one board track
      c.save(); c.translate(3, 5); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 58; c.stroke(); c.restore(); c.strokeStyle = best ? C.hot : i % 2 ? '#5d93bf' : '#a3c5e1'; c.lineWidth = 50; c.stroke(); c.strokeStyle = best ? '#ffb48d' : i % 2 ? '#86b2d5' : '#d3e4f2'; c.lineWidth = o.ride === 'board' ? 26 : 10; c.stroke();
    });
    if (!only) { dot(c, M + 18, 1715, 18, C.hot); const B = maxBy(a.byDay, d => d.dist); T(c, one ? `${L.farRun}　${x1(big / 1000)} km` : `${L.farDay}　${when(a, B.date)}　${x1(big / 1000)} km`, M + 56, 1731, 44, 'b', C.ink, { max: IN - 56 }); } foot(c, a, o, C.ink);
  }

  // Mt. Fuji as rendered: how far down each side of the picture its slope runs
  const FJ = { x: 562, top: 940, foot: 1120 };
  function vertical(c, a, p, o) {
    const L = TX[lang], q = at(p, 0, .9), f = a.vert / 3776; scene(c, 'fuji', '#8fbbdc'); head(c, L.vh, C.ink);
    const up0 = figure(c, num(a.vert), num(a.vert * q), 610, 340, C.ink, L.unit, 60);
    T(c, f < 1 ? L.part(f < .01 ? (f * 100).toFixed(1) : Math.min(99, Math.round(f * 100))) : f < 1.05 ? L.fuji1 : L.fuji(xs(f * (p < 1 ? q : 1))), M, 716 - up0, 50, 'b', C.ink, { max: IN });
    if (f < 1) {
      // less than one Fuji: the way down it so far
      const P = []; for (let i = 0; i <= 200; i++) { const u = i / 200; P.push([FJ.x + 2 + Math.sin(u * 22) * (4 + 110 * u) + u * 10, FJ.top + 8 + (FJ.foot + 170 - FJ.top) * u]); } c.lineCap = c.lineJoin = 'round'; c.setLineDash([2, 22]); path(c, P); c.strokeStyle = 'rgba(23,53,79,.55)'; c.lineWidth = 7; c.stroke(); c.setLineDash([]);
      const end = Math.max(2, Math.round(200 * f)), D = P.slice(0, Math.max(2, Math.round(200 * f * at(p, .3, .95)))); path(c, D); c.strokeStyle = C.snow; c.lineWidth = 24; c.stroke(); c.strokeStyle = C.hot; c.lineWidth = 14; c.stroke(); const [dx, dy] = last(D); dot(c, dx, dy, 19, C.gold, C.ink, 6);
      if (p > .7) { c.globalAlpha = at(p, .7, 1); const s = L.left(num(3776 - a.vert)), sw = wide(c, s, 44, 'b') + 48, [ex] = P[end - 1], r = ex + 60 + sw < W - 40; const px = r ? dx + 50 : dx - 50 - sw; rr(c, px, dy - 38, sw, 76, 38, C.ink); T(c, s, px + 24, dy + 16, 44, 'b', C.snow); c.globalAlpha = 1; } return foot(c, a, o, C.ink);
    }
    // a tally under the mountain: one small Fuji per 3,776 m
    const ten = f > 300, F = ten ? f / 10 : f, N = Math.ceil(F - .05), tag = N <= 15 ? 58 : 0, box = tag ? 330 : ten ? 200 : 250, ar = px ? .4 : IMG.mini ? IMG.mini.height / IMG.mini.width : .3, fits = r => { const w = IN / Math.max(5, Math.ceil(N / r)); return r * (w * ar + 14 + tag) <= box + tag ? w : 0; }; let lines = 1; for (let r = 2; r < 12; r++) if (fits(r) > fits(lines)) lines = r;
    const per = Math.max(5, Math.ceil(N / lines)), gw = IN / per, gh = gw * ar, step = gh + 14 + tag, R = Math.ceil(N / per), y0 = (tag ? 1756 - R * step : 1495 + Math.max(0, (box - step * R) / 2)); rr(c, M - 34, y0 - 34, IN + 68, step * R - 14 + 34 + (ten ? 76 : tag ? 26 : 34), 36, px ? C.deep : 'rgba(18,50,78,.72)');
    // they pop out of the mountain one after another: 1, 2, 3 ...
    for (let i = 0; i < N; i++) {
      const s0 = i / N * .8, u = clamp((p - s0) / Math.max(.2, .9 / N), 0, 1); if (p < 1 && u <= 0) continue; const e = p >= 1 ? 1 : ease(u), big = p >= 1 ? 1 : 1 + .7 * Math.sin(Math.PI * u), x = M + (i % per) * gw, y = y0 + Math.floor(i / per) * step, part = Math.min(1, F - i), w = gw * .94, cx = x + w / 2, cy = y + gh / 2;
      c.save(); c.translate(lerp(FJ.x, cx, e), lerp(FJ.top + 120, cy, e)); c.scale(big * (.3 + .7 * e), big * (.3 + .7 * e)); c.globalAlpha = part < 1 ? .3 : 1; pic(c, 'mini', -w / 2, -gh / 2, w); if (part < 1) { c.globalAlpha = 1; c.beginPath(); c.rect(-w / 2, -gh / 2, w * part, gh); c.clip(); pic(c, 'mini', -w / 2, -gh / 2, w); } c.restore();
      if (tag && u > .6) T(c, part < 1 ? xs(f) : i + 1, cx, y + gh + 50, 50, 'n', part < 1 ? C.gold : C.snow, { al: 'center' });
    }
    if (ten) T(c, L.ten, W - M, y0 + step * Math.ceil(N / per) + 32, 32, 'm', C.snow, { al: 'right' }); foot(c, a, o, C.ink);
  }

  function speed(c, a, p, o) {
    const L = TX[lang], s = a.topS, q = at(p, 0, .75), b = o.ride === 'board'; scene(c, 'speed', '#4f93c4'); head(c, L.spH, C.snow);
    const up = figure(c, a.top.toFixed(1), (a.top * q).toFixed(1), 626, 390, C.snow, 'km/h', 64); T(c, when(a, s.date), M, 730 - up, 56, 'b', C.snow, { max: IN });
    c.save(); c.translate(-1150 * (1 - q), -420 * (1 - q)); // it comes in from the upper left
    c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = -60 + i * 97 % 620, y = 1000 + i * 61 % 640, l = 90 + i * 53 % 260; c.strokeStyle = `rgba(255,255,255,${.25 + i % 4 * .12})`; c.lineWidth = 2 + i % 3 * 2; path(c, [[x - l, y - l * .34], [x, y]]); c.stroke(); }
    c.fillStyle = 'rgba(28,62,100,.24)'; c.beginPath(); if (px) c.ellipse(b ? 460 : 570, 1672, b ? 260 : 340, 28, b ? .25 : .13, 0, 7); else c.ellipse(590, 1676, 400, 32, .05, 0, 7); c.fill();
    if (px) { spray(c, b ? 330 : 300, b ? 1600 : 1610, 520, -1, 1000, q); pic(c, b ? 'board2' : 'ski2', b ? 330 : 130, b ? 890 : 1010); spray(c, 430, 1670, 330, -1, 900, q); spray(c, b ? 560 : 640, 1690, 170, -1, 320, q); if (b) spray(c, 830, 1600, 130, -1, 200, q); } else if (b) { spray(c, 430, 1690, 620, -1, 1300, q); pic(c, 'board2', 330, 890, 520); spray(c, 470, 1690, 330, -1, 1100, q); spray(c, 520, 1700, 210, 1, 360, q); } else { spray(c, 330, 1650, 520, -1, 1300, q); pic(c, 'ski2', 130, 1010, 900); spray(c, 330, 1672, 300, -1, 800, q); spray(c, 640, 1690, 170, -1, 320, q); }
    c.restore(); foot(c, a, o, C.ink);
  }

  function bestday(c, a, p, o) {
    const L = TX[lang], B = a.best, one = a.days === 1, N = [...new Set(B.L.map(s => place(s.resort, L)))]; scene(c, 'mist', '#a9cbe3');
    head(c, one ? L.bd1 : L.bdH, C.ink); const yr = a.key === 'all' ? B.date.slice(0, 4) : '', dw = T(c, dt(B.date), M - 4 - 500 * (1 - cam), 600, 330, 'n', C.rust, { max: IN - (yr && wide(c, yr, 110, 'n') + 24) }), nm = N.join(L.sep), more = split(c, nm, 62, 'b', IN).length > 1 ? 66 : 0; if (yr) T(c, yr, M + dw + 24, 600, 110, 'n', C.ink); name(c, nm, M, 706 + more, 62, C.ink, IN); panel(c, 40, 756 + more * 1.1, W - 80, 1010 - more * 1.1);
    const S = B.L.filter(s => s.hasEle && s.track.length > 1), Q = S.reduce((x, s) => x.concat(s.track), []); if (Q.length) {
      const t0 = Math.min(...Q.map(t => t[3])), t1 = Math.max(...Q.map(t => t[3]), t0 + 2), lo = Math.min(...Q.map(t => t[2])), hi = Math.max(...Q.map(t => t[2]), lo + 1), x0 = M, y0 = 1400, h = 450 - more * .4, X = m => x0 + 6 + (m - t0) / (t1 - t0) * (IN - 12), Y = e => y0 - 14 - (e - lo) / (hi - lo) * h;
      c.fillStyle = '#c9d9e6'; c.fillRect(M, Y(hi) - 1, IN, 3); c.fillRect(M, y0, IN, 3); T(c, `${num(hi)} m`, M, Y(hi) - 18, 36, 'm', C.ink);
      const lg = (Q.some(t => t[4] !== 2) ? [[C.hot, L.down, 10], ['#7f9cb6', L.up, 6]] : []).map(([k, s, w]) => [k, s, w, wide(c, s, 36, 'm')]); let x = W - M + 36 - sum(lg, l => l[3] + 98); for (const [k, s, w, v] of lg) { c.fillStyle = k; c.fillRect(x, Y(hi) - 30 - w / 2, 46, w); T(c, s, x + 62, Y(hi) - 18, 36, 'm', C.ink); x += 62 + v + 36; }
      for (const s of S) {
        const T = s.track, D = T.map(t => [X(t[3]), Y(t[2])]); c.save(); c.beginPath(); c.rect(0, 0, X(t0 + (t1 - t0) * at(p, 0, 1)) + (p < 1 ? 0 : 20), H); c.clip(); path(c, [...D, [last(D)[0], y0], [D[0][0], y0]], true); { const g = c.createLinearGradient(0, Y(hi), 0, y0); g.addColorStop(0, '#8fb9d9'); g.addColorStop(1, '#e6f0f8'); c.fillStyle = g; } c.fill(); c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round';
        for (const k of [0, 1]) { c.strokeStyle = k ? C.hot : '#7f9cb6'; c.lineWidth = k ? 9 : 5; c.beginPath(); T.forEach((t, i) => { if (i && (t[4] === 2 && t[3] - T[i - 1][3] < 4) === !!k) { c.moveTo(...D[i - 1]); c.lineTo(...D[i]); } }); c.stroke(); } c.restore();
      }
      const st = [1, 2, 5, 10, 15, 30, 60, 120, 180].find(v => (t1 - t0) / v <= 5.5) || 240; for (let m = Math.ceil(t0 / st) * st; m <= t1; m += st) { const x = X(m); c.fillStyle = '#7f9cb6'; c.fillRect(x - 1.5, y0, 3, 14); const s = hm(m).replace(/^0/, ''), v = wide(c, s, 34, 'm') / 2, u = clamp(x, M + v, W - M - v); if (Math.abs(u - x) < 30) T(c, s, u, y0 + 54, 34, 'm', C.ink, { al: 'center' }); }
    }
    const m = B.L.reduce((x, s) => x.concat(s.runs.map(r => r.m)), []).sort((x, y) => x - y), many = one && m.length > 1;
    row(c, 1560, [one ? [many ? L.r1 : L.go, hm(m[0]), ''] : [L.runs, B.runs, L.run], many ? [L.rn, hm(last(m)), ''] : [L.vert, num(B.vert), 'm'], many ? [L.runs, m.length, L.run] : [L.dist, x1(B.dist / 1000), 'km']], C.ink, 140); foot(c, a, o, C.ink);
  }

  function clock(c, a, p, o) {
    // a clock face: each half hour of the day sits where the hour hand would point, evening runs in red outside the morning ones
    const L = TX[lang], D = a.bins, pk = D.indexOf(Math.max(...D)); scene(c, 'night', '#0c1c33'); head(c, L.clH, C.snow, L.clS, C.ice);
    const slot = Array.from({ length: 24 }, () => [0, 0]); D.forEach((v, i) => { slot[i % 24][i >= 34 || i < 10 ? 1 : 0] += v; }); const mx = Math.max(...slot.map(s => s[0] + s[1])), night = slot.some(s => s[1]), x = W / 2, y = night ? 910 : 940, r0 = 200, r1 = 424, an = h => (h / 12 - .25) * 2 * Math.PI;
    dot(c, x, y, r1 + 104, px ? '#0b0f20' : 'rgba(8,20,38,.62)'); dot(c, x, y, r1 + 14, px ? '#243250' : 'rgba(42,74,112,.55)'); for (let i = 0; i < 24; i++) { c.save(); c.translate(x, y); c.rotate(i / 24 * 2 * Math.PI); c.fillStyle = i % 2 ? '#5b7da3' : '#9dbbd9'; c.fillRect(-2, -r1 - 4, 4, i % 2 ? 14 : 26); c.restore(); }
    slot.forEach((s, i) => { let r = r0; const near = Math.abs((i - pk % 24 + 36) % 24 - 12), q = at(p, .1 + near * .02, .7 + near * .02); s.forEach((v, j) => { if (!v) return; const e = r + (r1 - r0) * v / mx * q, g = .012; c.fillStyle = i === pk % 24 && (pk >= 34 || pk < 10 ? 1 : 0) === j ? C.gold : j ? C.hot : C.ice; c.beginPath(); c.arc(x, y, r, an(i / 2) + g, an(i / 2 + .5) - g); c.arc(x, y, e, an(i / 2 + .5) - g, an(i / 2) + g, true); c.fill(); r = e; }); });
    dot(c, x, y, r0 - 12, '#0c1c33'); for (let h = 1; h <= 12; h++) T(c, h, x + Math.cos(an(h)) * (r1 + 60), y + Math.sin(an(h)) * (r1 + 60) + 17, 46, 'b', C.snow, { al: 'center' });
    T(c, L.peak, x, y - 50, 38, 'm', C.snow, { al: 'center', max: 300 }); T(c, hm(pk * 30), x, y + 74, 124, 'n', C.gold, { al: 'center' });
        if (px) { c.fillStyle = '#0b0f20'; c.fillRect(0, 1540, W, H - 1540); } else { const g = c.createLinearGradient(0, 1380, 0, H); g.addColorStop(0, 'rgba(8,20,38,0)'); g.addColorStop(.35, 'rgba(8,20,38,.72)'); g.addColorStop(1, 'rgba(8,20,38,.86)'); c.fillStyle = g; c.fillRect(0, 1380, W, H - 1380); }
    if (night) { dot(c, M + 14, 1494, 14, C.hot); T(c, L.clN, M + 44, 1506, 36, 'm', C.snow); }
    row(c, 1610, [[L.first, hm(a.firstRun), ''], spent(a, L)], C.snow); foot(c, a, o, C.snow);
  }

  function compare(c, a, p, o) {
    const L = TX[lang], V = a.prev, q = at(p, 0, .8), S = a.key[0] === 's', r = a[a.main] / V[a.main], g = (r - 1) * 100; scene(c, 'chair', '#5f9ccb'); head(c, S ? L.cmpS : L.cmpY, C.snow);
    const ag = Math.abs(g), rf = v => ag < .05 ? '±0%' : r >= 10 ? L.times(x1(r * v)) : (g >= 0 ? '+' : '−') + (ag < .95 ? (ag * v).toFixed(1) : num(ag * v)) + '%'; const up = figure(c, rf(1), rf(q), 610, 340, C.snow); T(c, L[a.main], M, 710 - up, 60, 'b', C.snow); if (V.same) T(c, (S ? L.sameS : L.sameY)(dt(V.same)), M, 776 - up, 38, 'm', C.snow, { max: IN });
    const old = label(a.key[0] + (+a.key.slice(1) - 1)), R = [[L.days, a.days, V.days, v => num(v) + (L.day && ' ' + L.day)], [L.runs, a.runs, V.runs, v => num(v) + (L.run && ' ' + L.run)], [L.vert, a.vert, V.vert, v => num(v) + ' m'], [L.dist, a.dist / 1000, V.dist / 1000, v => x1(v) + ' km'], [L.top, a.top, V.top, v => v.toFixed(1) + ' km/h']].filter(x => x[1] && x[2]), y0 = 880, h = Math.min(220, (1760 - y0) / R.length), b = h * .235; panel(c, 40, 822, W - 80, h * R.length + 66);
    R.forEach(([l, n, m, f], i) => { const y = y0 + i * h, mx = Math.max(n, m), lw = 130, vw = Math.max(wide(c, f(n), 40, 'b'), wide(c, f(m), 40, 'b')) + 20, w = IN - lw - vw; T(c, l, M, y + 34, 40, 'b', C.ink); [[n, C.hot, label(a.key)], [m, C.mid, old]].forEach(([v, col, t], j) => { const yy = y + 50 + j * (b + 10), v2 = Math.max(8, w * v / mx * q); T(c, t, M, yy + b / 2 + 13, 36, 'm', C.ink, { max: lw - 16 }); rr(c, M + lw, yy, v2, b, [0, 8, 8, 0], col); T(c, f(v * q), M + lw + v2 + 16, yy + b / 2 + 14, 40, j ? 'm' : 'b', C.ink); }); }); foot(c, a, o, C.ink);
  }

  // What the goggles see for each rider type: a scene, where to look in it, and the light it is seen in.
  const LENS = { night: ['night', 760, '#1c3f8f', .18], early: ['fuji', 780, '#ff7a3c', .55], explore: ['chair', 640, '#3aa0d8', .18], home: ['day', 720, '#f0a63a', .28], speed: ['speed', 700, '#ff5a2a', .50], grind: ['chair', 560, '#f39a2c', .42], weekend: ['day', 700, '#e0508a', .45], chill: ['mist', 760, '#4fc3d8', .30] };
  function persona(c, a, p, o) {
    const L = TX[lang], [n, why] = L.type[a.type], q = at(p, .1, .85), [sc, sy, tint, amt] = LENS[a.type], one = a.days === 1; scene(c, 'snow', '#eef4f9'); head(c, L.tyH, C.ink); const nz = Math.min(190, 190 * IN / wide(c, n, 190, 'b')), ny = 268 + nz * .9; c.globalAlpha = at(p, .35, .7); T(c, n, M - 4, ny + 90 * (1 - at(p, .35, .8)), nz, 'b', C.ink, px && { max: IN + 8 }); c.globalAlpha = at(p, .6, .95); T(c, why(a), M, ny + 46 + nz * .3, 50, 'm', C.ink, { max: IN });
    // goggles lying on the snow, a slope mirrored in the lens
    c.globalAlpha = 1; if (px) px.goggles(c, a.type, sc, 620 + 1300 * (1 - q)); else { c.save(); c.translate(W / 2, 1070 + 1300 * (1 - q)); c.rotate(-.06 + .8 * (1 - q));
    const g = k => { const f = new Path2D(), w = 455 * k, h = 285 * k; f.moveTo(-w * .75, -h); f.bezierCurveTo(-w * .3, -h * 1.12, w * .3, -h * 1.12, w * .75, -h); f.bezierCurveTo(w * 1.05, -h * .95, w * 1.05, h * .1, w * .86, h * .62); f.bezierCurveTo(w * .7, h * 1.08, w * .3, h * 1.02, w * .17, h * .62); f.bezierCurveTo(w * .08, h * .4, -w * .08, h * .4, -w * .17, h * .62); f.bezierCurveTo(-w * .3, h * 1.02, -w * .7, h * 1.08, -w * .86, h * .62); f.bezierCurveTo(-w * 1.05, h * .1, -w * 1.05, -h * .95, -w * .75, -h); f.closePath(); return f; };
    c.save(); c.shadowColor = 'rgba(28,62,100,.55)'; c.shadowBlur = 60; c.shadowOffsetX = 26; c.shadowOffsetY = 46; c.fillStyle = C.ink; c.fill(g(.99)); c.restore();
    c.save(); c.clip(g(.96)); const im = IMG[sc]; c.fillStyle = '#6fa6cf'; c.fillRect(-520, -340, 1040, 680); if (im) c.drawImage(im, 0, sy * im.height / H, im.width, 640 * im.height / H, -500, -300, 1000, 593);
    c.globalCompositeOperation = 'color'; c.globalAlpha = amt; c.fillStyle = tint; c.fillRect(-520, -340, 1040, 680); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .8; c.fillRect(-520, -340, 1040, 680); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    const G = c.createRadialGradient(-120, -120, 80, 0, 0, 560); G.addColorStop(0, 'rgba(255,255,255,.22)'); G.addColorStop(.55, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(6,16,30,.62)'); c.fillStyle = G; c.fillRect(-520, -340, 1040, 680);
    const S = c.createLinearGradient(-420, -300, -60, 120); S.addColorStop(0, 'rgba(255,255,255,.55)'); S.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = S; path(c, [[-330, -340], [-150, -340], [-420, 300], [-560, 300]], true); c.fill(); path(c, [[-110, -340], [-66, -340], [-330, 300], [-374, 300]], true); c.fill(); c.restore();
    pic(c, 'goggles', -540, -450, 1080); c.restore(); } flakes(c, 60, p, .9);
    const time = spent(a, L), high = a.maxE > 0 && [L.high, num(a.maxE), 'm'];
    row(c, 1560, !a.longest ? [time, [L.top, a.top.toFixed(1), 'km/h']] : one ? [time, a.type === 'chill' ? high : [L.avg, avg(a), 'km/h']] : [[L.longest, x1(a.longest.d / 1000), 'km'], high], C.ink, 140); foot(c, a, o, C.ink);
  }

  // Bars under the pass. One day: its timeline with a bar for every run. Otherwise the calendar, with a bar for every ski day.
  function bars(c, a, x, y, w, h) {
    const B = [], day = d => Date.parse(d + 'T00:00:00Z') / 864e5; let t0, t1, tick;
    if (a.days === 1) { const Q = a.S.reduce((o, s) => o.concat(s.track), []), R = a.S.reduce((o, s) => o.concat(s.runs), []); t0 = Math.min(...Q.map(t => t[3])); t1 = Math.max(...Q.map(t => t[3]), t0 + 1); R.forEach(r => B.push([r.m, r.z / 60])); tick = (t1 - t0) / 90; }
    else { const f = a.dates[0], l = last(a.dates), e = Date.UTC(+l.slice(0, 4), +l.slice(5, 7), 1) / 864e5; t0 = day(f.slice(0, 7) + '-01'); t1 = Math.max(e, t0 + 121); a.dates.forEach(d => B.push([day(d), 1])); tick = Math.max(1, (t1 - t0) / 130); }
    const X = t => x + (t - t0) / (t1 - t0) * w, on = B.map(([t, d]) => [X(t), Math.max(4, d / (t1 - t0) * w * .82)]); c.fillStyle = C.ink; if (px) { for (let u = x, i = 0; u < x + w - 9; u += [20, 30, 20, 40][i++ % 4]) if (!on.some(([v, d]) => u > v - 16 && u < v + d + 7)) c.fillRect(u, y, 9, h * .72); } else for (let t = t0, i = 0; t < t1 - tick / 2; t += tick, i++) { const u = X(t); if (!on.some(([v, d]) => u > v - 5 && u < v + d + 2)) c.fillRect(u, y, i % 7 ? 2 : 4, h * .72); } c.fillStyle = C.hot; on.forEach(([v, d]) => { d = Math.min(d, x + w - v); if (d < 44) return c.fillRect(v, y, d, h); for (let u = 0, i = 0; u < d; i++) { const b = [16, 7, 12, 22, 5][i % 5]; c.fillRect(v + u, y, Math.min(b, d - u), h); u += b + [6, 9, 5][i % 3]; } });
  }
  function pass(c, a, p, o) {
    // the pass hangs from the zip of a jacket; its blank face is in the picture, turned by 1.6 degrees
    const L = TX[lang], one = a.days === 1, kind = one ? L.pass1 : a.key === 'all' ? L.passL : a.key[0] === 'y' ? L.passY : L.pass, w = 912, h = 1505, x = -w / 2, y = -h / 2, hh = 430, sw = (1 - p) ** 2;
    c.save(); c.translate(540, 960); c.rotate(.06 * sw * Math.sin(p * 14 + 1)); c.scale(1 + .45 * sw, 1 + .45 * sw); c.translate(-540, -960); scene(c, 'jacket', '#1d4b66');
    c.save(); c.translate(540, 1015); if (!px) c.rotate(1.6 * Math.PI / 180); c.scale(.93, .93); if (px) rr(c, x - 24, y - 18, w + 48, h + 36, 66, '#c8d2e4'); if (px || !IMG.jacket) rr(c, x, y, w, h, 54, '#ffffff'); c.save(); rr(c, x, y, w, h, 54); c.clip(); const im = IMG.speed; c.fillStyle = '#4f93c4'; c.fillRect(x, y, w, hh); if (px) px.header(c, x, y, w, hh); else { if (im) c.drawImage(im, 0, im.height * .30, im.width, im.width * hh / w, x, y, w, hh);
    const G = c.createLinearGradient(0, y, 0, y + hh); G.addColorStop(0, 'rgba(16,48,82,.62)'); G.addColorStop(.5, 'rgba(16,48,82,.10)'); G.addColorStop(1, 'rgba(16,38,59,.72)'); c.fillStyle = G; c.fillRect(x, y, w, hh); } c.fillStyle = 'rgba(255,255,255,.62)'; c.fillRect(x, y + hh, w, h - hh); c.fillStyle = C.hot; c.fillRect(x, y + hh, w, 10); c.restore();
    const pw = pill(c, a, x + w - 50, y + 62, L, C.ink), room = w - 106 - (pw ? pw + 30 : 0); if (o.name && split(c, o.name, 52, 'b', room).length > 1) name(c, o.name, x + 56, y + 158, 52, C.snow, room); else { if (o.name) T(c, kind, x + 56, y + 84, 38, 'm', C.snow, { max: room }); T(c, o.name || kind, x + 56, y + (o.name ? 162 : 124), 68, 'b', C.snow, { max: room }); }
    const lw = T(c, one ? dt(a.dates[0]) : label(a.key), x + w - 50, y + hh - 38, 200, 'n', C.snow, { al: 'right', max: 400 }); T(c, L.type[a.type][0], x + 56, y + hh - 42, 58, 'b', C.snow, { max: w - 106 - lw - 36 });
    const time = spent(a, L), ele = a.vert > 0, D = [!one && [L.days, a.days, L.day], ele && [L.runs, num(a.runs), L.run], ele && [L.vert, num(a.vert), 'm'], [L.dist, x1(a.dist / 1000), 'km'], [L.top, a.top.toFixed(1), 'km/h'], one || a.resorts.length < 2 ? time : [L.resorts, a.resorts.length, ''], one && (!ele ? [L.avg, avg(a), 'km/h'] : a.runs > 1 ? [L.longest, x1(a.longest.d / 1000), 'km'] : [L.high, num(a.maxE), 'm'])].filter(Boolean).slice(0, 6);
    const rows = Math.ceil(D.length / 2), rh = 618 / rows, z = rows > 2 ? 118 : 132, cw = (w - 112 - 40) / 2; D.forEach(([l, v, u], i) => { const gx = x + 56 + (i % 2) * (cw + 40), gy = y + hh + 74 + Math.floor(i / 2) * rh, m = cw - (u ? wide(c, u, 40, 'b') + 16 : 0); T(c, l, gx, gy, 34, 'm', C.ink); const k = px ? px.fits(c, v, z, 'n', m) : Math.min(m, wide(c, v, z, 'n')); T(c, cnt(v, at(p, .3 + i * .06, .75 + i * .05)), gx, gy + z * 1.13, z, 'n', C.ink, { max: m }); if (u) T(c, u, gx + k + 16, gy + z * 1.13, 40, 'b', C.ink); });
    c.fillStyle = '#c9d9e6'; c.fillRect(x + 56, y + 1092, w - 112, 3); const many = a.resorts.length > 1 && !one, once1 = many && a.resorts[0].days < 2; // nowhere is home yet when every area was visited once
    T(c, once1 ? `${L.bdH}　${dt(a.best.date)}` : many ? L.fav : L.at, x + 56, y + 1150, 34, 'm', C.ink); const home = once1 ? [...new Set(a.best.L.map(s => place(s.resort, L)))].join(L.sep) : a.resorts[0].name || !pref ? place(a.resorts[0].name, L) : pref; T(c, home, x + 56, y + 1226, 64, 'b', C.ink, { max: w - 112 });
    bars(c, a, x + 56, y + 1286, w - 112, 160); c.restore(); c.restore(); if (!px) flakes(c, 80, p, .8); foot(c, a, { ...o, name: '' }, C.snow);
  }

  // ---- the deck: cards that would be empty or repeat another one are left out, and neighbours never share a picture
  // Only in the recap of a calendar year. Twelve months fill up one after the other; the winter halves of two seasons meet in one year.
  function months(c, a, p, o) {
    const L = TX[lang], V = new Array(12).fill(0), N = new Array(12).fill(0), y = a.key.slice(1); if (px) bg(c, '#ffffff'); else scene(c, 'snow', '#eef4f9', 'rgba(255,255,255,.35)'); head(c, L.yrH(y), C.ink);
    for (const d of a.byDay) { const m = +d.date.slice(5, 7) - 1; V[m] += d[a.main]; N[m]++; }
    const mx = Math.max(...V), f = v => a.main === 'vert' ? num(v) + ' m' : x1(v / 1000) + ' km', h = 102, lw = lang === 'en' ? 150 : 140, x = M + lw, w = IN - lw; let k = 0; const n = N.filter(Boolean).length;
    V.forEach((v, i) => {
      const yy = 306 + i * h, b = 74, on = N[i] > 0, q = on ? at(p, k / n * .55, k / n * .55 + .4) : 0; if (on) k++; c.globalAlpha = on ? 1 : .38; T(c, lang === 'en' ? L.mon[i].toUpperCase() : i + 1, M, yy + 64, 74, 'n', C.ink); if (lang !== 'en') T(c, '月', M + wide(c, i + 1, 74, 'n') + 6, yy + 64, 34, 'b', C.ink); c.globalAlpha = 1;
      rr(c, x, yy, w, b, 18, px ? '#c6e4fd' : 'rgba(120,158,194,.20)'); if (!on || q <= 0) return; const best = v === mx, bw = Math.max(30, w * v / mx * q), s = f(v * q), t = L.nd(N[i]), sw = wide(c, f(v), 44, 'b'), tw = wide(c, t, 36, 'm'), full = w * v / mx, all = sw + tw + 80, inside = full > all; rr(c, x, yy, bw, b, 18, best ? C.hot : C.sea);
      c.save(); c.globalAlpha = Math.min(1, q * 2); const col = inside ? best ? C.ink : C.snow : C.ink, X = inside ? x + 24 : x + Math.max(full, 30) + 22; T(c, s, X, yy + 53, 44, 'b', col); T(c, t, X + sw + 24, yy + 51, 36, 'm', col); c.restore();
    });
    const top = V.indexOf(mx); row(c, 1610, [[L.yrBest, L.mon[top], '', C.rust, 'b'], [L.yrMon, n, L.yrMonU], [L.firstD, dt(a.dates[0]), '']], C.ink); foot(c, a, o, C.ink);
  }
  // The best days counted down from the last place to the first, each with the shape of its day.
  function top5(c, a, p, o) {
    const L = TX[lang], R = [...a.byDay].sort((x, y) => y[a.main] - x[a.main]).slice(0, 5), n = R.length, h = 278; scene(c, 'chair', '#5f9ccb'); head(c, L.topH(n, a.key.slice(1)), C.snow, L.topS[a.main === 'vert' ? 0 : 1], C.snow);
    R.forEach((d, i) => {
      const e = at(p, (n - 1 - i) * .15, (n - 1 - i) * .15 + .36); if (e <= 0) return; const y = 372 + i * h, one = !i, ink = one ? C.snow : C.ink; c.save(); c.globalAlpha = Math.min(1, e * 1.6); c.translate((1 - e) * 420, 0);
      c.save(); c.shadowColor = 'rgba(16,38,59,.3)'; c.shadowBlur = 30; c.shadowOffsetY = 10; rr(c, 40, y, W - 80, h - 26, 32, one ? C.deep : 'rgba(250,252,254,.95)'); c.restore();
      const Q = d.L.filter(s => s.hasEle).flatMap(s => s.track); if (Q.length > 2) { c.save(); c.beginPath(); c.roundRect(40, y, W - 80, h - 26, 32); c.clip(); const t0 = Q[0][3], t1 = last(Q)[3], E = Q.map(t => t[2]), lo = Math.min(...E), hi = Math.max(...E), B = y + h - 26, P = Q.map(t => [250 + (t[3] - t0) / (t1 - t0 || 1) * (W - 290), B - 12 - (t[2] - lo) / (hi - lo || 1) * 104 * e]); path(c, base(P, B), true); c.fillStyle = one ? 'rgba(121,169,205,.34)' : 'rgba(121,169,205,.30)'; c.fill(); c.restore(); }
      T(c, i + 1, 150, y + 190, 180, 'n', one ? C.gold : C.sea, { al: 'center' }); const fig = a.main === 'vert' ? num(d.vert * e) + ' m' : x1(d.dist * e / 1000) + ' km', fw = wide(c, a.main === 'vert' ? num(d.vert) + ' m' : x1(d.dist / 1000) + ' km', 74, 'b'); T(c, dt(d.date), 262, y + 100, 84, 'n', one ? C.gold : C.rust); T(c, fig, W - 84, y + 98, 74, 'b', ink, { al: 'right' });
      const rt = d.runs ? L.nr(d.runs) : '', rw = rt ? wide(c, rt, 42, 'm') + 30 : 0, nm = [...new Set(d.L.map(s => place(s.resort, L)))].join(L.sep), room = W - 84 - 262 - rw; name(c, nm, 262, split(c, nm, 50, 'b', room).length > 1 ? y + 222 : y + 176, 50, ink, room); if (rt) T(c, rt, W - 84, y + 176, 42, 'm', ink, { al: 'right' }); c.restore();
    }); foot(c, a, o, C.ink);
  }
  const CARDS = { cover, months, map, rack, distance, calendar, places, tracks, vertical, top5, bestday, speed, compare, clock, persona, pass };
  const deck = a => {
    const ele = a.vert > 0, one = a.days === 1, yr = a.key[0] === 'y', ok = { calendar: !one, months: yr && new Set(a.dates.map(d => d.slice(5, 7))).size > 1, top5: yr && a.days > 5, rack: a.days > 2 && a.days <= 36, map: Object.keys(a.prefs).length > 0, places: !one || a.runs !== 1, tracks: a.resorts.length > 1, distance: a.dist > 0, vertical: ele, speed: a.top > 0, bestday: ele, clock: !one && a.runs > 0, compare: !one && !!a.prev && a.prev[a.main] > 0 };
    const order = one && ele ? ['cover', 'bestday', 'map', 'places', 'distance', 'vertical', 'speed', 'persona', 'pass'] : ele ? Object.keys(CARDS) : ['cover', 'months', 'map', 'rack', 'distance', 'calendar', 'places', 'tracks', 'top5', 'speed', 'compare', 'persona', 'pass'];
    return order.filter(k => ok[k] !== false);
  };
  // How long a card takes to come in, in ms: most the same, the tracks as long as there is to ski.
  const lasts = (id, a) => id === 'tracks' || id === 'places' && a.resorts.length === 1 ? clamp(2500 + 220 * sum(a.S.filter(s => s.resort === a.resorts[0].name), s => s.runs.length), 4500, 12000) : id === 'top5' ? 4200 : 2800;
  let held = {}; // what the pixel look shows now, so that a step is painted once
  function draw(c, id, a, p, o) {
    if (o.look !== 'pixel' || !root.Pixel || !root.Pixel.ready(o.lang)) return paint(c, id, a, p, o); if (p < 1) { const n = Math.round(lasts(id, a) / 66); p = Math.floor(p * n) / n; } // 15 steps a second
    px = root.Pixel; const k = [id, p, o.lang, o.ride, o.name, o.sample].join('\n'); try { if (held.a !== a || held.k !== k) { held = {}; paint(px.begin(o.lang), id, a, p, o); px.end(); held = { a, k }; } px.show(c); } finally { px = null; }
  }
  function paint(c, id, a, p, o) { lang = o.lang; pref = Object.keys(a.prefs).find(k => a.prefs[k].includes('')) || ''; pref = pref && prefName(pref, true); nowhere = pref && TX[lang].unkP(pref); c.save(); c.clearRect(0, 0, W, H); { const u = Math.min(1, p * lasts(id, a) / 2800); now = u; cam = at(u, 0, .6); } CARDS[id](c, a, p, o); c.restore(); }
  // Load exactly the glyphs the deck uses, so no card is exported with a fallback face.
  async function fonts(a, o) {
    if (o.look === 'pixel' && root.Pixel) try { await Promise.all([loadArt(), root.Pixel.load(o.lang)]); held = {}; return; } catch { } // without its font: the normal look
    const pics = loadArt();
    const k = document.createElement('canvas'); k.width = k.height = 1; const c = k.getContext('2d'); rec = {}; for (const id of deck(a)) draw(c, id, a, 1, o); const r = rec; rec = null;
    await Promise.race([Promise.allSettled(Object.entries(r).map(([f, s]) => document.fonts.load(f.replace('SZ', 40), [...new Set(s + '0123456789.,:/')].join('')))), new Promise(z => setTimeout(z, 6000))]); await pics;
  }
  root.Cards = { TX, W, H, deck, draw, lasts, fonts, label, num, short, hm, x1 };
})(globalThis);
