{
  const $ = i => document.getElementById(i), E = Engine, K = Cards;
  const UI = {
    zh: {
      title: '滑雪年度回顧', h1: '把你的滑雪紀錄\u200b變成雪季回顧', lead: '從 yukiyama 匯出 GPX，丟進來，就會得到一組可以發限動的回顧卡片。', pick: '選擇 GPX 檔', hint: '可以一次選很多個，也可以拖進來。支援 .gpx 和裝著 GPX 的 .zip。', priv: '檔案只在你的瀏覽器裡計算，不會上傳到任何伺服器。',
      cards: '你的回顧卡片', name: '卡片上的名字', period: '回顧期間', one: '儲存這張', all: '全部存成 ZIP', vid: '存成影片', days: '滑雪日', daysp: '雪場認錯了可以直接改名，同一座雪場會一起改。取消勾選就不列入回顧。雪季從 7 月 1 日算起，5 到 9 月的滑雪日可以自己選要算哪一季。', wipe: '清除這台裝置上的所有紀錄',
      how: '怎麼拿到 GPX', foot: '獨立製作，與 yukiyama、YAMAP 無關。雪場位置 © OpenStreetMap contributors（ODbL），經 Overture Maps。速度與落差由 GPS 推算，會有誤差。',
      steps: [['yukiyama', 'App 更新到 Ver.11.1 以上，打開某一天的滑走履歷，匯出 GPX。Android 會問要用哪個 App 開啟：裝了 Yuki Recap 就直接點它，沒裝就選「檔案」類的 App 存下來再回這裡選。'], ['其他滑雪 App', '只要能匯出帶有時間的 GPX 就可以用。有高度資料才能算出趟數與落差。'], ['手機上選不到檔案？', 'iPhone 先把 GPX 存到「檔案」App，Android 存到「下載」，再回來按「選擇 GPX 檔」。']],
      sample: '這是示範資料，加入你的 GPX 就會換掉', play: '播放', pause: '暫停', prev: '上一張', next: '下一張', season: k => K.label(k) + ' 雪季', year: k => K.label(k) + ' 年度回顧', life: '生涯回顧', open: '進行中', done: '完整', seal: '我這季已經封板了', auto: '雪季', runs: '趟', del: '刪除這一天', inc: '列入回顧',
      reading: (i, n) => `讀取中 ${i} / ${n}`, added: n => `加入了 ${n} 個滑雪日。`, dup: n => `${n} 個已經有了，略過。`, bad: (f, w) => `${f}：${w}`, w: { notgpx: '不是 GPX 檔', notime: '沒有時間資料，無法判斷是哪天滑的', empty: '沒有足夠的軌跡點', badzip: 'ZIP 打不開', nogpx: 'ZIP 裡沒有 GPX', none: '軌跡太短', x: '讀不到這個檔案' },
      wait: '製作中', saved: '已儲存。', no: '沒有儲存成功，再試一次。', hold: '長按圖片或影片就能儲存', close: '關閉', rec: s => `錄影中，還有 ${s} 秒，請停在這個頁面`, novid: '這個瀏覽器不能錄影片，請改存圖片。', stop: '取消錄影', none: '這段期間沒有列入的滑雪日。', sure: '再按一次確認清除', nostore: '這個瀏覽器不能保存紀錄，關掉頁面後要重新加入檔案。',
      napp: '在 yukiyama 匯出 GPX，在跳出的 App 清單點「Yuki Recap」，就會自動進來。', nall: '一鍵全部存相簿並分享', nopen: '打開 yukiyama', nofold: '設定自動匯入資料夾', refold: '更換自動匯入資料夾', noyk: '這支手機沒有安裝 yukiyama。', nsaved: '已存到相簿的 YukiRecap。'
    },
    ja: {
      title: '滑走ふりかえり', h1: 'あなたの滑走ログを、\u200bシーズンのふりかえりに', lead: 'yukiyamaから書き出したGPXを入れるだけ。ストーリーズにそのまま載せられるカードになります。', pick: 'GPXファイルを選ぶ', hint: 'まとめて選択、ドラッグ＆ドロップもOK。.gpx と、GPX入りの .zip に対応。', priv: 'ファイルはブラウザの中だけで計算し、サーバーには送信しません。',
      cards: 'ふりかえりカード', name: 'カードに入れる名前', period: '期間', one: 'この1枚を保存', all: '全部をZIPで保存', vid: '動画で保存', days: '滑走日', daysp: 'スキー場名が違うときは書き換えてください。同じ場所はまとめて変わります。チェックを外すと集計から除きます。シーズンは7月1日区切りで、5〜9月の日はどちらに入れるか選べます。', wipe: 'この端末の記録をすべて消去',
      how: 'GPXの用意のしかた', foot: '個人制作であり、yukiyama・YAMAPとは関係ありません。スキー場の位置 © OpenStreetMap contributors（ODbL）、Overture Maps経由。速度と標高差はGPSからの推定値です。',
      steps: [['yukiyama', 'アプリをVer.11.1以降に更新し、滑走履歴を開いてGPXを書き出します。Androidでは開くアプリを聞かれるので、Yuki Recapがあればそれを、なければファイル管理アプリで保存してからここで選んでください。'], ['ほかのスキーアプリ', '時刻つきのGPXなら使えます。本数と標高差の計算には標高データが必要です。'], ['スマホでファイルが選べないとき', 'iPhoneは「ファイル」、Androidは「ダウンロード」に保存してから「GPXファイルを選ぶ」を押してください。']],
      sample: 'サンプルです。GPXを追加すると置き換わります', play: '再生', pause: '一時停止', prev: '前へ', next: '次へ', season: k => K.label(k) + ' シーズン', year: k => K.label(k) + '年 年間まとめ', life: '通算ふりかえり', open: '進行中', done: '全期間', seal: '今季はもうシーズンアウトした', auto: 'シーズン', runs: '本', del: 'この日を削除', inc: '集計に含める',
      reading: (i, n) => `読み込み中 ${i} / ${n}`, added: n => `${n}日分を追加しました。`, dup: n => `${n}件は追加済みのためスキップ。`, bad: (f, w) => `${f}：${w}`, w: { notgpx: 'GPXファイルではありません', notime: '時刻がないため日付がわかりません', empty: '軌跡の点が足りません', badzip: 'ZIPを開けません', nogpx: 'ZIPにGPXがありません', none: '軌跡が短すぎます', x: '読み込めませんでした' },
      wait: '作成中', saved: '保存しました。', no: '保存できませんでした。もう一度お試しください。', hold: '長押しで保存できます', close: '閉じる', rec: s => `録画中、残り${s}秒。このページを開いたままに`, novid: 'このブラウザでは動画を作れません。画像で保存してください。', stop: '録画をやめる', none: 'この期間に集計する滑走日がありません。', sure: 'もう一度押すと消去します', nostore: 'このブラウザでは記録を保存できません。閉じると再追加が必要です。',
      napp: 'yukiyamaでGPXを書き出し、アプリ一覧で「Yuki Recap」を選ぶと自動で追加されます。', nall: 'ワンタップで全部保存・共有', nopen: 'yukiyamaを開く', nofold: '自動取り込みフォルダを設定', refold: '自動取り込みフォルダを変更', noyk: 'この端末にyukiyamaが見つかりません。', nsaved: 'アルバム「YukiRecap」に保存しました。'
    },
    en: {
      title: 'Yuki Recap', h1: 'Turn your ski logs into a season recap', lead: 'Export GPX files from yukiyama, drop them in, and get a set of cards ready for your stories.', pick: 'Choose GPX files', hint: 'Pick as many as you like, or drag them in. Takes .gpx, and .zip files with GPX inside.', priv: 'Everything is worked out in your browser. Your files are never uploaded.',
      cards: 'Your recap cards', name: 'Name on the cards', period: 'Period', one: 'Save this card', all: 'Save all as ZIP', vid: 'Save as video', days: 'Ski days', daysp: 'Wrong ski area? Type over the name; other days at the same place change too. Untick a day to leave it out. Seasons start on 1 July, and days from May to September can be moved to either season.', wipe: 'Delete all records on this device',
      how: 'How to get your GPX', foot: 'An independent project, not affiliated with yukiyama or YAMAP. Ski area locations © OpenStreetMap contributors (ODbL), via Overture Maps. Speed and vertical are estimated from GPS.',
      steps: [['yukiyama', 'Update to Ver. 11.1 or later, open a day in your ski history and export it as GPX. Android asks which app to open it with: tap Yuki Recap if you installed it, otherwise save it with a file manager and choose it here.'], ['Other ski apps', 'Any GPX with timestamps works. Runs and vertical also need elevation.'], ['Phone will not let you pick the file?', 'On iPhone, save the GPX to Files first. On Android, save it to Downloads. Then come back and press Choose GPX files.']],
      sample: 'Sample data. Add your GPX to replace it', play: 'Play', pause: 'Pause', prev: 'Previous', next: 'Next', season: k => K.label(k) + ' season', year: k => K.label(k) + ' year in review', life: 'All time', open: 'in progress', done: 'complete', seal: 'My season is over', auto: 'Season', runs: 'runs', del: 'Delete', inc: 'Include',
      reading: (i, n) => `Reading ${i} of ${n}`, added: n => `Added ${n} ski day${n > 1 ? 's' : ''}.`, dup: n => `Skipped ${n} already here.`, bad: (f, w) => `${f}: ${w}`, w: { notgpx: 'not a GPX file', notime: 'no timestamps, so the date is unknown', empty: 'too few track points', badzip: 'cannot open this ZIP', nogpx: 'no GPX inside this ZIP', none: 'the track is too short', x: 'could not read this file' },
      wait: 'Working', saved: 'Saved.', no: 'Not saved. Try again.', hold: 'Press and hold to save', close: 'Close', rec: s => `Recording, ${s} s left. Keep this page open`, novid: 'This browser cannot make videos. Save images instead.', stop: 'Cancel recording', none: 'No ski days included in this period.', sure: 'Press again to delete', nostore: 'This browser cannot keep records. Add the files again next time.',
      napp: 'Export GPX in yukiyama, tap Yuki Recap in the list of apps, and the day is added for you.', nall: 'Save all and share', nopen: 'Open yukiyama', nofold: 'Set an auto-import folder', refold: 'Change auto-import folder', noyk: 'yukiyama is not installed on this phone.', nsaved: 'Saved to the YukiRecap album.'
    }
  };
  // ---- storage: settings in localStorage, days in IndexedDB; both optional
  const ls = { get: k => { try { return localStorage.getItem('yr-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('yr-' + k, v); } catch { } } };
  const idb = new Promise((ok, no) => { try { const r = indexedDB.open('yuki-recap', 1); r.onupgradeneeded = () => r.result.createObjectStore('days', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = no; } catch (e) { no(e); } }).catch(() => null);
  const tx = async (mode, f) => { const d = await idb; if (!d) return null; return new Promise((ok, no) => { const t = d.transaction('days', mode), q = f(t.objectStore('days')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = no; }).catch(() => null); };

  let lang = ls.get('lang') || (/^ja/.test(navigator.language) ? 'ja' : /^zh/.test(navigator.language) ? 'zh' : 'en'), days = [], demo = null, key = null, stats = null, deck = [], cur = 0, busy = false;
  const t = () => UI[lang], isDemo = () => !days.length, pool = () => isDemo() ? demo || (demo = E.sample()) : days.filter(d => !d.off);
  const opt = () => ({ lang, name: $('name').value.trim(), sample: isDemo() });
  const cv = $('cv'), cx = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- player
  const IN = 1700, HOLD = 5200; let playing = !calm, t0 = 0, raf = 0, still = false;
  function show(i, go = true) { cur = (i + deck.length) % deck.length; t0 = performance.now(); still = !go; [...$('strip').children].forEach((b, j) => b.setAttribute('aria-current', j === cur)); cancelAnimationFrame(raf); frame(performance.now()); }
  function frame(now) {
    if (!stats || busy) return; const e = Math.max(0, now - t0), p = calm || still ? 1 : Math.min(1, e / IN);
    if (p < 1 || !frame.done || frame.done !== stamp()) { K.draw(cx, deck[cur], stats, p, opt()); frame.done = p === 1 ? stamp() : ''; }
    [...$('bars').children].forEach((b, j) => b.firstChild.style.width = (j < cur ? 100 : j > cur ? 0 : playing ? Math.min(100, e / HOLD * 100) : 100) + '%');
    if (playing && e >= HOLD) return show(cur + 1);
    if (playing || p < 1) raf = requestAnimationFrame(frame);
  }
  let rev = 0; const stamp = () => rev + ':' + cur;
  function setPlay(v) { playing = v; $('play').textContent = v ? t().pause : t().play; if (v) show(cur); else { cancelAnimationFrame(raf); still = true; frame(performance.now()); } }

  // ---- render everything that depends on the data
  let job = 0;
  async function refresh(jump) {
    const me = ++job, src = pool(), ps = E.periods(src), saved = ls.get('period');
    if (!ps.includes(key)) key = isDemo() ? 's2025' : ps.includes(saved) ? saved : ps[0] || null; const today = E.ymd(new Date());
    $('period').replaceChildren(...ps.map(k => new Option(k === 'all' ? t().life : (k[0] === 'y' ? t().year(k) : t().season(k) + ' · ' + (E.ongoing(k, today) && ls.get('closed') !== k ? t().open : t().done)), k, false, k === key)));
    stats = key ? E.aggregate(src, key, { closed: ls.get('closed') === key }) : null;
    $('sealbox').hidden = !key || key[0] !== 's' || !E.ongoing(key, today); $('seal').checked = ls.get('closed') === key;
    $('tag').textContent = isDemo() ? t().sample : ''; list();
    for (const b of ['one', 'all', 'vid']) $(b).disabled = !stats;
    if (!stats) { deck = []; $('strip').replaceChildren(); $('bars').replaceChildren(); cancelAnimationFrame(raf); cx.clearRect(0, 0, 1080, 1920); $('stat').textContent = t().none; return; }
    if ($('stat').textContent === t().none) $('stat').textContent = '';
    deck = K.deck(stats); await K.fonts(stats, opt()); if (me !== job) return; rev++;
    $('bars').replaceChildren(...deck.map(() => { const i = document.createElement('i'); i.append(document.createElement('b')); return i; }));
    const big = document.createElement('canvas'); big.width = 1080; big.height = 1920; const bc = big.getContext('2d');
    $('strip').replaceChildren(...deck.map((id, i) => { const b = document.createElement('button'), c = document.createElement('canvas'); c.width = 270; c.height = 480; K.draw(bc, id, stats, 1, opt()); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(big, 0, 0, 270, 480); b.append(c); b.ariaLabel = `${i + 1} / ${deck.length}`; b.onclick = () => { setPlay(false); show(i, !calm); }; return b; }));
    show(jump ? 0 : Math.min(cur, deck.length - 1), jump || playing);
  }

  function list() {
    $('mine').hidden = isDemo(); if (isDemo()) return;
    $('list').replaceChildren(...days.slice().sort((a, b) => b.t0 - a.t0).map(d => {
      const r = document.createElement('div'); r.className = 'day' + (d.off ? ' off' : '');
      const c = Object.assign(document.createElement('input'), { type: 'checkbox', checked: !d.off, ariaLabel: `${t().inc} ${d.date}` }); c.onchange = () => { d.off = !c.checked; tx('readwrite', s => s.put(d)); refresh(); };
      const n = Object.assign(document.createElement('input'), { type: 'text', value: d.resort, maxLength: 40, ariaLabel: `${d.date} resort`, className: 'nm', placeholder: `${d.la.toFixed(2)}, ${d.lo.toFixed(2)}` });
      n.onchange = () => { const old = d.resort, v = n.value.trim(), near = days.filter(x => x === d || (x.resort === old && E.hav(x, d) < 5000)); near.forEach(x => { x.resort = v; }); tx('readwrite', s => { near.forEach(x => s.put(x)); }); refresh(); };
      const s = (x, k = '') => Object.assign(document.createElement('span'), { textContent: x, className: k });
      const x = Object.assign(document.createElement('button'), { className: 'x', textContent: '×', ariaLabel: `${t().del} ${d.date}` }); x.onclick = () => { days = days.filter(y => y !== d); tx('readwrite', s => s.delete(d.id)); refresh(); };
      const w = document.createElement('div'); w.className = 'nm'; n.className = ''; w.append(n); const mo = +d.date.slice(5, 7);
      if (mo >= 5 && mo <= 9) { const y = E.seasonOf(d.date), z = document.createElement('select'), alt = mo >= 7 ? y - 1 : y + 1; z.ariaLabel = `${t().auto} ${d.date}`; for (const q of [y, alt].sort()) z.append(new Option(t().season('s' + q), q, false, q === E.seaOf(d))); z.onchange = () => { d.sea = +z.value === y ? null : +z.value; tx('readwrite', o => o.put(d)); refresh(); }; w.append(z); }
      r.append(c, s(d.date), w, s([d.hasEle && `${d.runs.length} ${t().runs}`, d.hasEle && K.num(d.vert) + ' m', K.x1(d.dist / 1000) + ' km', d.top.toFixed(0) + ' km/h'].filter(Boolean).join('　'), 'inf'), x); return r;
    }));
  }

  // ---- import
  const msg = (s, err) => { $('msg').textContent = s; $('msg').className = err ? 'err' : ''; };
  async function add(files) {
    files = [...files]; if (!files.length || add.on) return; add.on = true; let got = 0, dup = 0; const errs = []; let i = 0;
    const one = async (name, text) => { const S = E.sessionsFrom(E.parseGPX(text)); if (!S.length) throw new Error('none'); for (const s of S) { if (days.some(d => d.id === s.id)) { dup++; continue; } const same = days.find(d => E.hav(d, s) < 3000 && d.resort); if (same) s.resort = same.resort; days.push(s); got++; await tx('readwrite', o => o.put(s)); } };
    for (const f of files) {
      msg(t().reading(++i, files.length)); await new Promise(r => setTimeout(r));
      const fail = (n, e) => errs.push(t().bad(n, t().w[e.message] || t().w.x));
      try { if (/\.zip$/i.test(f.name)) { const L = await E.unzip(await f.arrayBuffer()); if (!L.length) throw new Error('nogpx'); for (const z of L) { try { await one(z.name, z.text); } catch (e) { fail(z.name, e); } await new Promise(r => setTimeout(r)); } } else await one(f.name, await f.text()); } catch (e) { fail(f.name, e); }
    }
    add.on = false; const out = []; if (got) out.push(t().added(got)); if (dup) out.push(t().dup(dup)); out.push(...errs.slice(0, 4)); if (errs.length > 4) out.push(`+${errs.length - 4}`); if (got && !await idb) out.push(t().nostore);
    msg(out.join(' '), !got && errs.length); if (got) { key = null; ls.set('period', ''); playing = !calm; $('play').textContent = playing ? t().pause : t().play; await refresh(true); }
  }

  // ---- Android app: files shared to it or found in the watched folder wait in an inbox served at /inbox/<id>
  const NA = window.Android || null; let pulling = false, again = false;
  async function pull() {
    if (!NA) return; nativeWords(); if (pulling || add.on) { again = true; return; } pulling = true;
    try { do { again = false; const L = JSON.parse(NA.pending()); if (!L.length) break; const F = []; for (const x of L) { try { const r = await fetch('/inbox/' + x.id); if (!r.ok) throw 0; F.push(new File([await r.blob()], x.name)); } catch { F.push(new File([], x.name)); } } await add(F); L.forEach(x => NA.done(x.id)); again = true; } while (again); } finally { pulling = false; }
  }
  function nativeWords() { if (!NA) return; $('native').hidden = false; $('nopen').textContent = t().nopen; $('nofold').textContent = NA.hasFolder() ? t().refold : t().nofold; $('all').textContent = t().nall; document.querySelector('[data-t=lead]').textContent = t().napp; }
  if (NA) { window.nativeInbox = pull; $('nopen').onclick = () => { if (!NA.yukiyama()) msg(t().noyk, true); }; $('nofold').onclick = () => NA.folder(); $('all').className = 'main'; $('one').className = ''; $('all').parentNode.prepend($('all')); }
  async function nativeSave(files) {
    for (let i = 0; i < files.length; i++) { const { name, blob } = files[i]; if (!NA.begin(name, blob.type.split(';')[0], i === 0)) return 'no';
      for (let o = 0; o < blob.size; o += 786432) { const s = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = no; r.readAsDataURL(blob.slice(o, o + 786432)); }); if (!NA.chunk(s)) return 'no'; }
      if (!NA.end()) return 'no'; }
    NA.share(); return 'ok';
  }

  // ---- export: Claude's save prompt, else share sheet or download, else a long-press overlay
  const framed = window !== window.top || !!window.claude; let dl = null; if (window.claude?.use) window.claude.use('downloads').then(d => { dl = d; }, () => { });
  async function save(name, blob) {
    if (NA) return nativeSave([{ name, blob }]);
    if (dl) { try { await dl.save({ filename: name, data: blob }); return 'ok'; } catch (e) { if (['declined', 'rate_limited'].includes(e.code)) return 'no'; } }
    if (!framed) {
      const f = new File([blob], name, { type: blob.type }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return 'ok'; } catch (e) { if (e.name === 'AbortError') return 'no'; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return 'ok';
    }
    return 'show';
  }
  function overlay(items) { const o = $('over'), p = document.createElement('p'), b = document.createElement('button'); p.textContent = t().hold; b.textContent = t().close; b.onclick = () => { o.hidden = true; o.querySelectorAll('img,video').forEach(m => URL.revokeObjectURL(m.src)); o.replaceChildren(); }; o.replaceChildren(b, p, ...items.map(k => { const m = document.createElement(k.type.startsWith('video') ? 'video' : 'img'); if (m.tagName === 'VIDEO') m.controls = m.playsInline = true; m.src = URL.createObjectURL(k); return m; })); o.hidden = false; b.focus(); }
  const base = () => 'yuki-recap-' + K.label(key).replace('/', '-').toLowerCase();
  const png = id => new Promise(r => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; K.draw(c.getContext('2d'), id, stats, 1, opt()); c.toBlob(r, 'image/png'); });
  const said = r => { $('stat').textContent = r === 'ok' ? (NA ? t().nsaved : t().saved) : r === 'no' ? t().no : ''; };
  const lock = v => { busy = v; for (const b of ['one', 'all', 'vid']) $(b).disabled = v; };
  $('one').onclick = async () => { const id = deck[cur], b = await png(id), r = await save(`${base()}-${cur + 1}-${id}.png`, b); if (r === 'show') overlay([b]); said(r); };
  $('all').onclick = async () => { $('stat').textContent = t().wait; const L = []; for (const id of deck) L.push(await png(id)); if (NA) { lock(true); try { said(await nativeSave(L.map((blob, i) => ({ name: `${base()}-${i + 1}-${deck[i]}.png`, blob })))); } finally { lock(false); frame.done = ''; show(cur, false); } return; } const z = E.zip(await Promise.all(L.map(async (b, i) => ({ name: `${base()}-${i + 1}-${deck[i]}.png`, data: new Uint8Array(await b.arrayBuffer()) })))); const r = await save(base() + '.zip', z); if (r === 'show') overlay(L); said(r); };
  let halt = null;
  $('vid').onclick = async () => {
    if (halt) return halt(); const type = ['video/mp4;codecs=avc1.4d0028', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(m => window.MediaRecorder?.isTypeSupported(m));
    if (!type || !cv.captureStream) { $('stat').textContent = t().novid; return; }
    lock(true); cancelAnimationFrame(raf); $('vid').disabled = false; $('vid').textContent = t().stop; const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const g = c.getContext('2d'); g.scale(2 / 3, 2 / 3);
    const L = deck.slice(), o = opt(), st = stats, each = 3000, chunks = []; K.draw(g, L[0], st, 0, o); let r = null, stopped = false;
    try {
      const m = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 8e6 }); m.ondataavailable = e => e.data.size && chunks.push(e.data); const end = new Promise((ok, no) => { m.onstop = ok; m.onerror = no; }); m.start(500); const s = performance.now(); halt = () => { stopped = true; };
      await new Promise(done => { const step = () => { const e = performance.now() - s, i = Math.floor(e / each); if (stopped || i >= L.length) return done(); K.draw(g, L[i], st, Math.min(1, (e - i * each) / 1500), o); $('stat').textContent = t().rec(Math.ceil((L.length * each - e) / 1000)); requestAnimationFrame(step); }; step(); });
      m.stop(); await end; if (!stopped) { const ext = type.includes('mp4') ? 'mp4' : 'webm', b = new Blob(chunks, { type: type.split(';')[0] }); r = await save(`${base()}.${ext}`, b); if (r === 'show') overlay([b]); }
      if (stopped) $('stat').textContent = ''; else said(r);
    } catch { $('stat').textContent = t().novid; }
    halt = null; lock(false); $('vid').textContent = t().vid; rev++; show(cur);
  };

  // ---- wiring
  function words() {
    document.documentElement.lang = { zh: 'zh-Hant' }[lang] || lang; document.title = t().title; document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t()[e.dataset.t]; }); $('one').textContent = t().one; $('play').textContent = playing ? t().pause : t().play; $('prev').ariaLabel = t().prev; $('next').ariaLabel = t().next; cv.ariaLabel = t().cards; for (const l of ['zh', 'ja', 'en']) $(l).setAttribute('aria-pressed', l === lang);
    $('how').replaceChildren(...t().steps.map(([h, p]) => { const d = document.createElement('div'), a = document.createElement('h3'), b = document.createElement('p'); a.textContent = h; b.textContent = p; d.append(a, b); return d; }));
    nativeWords();
  }
  for (const l of ['zh', 'ja', 'en']) $(l).onclick = () => { if (busy) return; lang = l; ls.set('lang', l); $('stat').textContent = ''; words(); refresh(); };
  $('prev').onclick = () => deck.length && !busy && show(cur - 1); $('next').onclick = () => deck.length && !busy && show(cur + 1); $('play').onclick = () => deck.length && !busy && setPlay(!playing);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('over').hidden) return $('over').querySelector('button').click(); if (/INPUT|SELECT/.test(e.target.tagName) || busy || !deck.length) return; if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
  $('files').onchange = async e => { await add(e.target.files); e.target.value = ''; };
  addEventListener('dragover', e => { e.preventDefault(); $('drop').className = 'on'; }); addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').className = ''; }); addEventListener('drop', e => { e.preventDefault(); $('drop').className = ''; add(e.dataTransfer.files); });
  let nt; $('name').value = ls.get('name') || ''; $('name').oninput = () => { ls.set('name', $('name').value); clearTimeout(nt); nt = setTimeout(() => refresh(), 350); };
  $('period').onchange = () => { key = $('period').value; ls.set('period', key); refresh(true); };
  $('seal').onchange = () => { ls.set('closed', $('seal').checked ? key : ''); refresh(); };
  $('wipe').onclick = async () => { const b = $('wipe'); if (!b.dataset.a) { b.dataset.a = 1; b.textContent = t().sure; setTimeout(() => { delete b.dataset.a; b.textContent = t().wipe; }, 4000); return; } days = []; await tx('readwrite', s => s.clear()); if (NA) { NA.forget(); nativeWords(); } key = null; msg(''); refresh(true); };
  words(); tx('readonly', s => s.getAll()).then(d => { days = d || []; refresh(true); pull(); });
}
