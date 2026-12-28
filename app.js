{
  const $ = i => document.getElementById(i), aria = (e, s) => { e.setAttribute('aria-label', s); return e; };
  const mk = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // lets taps, typing and a paint through; the timer covers hidden tabs, where frames stop
  const tick = () => new Promise(r => { const k = setTimeout(r, 80); requestAnimationFrame(() => { clearTimeout(k); setTimeout(r); }); });
  let E, K; // engine.js and cards.js load after this file, so the words show first

  const UI = {
    zh: {
      title: 'Yuki Recap 雪季回顧', h1: '把你的滑雪紀錄\u200b變成雪季回顧', yours: k => k === 'all' ? '你的滑雪生涯' : `你的 ${K.label(k)} ${k[0] === 'y' ? '年' : '雪季'}`,
      do: ['在 yukiyama 打開滑走履歷，匯出 GPX', '按下面的按鈕，選那個檔案', '卡片做好了，存下來發限動'], doapp: ['在 yukiyama 打開一天的滑走履歷', '匯出 GPX', '跳出 App 清單時，點 Yuki Recap'],
      pick: '選擇 GPX 檔', more: '加入更多天', hint: '可以一次選很多個，也收裝著 GPX 的 .zip。', drag: '直接拖進來也可以。', priv: '檔案只在你的瀏覽器裡計算，不會上傳。', privapp: '檔案只在這支手機裡計算，不會上傳。', apkhero: 'Android 手機用 App 更省事',
      rski: '雙板', rboard: '單板', ride: '卡片上的裝備', kplain: '一般', kpixel: '像素風', look: '卡片風格', cards: '你的回顧卡片', demo: '會做出這些卡片', cardsp: '點圖看那一張。不想放的，拿掉右上角的勾。', name: '卡片上的名字', period: '回顧期間', one: '儲存這張', all: '全部存成 ZIP', every: '儲存全部圖片', vid: '存成影片',
      days: '滑雪日', daysp: '雪場認錯了可以直接改名，同一座雪場會一起改。取消勾選就不列入回顧。雪季從 7 月 1 日算起，5 到 9 月的滑雪日可以自己選要算哪一季。', rest: n => `顯示全部 ${n} 天`, wipe: '清除這台裝置上的所有紀錄',
      backup: '備份', restore: '還原', hasbk: '換了手機，手上有備份檔？', bkp: '紀錄只存在這個瀏覽器裡。iPhone 的 Safari 大約一週沒打開這頁，就可能把紀錄清掉，記得偶爾按「備份」。要拿回來，按「還原」選那個檔案。', bkapp: '紀錄只存在這支手機的 App 裡，移除 App 就會消失。換手機前按「備份」，在新手機按「還原」選那個檔案。', bksaved: '備份存好了。', bkapped: '備份存好了，在「下載」的 YukiRecap 資料夾。', nosave: '這個頁面不能存檔案。',
      how: '怎麼拿到 GPX', howapp: '怎麼加入滑雪日', foot: '獨立製作，與 yukiyama、YAMAP 無關。雪場位置 © OpenStreetMap contributors（ODbL），經 Overture Maps。卡片人物改作自 Fort Carson、Brian Robinson、Ari Bakker、Cristian Bortes 的照片（CC BY 2.0）。地形：Terrain Tiles on AWS。速度與落差由 GPS 推算，會有誤差。',
      steps: [['yukiyama', 'App 更新到 Ver.11.1 以上，從「マイページ」→「滑走・投稿履歴」→「滑走履歴」打開某一天，找到匯出 GPX 的按鈕。Android 會問要用哪個 App 開啟：裝了 Yuki Recap 就直接點它，沒裝就選「檔案」之類可以存檔的 App，存好再回來這裡選。'], ['其他滑雪 App', '只要能匯出帶有時間的 GPX 就可以用。有高度資料才能算出趟數與落差。'], ['手機上選不到檔案？', 'iPhone 先把 GPX 存到「檔案」App，Android 存到「下載」，再回來按「選擇 GPX 檔」。']],
      stepsapp: [['yukiyama', 'App 更新到 Ver.11.1 以上，打開某一天的滑走履歷，匯出 GPX，在跳出的 App 清單點「Yuki Recap」。一次一天，加完再回去匯出下一天。'], ['自動匯入資料夾', '習慣把 GPX 存在同一個資料夾的話，設定一次，之後打開 Yuki Recap 就會自動加入新檔案。'], ['其他滑雪 App', '只要能匯出帶有時間的 GPX 就可以用。有高度資料才能算出趟數與落差。']],
      got: n => n > 1 ? `加入了 ${n} 個滑雪日` : '加好了', had: n => n > 1 ? '這幾天都已經有了' : '這天已經有了', noname: '認不出雪場，可以在下面的「滑雪日」填名字', etc: n => `等 ${n} 座`, back: '回到 yukiyama 加下一天', see: '看我的回顧', auto: '加完自動回 yukiyama', toast: s => `加好了：${s}`, runs: '趟', vert: 'm 落差', dist: 'km 滑行', gone: s => `刪掉了 ${s}`, undo: '復原',
      names: { cover: '封面', calendar: '日曆', months: '每月進度', top5: '年度前五天', rack: '雪板架', map: '日本地圖', places: '雪場', tracks: '滑過的路線', distance: '距離', vertical: '落差', speed: '最高速度', bestday: '最佳一天', clock: '時段', compare: '和前一季比', persona: '滑雪類型', pass: '雪票' }, use: s => `放進回顧：${s}`, clip: '看影片學怎麼用',
      sample: '示範資料，加入你的 GPX 就會換掉', play: '播放', pause: '暫停', prev: '上一張', next: '下一張', season: k => K.label(k) + ' 雪季', year: k => K.label(k) + ' 年度回顧', life: '生涯回顧', open: '進行中', nday: n => n + ' 天', sealY: '我今年不會再滑了', seal: '我這季已經封板了', sea: '雪季', del: '刪除這一天', inc: '列入回顧', ski: '雪場名稱',
      reading: (i, n) => `讀取中 ${i} / ${n}`, dup: n => `${n} 天已經有了，略過。`, bad: (f, w) => `${f}：${w}`, w: { notgpx: '不是 GPX 檔，請選 .gpx 或 .zip', notime: '裡面沒有時間，不知道是哪天滑的，請改選有時間的 GPX', empty: '軌跡點太少，沒辦法計算，請換一個檔案', badzip: 'ZIP 打不開，請先解壓縮，再選裡面的 GPX', nogpx: 'ZIP 裡沒有 GPX', none: '找不到滑行紀錄（太短，或不是滑雪）', badbackup: '不是 Yuki Recap 的備份檔', x: '讀不到這個檔案，請先存到這台裝置再選一次' },
      wait: '製作中', saved: '已儲存。', no: '沒有儲存成功，請再試一次。', hold: '長按圖片或影片就能儲存', ready: '做好了。再按一下，就能存到相簿或分享。', go: n => n > 1 ? `儲存或分享 ${n} 張` : '儲存或分享', close: '關閉', rec: s => `錄影中，還有 ${s} 秒，請停在這個頁面`, novid: '這個瀏覽器不能錄影片，請改存圖片。', stop: '取消錄影', none: '沒有任何一天列入回顧，請在下面勾選。', sure: '再按一次確認清除', nostore: '這個瀏覽器不能保存紀錄，關掉頁面後要重新加入檔案。',
      nall: '一鍵全部存相簿並分享', nopen: '打開 yukiyama', nofold: '設定自動匯入資料夾', refold: '更換自動匯入資料夾', noyk: '這支手機沒有安裝 yukiyama。', nsaved: '已存到「YukiRecap」相簿。'
    },
    ja: {
      title: 'Yuki Recap シーズンふりかえり', h1: 'あなたの滑走ログを、\u200bシーズンのふりかえりに', yours: k => k === 'all' ? 'これまでの\u200bふりかえり' : `${K.label(k)}${k[0] === 'y' ? '年の' : 'シーズンの'}\u200bふりかえり`,
      do: ['yukiyamaで滑走履歴を開き、GPXを書き出す', '下のボタンでそのファイルを選ぶ', 'できたカードを保存してシェア'], doapp: ['yukiyamaで滑走履歴を1日分開く', 'GPXを書き出す', 'アプリの一覧で「Yuki Recap」を選ぶ'],
      pick: 'GPXファイルを選ぶ', more: '滑走日を追加', hint: 'まとめて選べます。GPX入りの .zip もOK。', drag: 'ドラッグ＆ドロップでも追加できます。', priv: 'ファイルはブラウザの中だけで計算し、送信しません。', privapp: 'ファイルはこの端末の中だけで計算し、送信しません。', apkhero: 'Androidならアプリが便利',
      rski: 'スキー', rboard: 'スノーボード', ride: 'カードのギア', kplain: '通常', kpixel: 'ドット絵', look: 'カードの画風', cards: 'ふりかえりカード', demo: 'こんなカードができます', cardsp: 'カードを押すと、その1枚を表示。使わないカードは右上のチェックを外してください。', name: 'カードに入れる名前', period: '期間', one: 'この1枚を保存', all: 'まとめてZIPで保存', every: '画像をすべて保存', vid: '動画で保存',
      days: '滑走日', daysp: 'スキー場名が違うときは書き換えてください。同じ場所はまとめて変わります。チェックを外すと集計から除きます。シーズンは7月1日区切りで、5〜9月の滑走日はどちらのシーズンに入れるか選べます。', rest: n => `${n}日分をすべて表示`, wipe: 'この端末の記録をすべて消去',
      backup: 'バックアップ', restore: '復元', hasbk: '機種変更などで、バックアップをお持ちの方', bkp: '記録はこのブラウザの中だけにあります。iPhoneのSafariは1週間ほど開かないとサイトのデータを消すことがあるので、ときどき「バックアップ」を押してください。戻すときは「復元」でそのファイルを選びます。', bkapp: '記録はこの端末のアプリの中だけにあり、アプリを削除すると消えます。機種変更の前に「バックアップ」を押し、新しい端末で「復元」からそのファイルを選んでください。', bksaved: 'バックアップを保存しました。', bkapped: '「ダウンロード」のYukiRecapフォルダに保存しました。', nosave: 'このページではファイルを保存できません。',
      how: 'GPXの用意のしかた', howapp: '滑走日の追加のしかた', foot: '個人制作であり、yukiyama・YAMAPとは関係ありません。スキー場の位置 © OpenStreetMap contributors（ODbL）、Overture Maps経由。カードの人物は Fort Carson、Brian Robinson、Ari Bakker、Cristian Bortes の写真（CC BY 2.0）を加工。地形：Terrain Tiles on AWS。速度と標高差はGPSからの推定値です。',
      steps: [['yukiyama', 'アプリをVer.11.1以降に更新し、「マイページ」→「滑走・投稿履歴」→「滑走履歴」から1日を開いて、GPXを書き出します。Androidではどのアプリで開くか聞かれるので、Yuki Recapがあればそれを、なければファイル管理アプリで保存してから、ここで選んでください。'], ['ほかのスキーアプリ', '時刻つきのGPXなら使えます。本数と標高差の計算には標高データが必要です。'], ['スマホでファイルが選べないとき', 'iPhoneは「ファイル」、Androidは「ダウンロード」に保存してから「GPXファイルを選ぶ」を押してください。']],
      stepsapp: [['yukiyama', 'アプリをVer.11.1以降に更新し、滑走履歴を開いてGPXを書き出し、アプリの一覧で「Yuki Recap」を選びます。1日ずつ、戻って次の日を書き出してください。'], ['自動取り込みフォルダ', 'GPXをいつも同じフォルダに保存するなら、一度設定しておくと、Yuki Recapを開いたときに新しいファイルが自動で追加されます。'], ['ほかのスキーアプリ', '時刻つきのGPXなら使えます。本数と標高差の計算には標高データが必要です。']],
      got: n => n > 1 ? `${n}日分を追加しました` : '追加しました', had: n => n > 1 ? 'どれも追加済みです' : 'この日は追加済みです', noname: 'スキー場がわかりません。下の「滑走日」で名前を入力できます', etc: n => `ほか 全${n}か所`, back: 'yukiyamaに戻る', see: 'ふりかえりを見る', auto: '追加したら自動でyukiyamaに戻る', toast: s => `追加しました：${s}`, runs: '本', vert: 'm 標高差', dist: 'km 滑走', gone: s => `${s} を削除しました`, undo: '元に戻す',
      names: { cover: '表紙', calendar: 'カレンダー', months: '月ごと', top5: '年間ベスト5', rack: '板ラック', map: '日本地図', places: 'スキー場', tracks: '滑ったルート', distance: '滑走距離', vertical: '標高差', speed: '最高速度', bestday: 'ベストデー', clock: '時間帯', compare: '前シーズンとの比較', persona: '滑走タイプ', pass: 'リフト券' }, use: s => `ふりかえりに入れる：${s}`, clip: '動画で見る使い方',
      sample: 'サンプルです。GPXを追加すると置き換わります', play: '再生', pause: '一時停止', prev: '前へ', next: '次へ', season: k => K.label(k) + ' シーズン', year: k => K.label(k) + ' 年間ふりかえり', life: '通算ふりかえり', open: '進行中', nday: n => n + ' 日', sealY: '今年はもう滑らない', seal: '今季はもうシーズンアウトした', sea: 'シーズン', del: 'この日を削除', inc: '集計に含める', ski: 'スキー場名',
      reading: (i, n) => `読み込み中 ${i} / ${n}`, dup: n => `${n}日分は追加済みのためスキップ。`, bad: (f, w) => `${f}：${w}`, w: { notgpx: 'GPXファイルではありません。.gpx か .zip を選んでください', notime: '時刻がないので、いつの滑走かわかりません。時刻つきのGPXを選んでください', empty: '記録の点が少なすぎます。別のファイルを選んでください', badzip: 'ZIPを開けません。展開して、中のGPXを選んでください', nogpx: 'ZIPにGPXがありません', none: '滑走の記録が見つかりません（短すぎるか、滑走以外の記録です）', badbackup: 'Yuki Recapのバックアップではありません', x: '読み込めませんでした。この端末に保存してから、もう一度選んでください' },
      wait: '作成中', saved: '保存しました。', no: '保存できませんでした。もう一度お試しください。', hold: '長押しで保存できます', ready: 'できました。もう一度押すと、保存や共有ができます。', go: n => n > 1 ? `${n}枚を保存・共有` : '保存・共有', close: '閉じる', rec: s => `録画中、残り${s}秒。このページを開いたままにしてください`, novid: 'このブラウザでは動画を作れません。画像で保存してください。', stop: '録画をやめる', none: '集計する日がありません。下のリストでチェックを入れてください。', sure: 'もう一度押すと消去します', nostore: 'このブラウザでは記録を保存できません。閉じると再追加が必要です。',
      nall: 'すべて保存して共有', nopen: 'yukiyamaを開く', nofold: '自動取り込みフォルダを設定', refold: '自動取り込みフォルダを変更', noyk: 'この端末にyukiyamaが見つかりません。', nsaved: 'アルバム「YukiRecap」に保存しました。'
    },
    en: {
      title: 'Yuki Recap', h1: 'Turn your ski logs into a season recap', yours: k => k === 'all' ? 'All your ski days' : k[0] === 'y' ? `Your ${K.label(k)} on snow` : `Your ${K.label(k)} season`,
      do: ['Open a day in yukiyama and export it as GPX', 'Choose that file with the button below', 'Save your cards and share them'], doapp: ['Open a day in your yukiyama history', 'Export it as GPX', 'Tap Yuki Recap in the list of apps'],
      pick: 'Choose GPX files', more: 'Add more days', hint: 'Pick as many as you like. A .zip of GPX files works too.', drag: ' You can also drag them in.', priv: 'Everything is worked out in your browser. Nothing is uploaded.', privapp: 'Everything is worked out on this phone. Nothing is uploaded.', apkhero: 'On Android, the app is easier',
      rski: 'Ski', rboard: 'Snowboard', ride: 'Gear on the cards', kplain: 'Standard', kpixel: 'Pixel art', look: 'Style of the cards', cards: 'Your recap cards', demo: 'The cards you will get', cardsp: 'Tap a card to see it. Untick its corner to leave it out.', name: 'Name on the cards', period: 'Period', one: 'Save this card', all: 'Save all as ZIP', every: 'Save all images', vid: 'Save as video',
      days: 'Ski days', daysp: 'Wrong ski area? Type over the name; other days at the same place change too. Untick a day to leave it out. Seasons start on 1 July, and days from May to September can be moved to either season.', rest: n => `Show all ${n} days`, wipe: 'Delete all records on this device',
      backup: 'Back up', restore: 'Restore', hasbk: 'Have a backup from another phone?', bkp: 'Your days are kept only in this browser. Safari on iPhone may clear them after about a week without a visit, so press Back up now and then. Restore brings them back from that file.', bkapp: 'Your days are kept only in this app and go when you uninstall it. Press Back up before changing phones, then Restore with that file on the new one.', bksaved: 'Backup saved.', bkapped: 'Backup saved in Download, YukiRecap folder.', nosave: 'This page cannot save files.',
      how: 'How to get your GPX', howapp: 'How to add ski days', foot: 'An independent project, not affiliated with yukiyama or YAMAP. Ski area locations © OpenStreetMap contributors (ODbL), via Overture Maps. Riders reworked from photos by Fort Carson, Brian Robinson, Ari Bakker and Cristian Bortes (CC BY 2.0). Terrain: Terrain Tiles on AWS. Speed and vertical are estimated from GPS.',
      steps: [['yukiyama', 'Update to Ver. 11.1 or later. Open マイページ (My page) > 滑走・投稿履歴 > 滑走履歴, choose a day and export it as GPX. Android asks which app to open it with: tap Yuki Recap if you installed it, otherwise save it with a file manager and choose it here.'], ['Other ski apps', 'Any GPX with timestamps works. Runs and vertical also need elevation.'], ['Phone will not let you pick the file?', 'On iPhone, save the GPX to Files first. On Android, save it to Downloads. Then come back and press Choose GPX files.']],
      stepsapp: [['yukiyama', 'Update to Ver. 11.1 or later, open a day in your ski history, export it as GPX and tap Yuki Recap in the list of apps. It is one day at a time, so go back and export the next.'], ['Auto-import folder', 'If you keep your GPX files in one folder, set it once. New files are added whenever you open Yuki Recap.'], ['Other ski apps', 'Any GPX with timestamps works. Runs and vertical also need elevation.']],
      got: n => `Added ${n} ski day${n > 1 ? 's' : ''}`, had: n => n > 1 ? 'You already have these days' : 'You already have this day', noname: 'Ski area not recognised. You can name it under Ski days', etc: n => `and more, ${n} in all`, back: 'Back to yukiyama', see: 'See my recap', auto: 'Auto-return to yukiyama after adding', toast: s => `Added: ${s}`, runs: 'runs', vert: 'm vertical', dist: 'km skied', gone: s => `Deleted ${s}`, undo: 'Undo',
      names: { cover: 'cover', calendar: 'calendar', months: 'month by month', top5: 'top five days', rack: 'rack', map: 'map of Japan', places: 'ski areas', tracks: 'your tracks', distance: 'distance', vertical: 'vertical', speed: 'top speed', bestday: 'best day', clock: 'time of day', compare: 'against last season', persona: 'skier type', pass: 'lift pass' }, use: s => `Include card: ${s}`, clip: 'Watch how it works',
      sample: 'Sample data. Add your GPX to replace it', play: 'Play', pause: 'Pause', prev: 'Previous', next: 'Next', season: k => K.label(k) + ' season', year: k => K.label(k) + ' year in review', life: 'All time', open: 'in progress', nday: n => n + (n === 1 ? ' day' : ' days'), sealY: 'I am done skiing this year', seal: 'My season is over', sea: 'Season', del: 'Delete', inc: 'Include', ski: 'ski area',
      reading: (i, n) => `Reading ${i} of ${n}`, dup: n => `Skipped ${n} you had already added.`, bad: (f, w) => `${f}: ${w}`, w: { notgpx: 'not a GPX file. Choose a .gpx or .zip', notime: 'no times inside, so the date is unknown. Choose a GPX with times', empty: 'too few track points. Try another file', badzip: 'cannot open this ZIP. Unpack it and choose the GPX files inside', nogpx: 'no GPX inside this ZIP', none: 'no skiing found. It is too short, or not a ski day', badbackup: 'not a Yuki Recap backup', x: 'could not read this file. Save it on this device and choose it again' },
      wait: 'Making your cards…', saved: 'Saved.', no: 'Not saved. Try again.', hold: 'Press and hold to save', ready: 'Ready. Tap once more to save or share.', go: n => n > 1 ? `Save or share ${n} images` : 'Save or share', close: 'Close', rec: s => `Recording, ${s} s left. Keep this page open`, novid: 'This browser cannot make videos. Save images instead.', stop: 'Cancel recording', none: 'No days are ticked. Tick at least one in the list below.', sure: 'Press again to delete', nostore: 'This browser cannot keep records. Add the files again next time.',
      nall: 'Save all and share', nopen: 'Open yukiyama', nofold: 'Set an auto-import folder', refold: 'Change auto-import folder', noyk: 'yukiyama is not installed on this phone.', nsaved: 'Saved to the YukiRecap album.'
    }
  };
  const TAG = { zh: 'zh-Hant-TW', ja: 'ja-JP', en: 'en-GB' };

  // ---- where the page runs: inside the Android app, in somebody's frame (Claude), or on a site of its own
  const NA = window.Android || null, framed = window !== window.top || !!window.claude, inApp = !!NA || location.hostname === 'appassets.androidplatform.net';
  const site = location.protocol === 'https:' && !framed && !inApp && !/(^|\.)claude(usercontent)?\.(ai|com)$/.test(location.hostname);

  // ---- storage: settings in localStorage, days in IndexedDB; both optional
  const ls = { get: k => { try { return localStorage.getItem('yr-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('yr-' + k, v); } catch { } } };
  const idb = new Promise((ok, no) => { try { const r = indexedDB.open('yuki-recap', 1); r.onupgradeneeded = () => r.result.createObjectStore('days', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = no; } catch (e) { no(e); } }).catch(() => null);
  const tx = async (mode, f) => { const d = await idb; if (!d) return null; return new Promise((ok, no) => { const t = d.transaction('days', mode), q = f(t.objectStore('days')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = no; }).catch(() => null); };
  const put = (...L) => tx('readwrite', s => { let q; for (const d of L) q = s.put(d); return q; });

  let lang = ls.get('lang') || (/^ja/.test(navigator.language) ? 'ja' : /^zh/.test(navigator.language) ? 'zh' : 'en'), days = [], up, demo = null, key = null, stats = null, deck = [], seq = [], cur = 0, busy = false;
  const loaded = new Promise(r => { up = r; }), t = () => UI[lang], fresh = () => !days.length, name = id => t().names[id] || id;
  let ride = ls.get('ride') === 'board' ? 'board' : 'ski'; let look = ls.get('look') === 'pixel' ? 'pixel' : 'plain'; const opt = () => ({ lang, ride, look, name: $('name').value.trim(), sample: fresh() });
  const cv = $('cv'), cx = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = new Promise(r => { const l = mk('link', { rel: 'stylesheet', crossOrigin: 'anonymous', onload: r, onerror: r, href: 'https://fonts.googleapis.com/css2?family=Anton&family=Noto+Sans+JP:wght@500;900&family=Noto+Sans+TC:wght@500;900&display=swap' }); document.head.append(l); setTimeout(r, 6000); });

  // ---- player; cards the person unticked stay in the strip but are skipped everywhere else
  const into = () => K.lasts(deck[cur], stats), HOLD = 3200, skip = new Set((ls.get('skip') || '').split(',').filter(Boolean)), on = id => !skip.has(id); let playing = !calm, t0 = 0, raf = 0, still = false, seen = true, rev = 0, drawn = '';
  // Phones that save power ask for less motion: then nothing moves by itself, but whatever the user taps still plays.
  let acted = !calm; for (const e of ['pointerdown', 'keydown', 'click']) addEventListener(e, () => { acted = true; }, { capture: true, passive: true });
  const stamp = () => rev + ':' + cur, step = d => { let i = cur; do i = (i + d + deck.length) % deck.length; while (!on(deck[i])); return i; };
  const fill = now => [...$('bars').children].forEach((b, j) => { b.firstChild.style.width = (seq[j] < cur ? 100 : seq[j] > cur ? 0 : now) + '%'; });
  function show(i, go = true) { if (!deck.length) return; cur = i; t0 = performance.now(); still = !go; [...$('strip').children].forEach((e, j) => e.firstChild.setAttribute('aria-current', j === cur)); cancelAnimationFrame(raf); frame(t0); }
  function frame(now) {
    if (!stats || busy) return; const e = Math.max(0, now - t0), p = !acted || still || !seen ? 1 : Math.min(1, e / into()), whole = into() + HOLD;
    if (p < 1 || drawn !== stamp()) { K.draw(cx, deck[cur], stats, p, opt()); drawn = p === 1 ? stamp() : ''; }
    fill(playing ? Math.min(100, e / whole * 100) : 100); if (!seen) return; if (playing && e >= whole) return show(step(1));
    if (playing || p < 1) raf = requestAnimationFrame(frame);
  }
  function setPlay(v) { playing = v; $('play').textContent = v ? t().pause : t().play; if (v) show(cur); else { cancelAnimationFrame(raf); still = true; frame(performance.now()); } }
  function marks() {
    if (deck.length && !deck.some(on)) skip.delete(deck[0]); seq = deck.map((_, i) => i).filter(i => on(deck[i])); $('bars').replaceChildren(...seq.map(() => mk('i', {}, mk('b')))); fill(playing ? 0 : 100);
    [...$('strip').children].forEach((e, i) => { const c = e.querySelector('input'), v = on(deck[i]); e.className = v ? 'th' : 'th no'; c.checked = v; c.disabled = v && seq.length === 1; });
  }
  async function thumbs(me) {
    const L = []; for (const id of deck) { const c = mk('canvas', { width: 270, height: 480 }), g = c.getContext('2d'); g.scale(.25, .25); K.draw(g, id, stats, 1, opt()); L.push(c); await tick(); if (me !== job) return; }
    $('strip').replaceChildren(...L.map((c, i) => {
      const id = deck[i], b = aria(mk('button', { onclick: () => { setPlay(false); show(i); } }, c), `${i + 1} / ${L.length} ${name(id)}`); b.setAttribute('aria-current', i === cur);
      const x = aria(mk('input', { type: 'checkbox', onchange: () => { if (busy) return marks(); x.checked ? skip.delete(id) : skip.add(id); ls.set('skip', [...skip].join()); marks(); show(on(deck[cur]) ? cur : step(1), false); if (playing) show(cur); } }), t().use(name(id)));
      return mk('div', { className: 'th' }, b, mk('label', {}, x, mk('i')));
    })); marks(); document.body.dataset.ready = me;
  }

  // ---- render everything that depends on the data
  const shuts = () => (ls.get('closed') || '').split(',').filter(Boolean), sealed = k => shuts().includes(k); // seasons and years finished by hand
  let job = 0, leap = false, inked = Promise.resolve();
  async function refresh(jump) {
    const me = ++job; leap = leap || !!jump; await tick(); if (me !== job) return;
    const own = !fresh(), src = own ? days.filter(d => !d.off) : demo || (demo = E.sample()), ps = E.periods(src), saved = ls.get('period'), today = E.ymd(new Date());
    // in December and January everybody looks back at the year: its recap comes first
    const yr = 'y' + (today.slice(5, 7) === '12' ? today.slice(0, 4) : today.slice(5, 7) === '01' ? today.slice(0, 4) - 1 : ''), at = ps.indexOf(yr); if (at > 0) { ps.splice(at, 1); ps.unshift(yr); }
    if (!ps.includes(key)) key = !own ? 's2025' : ps.includes(saved) ? saved : ps[0] || null;
    // one button for each period with its number of ski days, so that a season with few days is not mistaken for everything
    const held = document.activeElement && $('period').contains(document.activeElement); $('period').hidden = !own || !ps.length; aria($('period'), t().period);
    $('period').replaceChildren(...ps.map(k => {
      const n = new Set(src.filter(d => k === 'all' || (k[0] === 'y' ? d.date.slice(0, 4) : '' + E.seaOf(d)) === k.slice(1)).map(d => d.date)).size, live = E.ongoing(k, today) && !sealed(k);
      const b = mk('button', { onclick: () => { if (busy || k === key) return; key = k; ls.set('period', k); refresh(true); } }, k === 'all' ? t().life : k[0] === 'y' ? t().year(k) : t().season(k), mk('small', { textContent: t().nday(n) + (live ? ' · ' + t().open : '') })); b.dataset.k = k; b.setAttribute('aria-pressed', k === key); return b;
    })); { const b = $('period').querySelector('[aria-pressed=true]'); if (b) { $('period').scrollLeft = b.offsetLeft - ($('period').clientWidth - b.offsetWidth) / 2; if (held) b.focus({ preventScroll: true }); } }
    stats = key ? E.aggregate(src, key, { closed: sealed(key) }) : null;
    $('sealbox').hidden = !key || !E.ongoing(key, today); $('seal').checked = !!key && sealed(key); $('sealbox').lastElementChild.textContent = key && key[0] === 'y' ? t().sealY : t().seal;
    face(); list(); lock(busy);
    if (!stats) { deck = []; $('strip').replaceChildren(); marks(); cancelAnimationFrame(raf); cx.clearRect(0, 0, 1080, 1920); stat(t().none); return; }
    if ($('stat').textContent === t().none) stat('');
    deck = K.deck(stats); if (cur >= deck.length) cur = 0; marks(); const st = stats, o = opt(); let late = true; inked = css.then(() => K.fonts(st, o)).then(() => { late = false; }, () => { });
    await Promise.race([inked, wait(1500)]); if (me !== job) return;
    const paint = () => { rev++; show(leap || !on(deck[cur]) ? seq[0] : cur, leap || playing); leap = false; return thumbs(me); };
    if (late) inked.then(() => { if (me === job) paint(); }); await paint();
  }
  // words and layout that depend on whose days these are
  function face() {
    const own = E ? !fresh() : !!ls.get('own'), c = document.body.classList; c.toggle('own', own); c.toggle('fresh', !own); c.toggle('app', !!NA); if (E) ls.set('own', own ? 1 : '');
    $('h1').textContent = !own ? t().h1 : key && E ? t().yours(key) : t().cards; $('pick').textContent = own && !NA ? t().more : t().pick; $('ch').textContent = own ? t().cards : t().demo; $('cp').hidden = !own; $('ctrl').hidden = !own; $('mine').hidden = !own; $('tag').textContent = own ? '' : t().sample; $('has').hidden = own || $('rest').hidden; own ? $('save').after($('rest')) : $('has').append($('rest'));
    if (NA) { $('nopen').hidden = $('nofold').hidden = false; own ? $('row').prepend($('nopen')) : $('do').before($('nopen')); $('nofold').textContent = NA.hasFolder() ? t().refold : t().nofold; }
    panel();
  }

  // ---- the person's days
  let wide = false; const day = d => { const [, m, n] = d.date.split('-'); return `${+m}/${+n}`; };
  const facts = L => { const n = f => L.reduce((a, d) => a + f(d), 0), h = L.some(d => d.hasEle); return [h && [K.num(n(d => d.runs.length)), t().runs], h && [K.num(n(d => d.vert)), t().vert], [K.x1(n(d => d.dist) / 1000), t().dist], !h && [Math.max(...L.map(d => d.top)).toFixed(0), 'km/h']].filter(Boolean); };
  function list() {
    const at = document.activeElement && document.activeElement.dataset.k, L = days.slice().sort((a, b) => b.t0 - a.t0), n = wide || L.length < 11 ? L.length : 8;
    $('more').hidden = n === L.length; $('more').textContent = t().rest(L.length);
    $('list').replaceChildren(...L.slice(0, n).map(d => {
      const c = aria(mk('input', { type: 'checkbox', checked: !d.off, onchange: () => { d.off = !c.checked; put(d); refresh(); } }), `${t().inc} ${d.date}`), mo = +d.date.slice(5, 7); c.dataset.k = 'c' + d.id;
      const i = aria(mk('input', { type: 'text', value: d.resort, maxLength: 40, placeholder: `${d.la.toFixed(2)}, ${d.lo.toFixed(2)}`, onchange: () => { const v = i.value.trim(), old = d.resort; if (!v || v === old) { i.value = old; return; } const near = days.filter(x => x === d || (x.resort === old && E.hav(x, d) < 5000)); near.forEach(x => { if (!x.named) x.was = x.resort; x.resort = v; x.named = true; }); put(...near); refresh(); } }), `${t().ski} ${d.date}`); i.dataset.k = 'n' + d.id;
      const w = mk('div', { className: 'nm' }, i); if (mo >= 5 && mo <= 9) { const y = E.seasonOf(d.date), z = aria(mk('select', { onchange: () => { d.sea = +z.value === y ? null : +z.value; put(d); refresh(); } }, ...[y, mo >= 7 ? y - 1 : y + 1].sort().map(q => new Option(t().season('s' + q), q, false, q === E.seaOf(d)))), `${t().sea} ${d.date}`); z.dataset.k = 's' + d.id; w.append(z); }
      const x = aria(mk('button', { className: 'x', textContent: '×', onclick: () => { days = days.filter(y => y !== d); tx('readwrite', s => s.delete(d.id)); refresh(); snack(t().gone(`${day(d)} ${d.resort}`), () => { days.push(d); put(d); refresh(); }); } }), `${t().del} ${d.date}`);
      return mk('div', { className: d.off ? 'day off' : 'day' }, mk('label', {}, c), mk('span', { textContent: d.date }), w, mk('span', { className: 'inf', textContent: [d.hasEle && `${d.runs.length} ${t().runs}`, d.hasEle && K.num(d.vert) + ' m', K.x1(d.dist / 1000) + ' km', d.top.toFixed(0) + ' km/h'].filter(Boolean).join('　') }), x);
    }));
    if (at) { const e = [...document.querySelectorAll('#list [data-k]')].find(e => e.dataset.k === at); if (e) e.focus({ preventScroll: true }); }
  }
  let snk; function snack(s, undo) { clearTimeout(snk); const g = $('gone'), b = g.lastElementChild; g.hidden = false; g.firstElementChild.textContent = s; b.hidden = !undo; b.onclick = () => { g.hidden = true; undo(); }; snk = setTimeout(() => { g.hidden = true; }, 9000); }

  // ---- import: GPX, ZIP or our own backup; whatever arrives meanwhile waits its turn
  const msg = (s, err) => { $('msg').textContent = s; $('msg').className = err ? 'err' : ''; };
  let line = Promise.resolve(), last = null; const add = files => { files = [...files]; return line = line.then(() => take(files)).catch(() => null); };
  async function take(files) {
    if (!files.length) return null; await loaded; const got = [], old = [], errs = []; let i = 0, n = files.length, kept = true;
    const keep = async s => {
      const had = days.find(d => d.id === s.id), k = !s.named && days.find(d => d.resort && E.hav(d, s) < 3000 && (!s.resort || (d.named && (d.was == null || d.was === s.resort)))); // a name typed earlier for the same place
      if (k) { s.was = s.resort; s.resort = k.resort; s.named = k.named; }
      if (had) { old.push(had); if ((had.ver || 0) < (s.ver || 0)) { const { off, sea, named, was, resort } = had; Object.assign(had, s, { off, sea, named, was, resort }); await put(had); } return; }
      days.push(s); got.push(s); if (await put(s) == null) kept = false;
    };
    const one = async text => { if (E.importBackup && /^\s*[{[]/.test(text)) { for (const s of E.importBackup(text)) await keep(s); return; } const S = E.sessionsFrom(E.parseGPX(text)); if (!S.length) throw new Error('none'); for (const s of S) await keep(s); };
    const read = async (nm, get) => { msg(t().reading(++i, n)); await tick(); try { await one(await get()); } catch (e) { errs.push(t().bad(nm, t().w[e.message] || t().w.x)); } };
    for (const f of files) {
      if (!f.arrayBuffer || !/\.zip$/i.test(f.name)) { await read(f.name, () => f.text()); continue; }
      let L = []; msg(t().reading(i + 1, n)); await tick(); try { L = await E.unzip(await f.arrayBuffer()); if (!L.length) throw new Error('nogpx'); } catch (e) { i++; errs.push(t().bad(f.name, t().w[e.message] || t().w.x)); continue; }
      n += L.length - 1; for (const z of L) await read(z.name, () => z.text);
    }
    const out = []; if (got.length && old.length) out.push(t().dup(old.length)); out.push(...errs.slice(0, 4)); if (errs.length > 4) out.push(`+${errs.length - 4}`); if (got.length && !kept) out.push(t().nostore); msg(out.join(' '), errs.length && !got.length);
    last = got.length ? { got: last && last.sent ? last.got.concat(got) : got, old } : old.length ? { got, old } : null; // days sent one by one add up while the person is away
    if (got.length) { // show the season the new days are in, unless the one on screen already holds them
      const has = d => key === 'all' || (key && (key[0] === 's' ? E.seaOf(d) === +key.slice(1) : d.date.slice(0, 4) === key.slice(1)));
      if (got.length === days.length || !got.every(has)) { key = 's' + E.seaOf(got.reduce((a, d) => d.t0 > a.t0 ? d : a)); ls.set('period', key); }
      if (!ls.get('kept')) { ls.set('kept', 1); try { navigator.storage.persist().catch(() => { }); } catch { } }
    }
    face(); if (last) $('res').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); if (got.length || old.length) refresh(!!got.length); return { got, old, errs };
  }
  // what just came in, and the two things to do next
  const sum = L => { const A = [...new Set(L.map(d => d.resort).filter(Boolean))]; return { where: A.slice(0, 3).join(lang === 'en' ? ', ' : '、') + (A.length > 3 ? ' ' + t().etc(A.length) : ''), when: L.length > 1 ? (D => D[0].date === D[D.length - 1].date ? day(D[0]) : `${day(D[0])} – ${day(D[D.length - 1])}`)(L.slice().sort((a, b) => a.t0 - b.t0)) : day(L[0]) }; };
  function panel() {
    const r = $('res'), L = last && (last.got.length ? last.got : last.old); r.hidden = !L; $('rauto').hidden = !(NA && NA.back); (L ? r : $('drop')).append($('rauto')); if (!L || !E) return;
    const { where, when } = sum(L); $('rt').textContent = last.got.length ? t().got(L.length) : t().had(L.length); $('rp').textContent = (L.length > 1 ? when : new Date(L[0].date + 'T00:00').toLocaleDateString(TAG[lang], { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }).replace('日週', '日 週')) + (lang === 'en' ? ', ' : '，').replace('，', lang === 'ja' ? '、' : '，') + (where || t().noname);
    $('sum').replaceChildren(...facts(L).map(([n, u]) => mk('span', {}, mk('b', { textContent: n }), u))); $('rback').hidden = !NA || !(NA.back || NA.yukiyama); $('rsee').className = $('rback').hidden ? 'hot' : '';
  }
  $('rsee').onclick = () => { last = null; panel(); if (deck.length && !busy) { show(seq[0]); setPlay(true); } $('stage').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); };
  $('rback').onclick = () => { if (NA.back && last && last.handed) NA.back(); else if (!NA.yukiyama()) msg(t().noyk, true); }; // back only where yukiyama is the app underneath
  $('auto').checked = ls.get('auto') === '1'; $('auto').onchange = () => ls.set('auto', $('auto').checked ? 1 : '');

  // ---- Android app: files shared to it or found in the watched folder wait in an inbox served at /inbox/<id>
  let pulling = false, again = false;
  async function pull() {
    if (!NA) return; await loaded; face(); if (pulling) { again = true; return; } pulling = true; const got = []; let clean = true;
    try {
      do {
        again = false; const L = JSON.parse(NA.pending()); if (!L.length) break; const F = [], fold = L.some(x => 'folder' in x ? x.folder : NA.hasFolder());
        for (const x of L) { try { const r = await fetch('/inbox/' + x.id); if (!r.ok) throw 0; F.push(new File([await r.blob()], x.name)); } catch { F.push({ name: x.name, text: () => Promise.reject(new Error('x')) }); } }
        const r = await add(F); L.forEach(x => NA.done(x.id)); if (last) last.handed = !fold; if (fold || !r || r.errs.length || !r.got.length) clean = false; else got.push(...r.got); again = true;
      } while (again);
    } finally { pulling = false; }
    // folder files are read on opening the app, so only files handed over by another app send the person back
    if (got.length && clean && $('auto').checked && NA.back) { const { where, when } = sum(got); if (NA.toast) NA.toast(t().toast([when, where, ...facts(got).map(x => x.join(' '))].filter(Boolean).join(' '))); if (last) last.sent = true; NA.back(); }
  }
  if (NA) { window.nativeInbox = pull; $('h1').after($('msg')); $('nopen').onclick = () => { if (!NA.yukiyama()) msg(t().noyk, true); }; $('nofold').onclick = () => NA.folder(); }
  async function nativeSave(files) {
    for (let i = 0; i < files.length; i++) { const { name, blob } = files[i]; if (!NA.begin(name, blob.type.split(';')[0], i === 0)) return 'no';
      for (let o = 0; o < blob.size; o += 786432) { const s = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = no; r.readAsDataURL(blob.slice(o, o + 786432)); }); if (!NA.chunk(s)) return 'no'; }
      if (!NA.end()) return 'no'; }
    NA.share(); return 'ok';
  }

  // ---- export: Claude's save prompt, else share sheet or download, else a long-press overlay
  const file = (name, blob) => new File([blob], name, { type: blob.type }), touch = matchMedia('(pointer: coarse)').matches, can = F => { try { return !NA && !framed && touch && !!navigator.canShare && navigator.canShare({ files: F }); } catch { return false; } }, phone = can([file('a.png', new Blob(['a'], { type: 'image/png' }))]);
  let dl = null; if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { dl = d; }, () => { });
  const share = F => navigator.share({ files: F }).then(() => 'ok', e => e.name === 'AbortError' ? '' : e.name === 'NotAllowedError' ? 'tap' : 'bad');
  const load = (name, blob) => { const a = mk('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); };
  // Phones get the pictures or the video itself. A tap goes stale while those are made, so some browsers want a second one.
  async function hand(L) {
    const F = L.map(x => file(x.name, x.blob)), each = async () => { for (const x of L) { load(x.name, x.blob); if (L.length > 1) await wait(400); } return 'ok'; };
    if (!can(F) || (F.length > 10 && /Android/.test(navigator.userAgent))) return each(); // Chrome shares ten files at most
    const r = await share(F); if (r === 'bad') return each(); if (r !== 'tap') return r;
    return new Promise(ok => overlay([], mk('button', { className: 'hot', textContent: t().go(F.length), onclick: async () => { const q = await share(F); shut(); ok(q === 'ok' || !q ? q : await each()); } }), () => ok('')));
  }
  async function save(name, blob) {
    if (NA) return nativeSave([{ name, blob }]);
    if (dl) { try { await dl.save({ filename: name, data: blob }); return 'ok'; } catch (e) { if (['declined', 'rate_limited'].includes(e.code)) return 'no'; } }
    return framed ? 'show' : hand([{ name, blob }]);
  }
  let shut = () => { };
  function overlay(items, go, off) {
    const o = $('over'), was = document.activeElement, b = mk('button', { className: 'cl', textContent: t().close }); shut = () => { o.hidden = true; o.querySelectorAll('img,video').forEach(m => URL.revokeObjectURL(m.src)); o.replaceChildren(); if (was) was.focus(); shut = () => { }; };
    b.onclick = () => { shut(); if (off) off(); }; const p = mk('p', { textContent: go ? t().ready : t().hold });
    o.replaceChildren(...(go ? [p, go, b] : [b, p]), ...items.map(k => { const v = k.type.startsWith('video'), m = mk(v ? 'video' : 'img'); if (v) m.controls = m.playsInline = true; m.src = URL.createObjectURL(k); return m; })); o.hidden = false; (go || b).focus();
  }
  const base = () => 'yuki-recap-' + K.label(key).replace('/', '-').toLowerCase(), stat = s => { $('stat').textContent = s; };
  const png = async id => { await inked; return new Promise(r => { const c = mk('canvas', { width: 1080, height: 1920 }); K.draw(c.getContext('2d'), id, stats, 1, opt()); c.toBlob(r, 'image/png'); }); };
  const said = r => stat(r === 'ok' ? (NA ? t().nsaved : t().saved) : r === 'no' ? t().no : ''), lock = v => { busy = v; for (const b of ['one', 'all', 'vid']) $(b).disabled = v || !stats; };
  const work = f => async () => { stat(t().wait); lock(true); cancelAnimationFrame(raf); let r = 'no'; try { r = await f(); } catch { } lock(false); drawn = ''; show(cur, playing); said(r); };
  $('one').onclick = work(async () => { const b = await png(deck[cur]), r = await save(`${base()}-${cur + 1}-${deck[cur]}.png`, b); if (r === 'show') overlay([b]); return r; });
  $('all').onclick = work(async () => {
    const L = []; for (const i of seq) { L.push({ name: `${base()}-${L.length + 1}-${deck[i]}.png`, blob: await png(deck[i]) }); stat(`${t().wait} ${L.length} / ${seq.length}`); await tick(); }
    if (NA) return nativeSave(L); if (phone) return hand(L);
    const r = await save(base() + '.zip', E.zip(await Promise.all(L.map(async x => ({ name: x.name, data: new Uint8Array(await x.blob.arrayBuffer()) }))))); if (r === 'show') overlay(L.map(x => x.blob)); return r;
  });
  let halt = null;
  // H.264 by name: a plain video/mp4 can hold VP9, which iPhones do not play
  $('vid').onclick = async () => {
    if (halt) return halt(); const type = window.MediaRecorder && [...['avc1.4d0028', 'avc1.42e01f', 'avc1.640028', 'avc1'].map(x => 'video/mp4;codecs=' + x), 'video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find(m => MediaRecorder.isTypeSupported(m));
    if (!type || !cv.captureStream) return stat(t().novid);
    lock(true); cancelAnimationFrame(raf); await inked; $('vid').disabled = false; $('vid').textContent = t().stop; const c = mk('canvas', { width: 720, height: 1280 }), g = c.getContext('2d'); g.scale(2 / 3, 2 / 3);
    const L = seq.map(i => deck[i]), o = opt(), st = stats, ins = L.map(id => K.lasts(id, st)), ends = ins.reduce((a, v) => [...a, (a[a.length - 1] || 0) + v + 1100], []), whole = ends[ends.length - 1], chunks = []; K.draw(g, L[0], st, 0, o); let r = null, stopped = false;
    try {
      const m = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 8e6 }); m.ondataavailable = e => e.data.size && chunks.push(e.data); const end = new Promise((ok, no) => { m.onstop = ok; m.onerror = no; }); m.start(500); const s = performance.now(); halt = () => { stopped = true; };
      await new Promise(done => { const step = () => { const e = performance.now() - s, i = ends.findIndex(v => e < v); if (stopped || i < 0) return done(); K.draw(g, L[i], st, Math.min(1, (e - (ends[i - 1] || 0)) / ins[i]), o); stat(t().rec(Math.ceil((whole - e) / 1000))); requestAnimationFrame(step); }; step(); });
      m.stop(); await end; if (!stopped) { const long = performance.now() - s, b = new Blob(E.film(new Uint8Array(await new Blob(chunks).arrayBuffer()), long), { type: type.split(';')[0] }); r = await save(`${base()}.${type.includes('mp4') ? 'mp4' : 'webm'}`, b); if (r === 'show') overlay([b]); }
      if (stopped) stat(''); else said(r);
    } catch { stat(t().novid); }
    halt = null; lock(false); $('vid').textContent = t().vid; drawn = ''; show(cur, playing);
  };
  $('save').onclick = async () => { let r; const s = E.exportBackup(days), n = 'yuki-recap-backup.json'; if (NA) { const v = NA.saveFile(n, 'application/json', s); r = v === true ? 'ok' : v === false ? 'no' : ''; } else r = await save(n, new Blob([s], { type: 'application/json' })); if (r) snack(r === 'ok' ? (NA ? t().bkapped : t().bksaved) : r === 'show' ? t().nosave : t().no); };

  $('rest').onclick = () => $('files').click();

  // ---- wiring
  const rides = () => { for (const r of ['ski', 'board']) $('r' + r).setAttribute('aria-pressed', r === ride); for (const k of ['plain', 'pixel']) $('k' + k).setAttribute('aria-pressed', k === look); };
  for (const k of ['plain', 'pixel']) $('k' + k).onclick = () => { if (busy || k === look) return; look = k; ls.set('look', k); rides(); if (E) refresh(); };
  for (const r of ['ski', 'board']) $('r' + r).onclick = () => { if (busy || r === ride) return; ride = r; ls.set('ride', r); rides(); if (E) refresh(); };
  function words() {
    document.documentElement.lang = { zh: 'zh-Hant' }[lang] || lang; document.title = t().title; document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t()[e.dataset.t]; }); const w = { all: NA ? 'nall' : phone ? 'every' : 'all', one: 'one', vid: 'vid', rski: 'rski', rboard: 'rboard', kplain: 'kplain', kpixel: 'kpixel', play: playing ? 'pause' : 'play', nopen: 'nopen', rback: 'back', rsee: 'see', priv: NA ? 'privapp' : 'priv', bkp: NA ? 'bkapp' : 'bkp', howh: NA ? 'howapp' : 'how' };
    for (const i in w) $(i).textContent = t()[w[i]]; aria($('rski').parentNode, t().ride); aria($('kplain').parentNode, t().look); rides(); aria($('prev'), t().prev); aria($('next'), t().next); aria(cv, t().cards); aria($('clip'), t().clip); for (const l of ['zh', 'ja', 'en']) $(l).setAttribute('aria-pressed', l === lang);
    $('do').replaceChildren(...t()[NA ? 'doapp' : 'do'].map(s => mk('li', { textContent: s }))); $('how').replaceChildren(...t()[NA ? 'stepsapp' : 'steps'].map(([h, p]) => mk('div', {}, mk('h3', { textContent: h }), mk('p', { textContent: p }))));
    face(); if (E) clip();
  }
  for (const l of ['zh', 'ja', 'en']) $(l).onclick = () => { if (busy) return; lang = l; ls.set('lang', l); stat(''); words(); if (E) refresh(); };
  const move = d => () => { if (deck.length && !busy) show(step(d)); }; $('prev').onclick = move(-1); $('next').onclick = move(1); $('play').onclick = () => { if (deck.length && !busy) setPlay(!playing); };
  addEventListener('keydown', e => { if (!$('over').hidden) { if (e.key === 'Escape') $('over').querySelector('.cl').click(); return; } if (/INPUT|SELECT|VIDEO/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') move(1)(); if (e.key === 'ArrowLeft') move(-1)(); });
  $('files').onchange = async e => { await add(e.target.files); e.target.value = ''; };
  addEventListener('dragover', e => { e.preventDefault(); $('drop').className = 'on'; }); addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').className = ''; }); addEventListener('drop', e => { e.preventDefault(); $('drop').className = ''; add(e.dataTransfer.files); });
  let nt; $('name').value = ls.get('name') || ''; $('name').oninput = () => { ls.set('name', $('name').value); clearTimeout(nt); nt = setTimeout(refresh, 400); };
  $('seal').onchange = () => { ls.set('closed', shuts().filter(k => k !== key).concat($('seal').checked ? key : []).join()); refresh(); }; $('more').onclick = () => { wide = true; list(); };
  $('wipe').onclick = async () => { const b = $('wipe'); if (!b.dataset.a) { b.dataset.a = 1; b.textContent = t().sure; setTimeout(() => { delete b.dataset.a; b.textContent = t().wipe; }, 4000); return; } days = []; last = null; key = null; await tx('readwrite', s => s.clear()); if (NA) NA.forget(); msg(''); face(); refresh(true); scrollTo(0, 0); };
  if (window.IntersectionObserver) new IntersectionObserver(L => { const v = L[L.length - 1].isIntersecting; if (v !== seen) { seen = v; if (v && !busy) show(cur, playing); } }).observe($('player'));

  // ---- the site itself: demo clip, installable copy that works offline, files shared to it
  const has = u => fetch(u, { method: 'HEAD' }).then(r => r.ok, () => new Promise(r => { const v = mk('video', { preload: 'metadata', muted: true, onloadedmetadata: () => r(true), onerror: () => r(false) }); v.src = u; }));
  async function clip() {
    if (inApp) return; const l = lang, u = `docs/howto-web-${l}.mp4`, v = $('clip'); v.hidden = true; if (!await has(u) || l !== lang) return;
    v.poster = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 480"><path fill="#f6c64b" d="M0 0h270v480H0z"/><rect x="60" y="150" width="150" height="150" rx="34" fill="#1f5d8a"/><g transform="translate(27 125) scale(2)"><circle cx="69" cy="35" r="7.5" fill="#d9541e"/><path fill="#fff" d="M27.5 72.5 47 36.5 58 55.5 64 47.5 80.5 72.5Z"/><path fill="#a9e2ff" d="M47 36.5 58 55.5 52.5 63.5 55 72.5H42L48.5 55.5Z"/></g><text x="135" y="112" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="25" fill="#10263b">${t().clip}</text></svg>`);
    v.src = u; v.hidden = false;
  }
  async function shared() { if (!site || !/[?&]shared/.test(location.search)) return; history.replaceState(null, '', location.pathname); const c = await caches.open('yuki-recap-inbox'), F = []; for (const q of await c.keys()) { const r = await c.match(q); F.push(new File([await r.blob()], decodeURIComponent(q.url.split('/').pop()))); await c.delete(q); } if (F.length) add(F); }
  if (site) {
    for (const [rel, href] of [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'icons/apple-touch-icon.png']]) document.head.append(mk('link', { rel, href }));
    if (navigator.serviceWorker) addEventListener('load', () => setTimeout(() => navigator.serviceWorker.register('sw.js').catch(() => { }), 1500)); if (/Android/.test(navigator.userAgent)) has('dist/yuki-recap.apk').then(v => { $('apk').hidden = !v; });
  }
  // days stored by an older engine are worked out again from their points, one at a time and out of the way
  async function renew() {
    if (!E.reanalyze || !E.VERSION) return; const old = days.filter(d => d.raw && (d.ver || 0) < E.VERSION); if (!old.length) return; await wait(1200);
    for (const d of old) { await tick(); try { const { id, off, sea, named, resort } = d, n = E.reanalyze(d); if (n && days.includes(d)) { Object.assign(d, n, { id, off, sea, named, resort: named ? resort : n.resort || resort }); await put(d); } } catch { } } refresh();
  }
  async function start() { E = Engine; K = Cards; days = await tx('readonly', s => s.getAll()) || []; $('save').hidden = $('bkp').hidden = !E.exportBackup || !!(NA && !NA.saveFile); $('rest').hidden = !E.importBackup; up(); face(); clip(); await pull().catch(() => { }); if (!job) refresh(true); shared(); renew(); }
  words(); if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
}
