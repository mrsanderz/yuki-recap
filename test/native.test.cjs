// The page inside the Android app, with the Java bridge replaced by a recorder.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), assert = require('assert'), root = path.join(__dirname, '..'), HOME = 'https://appassets.androidplatform.net/';
const SHIM = `if(!Engine.exportBackup)Object.assign(Engine,{exportBackup:d=>JSON.stringify({app:'yuki-recap',days:d}),importBackup:t=>JSON.parse(t).days});`;
const gpx = day => { let t = Date.parse(`2026-02-${day}T00:00:00Z`) / 1000, y = 0, z = 900, s = ''; const put = () => { s += `<trkpt lat="${36.789 + y / 111320}" lon="138.782"><ele>${z}</ele><time>${new Date(t * 1000).toISOString()}</time></trkpt>`; }; for (let r = 0; r < 4; r++) { for (let i = 0; i < 120; i++) { y -= 10; z += 2.5; t += 4; put(); } for (let i = 0; i < 30; i++) { y += 40; z -= 10; t += 3; put(); } } return `<gpx><trk><trkseg>${s}</trkseg></trk></gpx>`; };
(async () => {
  const b = await chromium.launch(), errs = [], asked = new Set();
  // files: what waits in the inbox at the start, as [name, content or null, from the watched folder]; less: bridge methods an older app lacks
  const open = async (files = [], { less = [], lang = 'zh-TW', set = {} } = {}) => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang, reducedMotion: 'reduce' })).newPage(), box = new Map(); let id = 0; p.on('pageerror', e => errs.push(e.stack));
    const drop = L => L.map(([name, body, folder]) => { box.set(++id, body); return { id, name, ...(folder && { folder }) }; });
    await p.route(HOME + '**', r => { const u = new URL(r.request().url()).pathname; if (u.startsWith('/inbox/')) { const s = box.get(+u.slice(7)); return r.fulfill(s == null ? { status: 404 } : { body: s, contentType: 'application/octet-stream' }); } asked.add(u); const f = path.join(root, u); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f) + (u === '/engine.js' ? SHIM : ''), contentType: u.endsWith('.js') ? 'text/javascript' : 'text/html' }) : r.fulfill({ status: 404 }); });
    await p.addInitScript(([q, less, set]) => {
      for (const k in set) localStorage.setItem('yr-' + k, set[k]); const out = window.out = [], log = window.log = []; window.q = q; let f;
      const A = window.Android = { pending: () => JSON.stringify(q), done: i => { log.push('done' + i); const k = q.findIndex(x => x.id === i); if (k >= 0) q.splice(k, 1); }, hasFolder: () => false, folder: () => log.push('folder'), forget: () => log.push('forget'), yukiyama: () => { log.push('yukiyama'); return false; }, back: () => log.push('back'), toast: s => log.push('toast ' + s), saveFile: (n, m, s) => { log.push('file ' + n + ' ' + m); window.saved = s; return true; }, begin: (name, type, first) => { if (first) out.length = 0; f = { name, type, n: 0, head: '' }; return true; }, chunk: x => { const d = atob(x); f.head = f.head || d.slice(1, 4); f.n += d.length; return true; }, end: () => { out.push(f); return true; }, share: () => log.push('share') };
      for (const k of less) delete A[k];
    }, [drop(files), less, set]);
    await p.goto(HOME + 'index.html'); p.send = L => p.evaluate(L => { window.q.push(...L); return window.nativeInbox(); }, drop(L)); p.log = () => p.evaluate(() => log.join('|')); return p;
  };
  const days = (p, n) => p.waitForFunction(n => document.querySelectorAll('.day').length === n, n), text = (p, i, re) => p.waitForFunction(([i, re]) => new RegExp(re).test(document.getElementById(i).textContent), [i, re]);
  await Promise.all([
    (async () => { // first run, then one day opened from yukiyama, by hand
      const p = await open(); await p.waitForSelector('#strip canvas'); assert(await p.isVisible('#nopen') && await p.isVisible('.pick') && await p.isHidden('#clip') && await p.isHidden('#rauto') && await p.isHidden('#mine')); const y = s => p.locator(s).evaluate(e => e.getBoundingClientRect().top); assert(await y('#nopen') < await y('#do') && await y('#do') < await y('.pick') && await y('.pick') < 844); if (process.env.OUT) await p.screenshot({ path: process.env.OUT + '/native-new.png', fullPage: true });
      await p.click('#nopen'); await text(p, 'msg', '沒有安裝'); await p.send([['a.gpx', gpx('07')]]); await days(p, 1); await text(p, 'rt', '加好了'); assert.match(await p.textContent('#rp'), /2026年2月7日.*苗場スキー場/); assert(await p.isVisible('#rback') && await p.isVisible('#rsee') && await p.isVisible('#res #rauto')); assert.equal(await p.textContent('#msg'), ''); assert.doesNotMatch(await p.log(), /back|toast/);
      await p.waitForFunction(() => document.querySelectorAll('#strip canvas').length > 5); if (process.env.OUT) await p.screenshot({ path: process.env.OUT + '/native.png', fullPage: true }); await p.click('#rback'); assert.match(await p.log(), /back$/); await p.setInputFiles('#files', { name: 'a.gpx', mimeType: 'x/y', buffer: Buffer.from(gpx('07')) }); await text(p, 'rt', '已經有了'); await p.click('#rback'); assert.match(await p.log(), /yukiyama$/);
      // from now on by itself: a good import returns, a bad or repeated one stays to be read
      await p.check('#auto'); await p.send([['b.gpx', gpx('08')]]); await days(p, 2); assert.match(await p.log(), /done2\|toast 加好了：2\/8 苗場スキー場 4 趟 [\d,]+ m 落差 [\d.]+ km 滑行\|back$/); await p.send([['b2.gpx', gpx('18')]]); await days(p, 3); await text(p, 'rt', '加入了 2 個'); const n = (await p.log()).length;
      await p.send([['b.gpx', gpx('08')]]); await text(p, 'rt', '已經有了'); await p.send([['bad.gpx', '<html>']]); await text(p, 'msg', 'bad\\.gpx：不是 GPX'); assert(await p.isHidden('#res')); await p.send([['c.gpx', gpx('09')], ['gone.gpx', null]]); await days(p, 4); await text(p, 'msg', 'gone\\.gpx：讀不到'); await p.send([['d.gpx', gpx('10'), true]]); await days(p, 5); assert.doesNotMatch((await p.log()).slice(n), /back|toast/); assert.equal(await p.evaluate(() => q.length), 0);
      await p.click('#rsee'); assert(await p.isHidden('#res') && await p.isVisible('#drop #rauto') && await p.isChecked('#auto')); await p.reload(); await days(p, 5); assert(await p.isChecked('#auto'));
      // everything to the album in one tap, minus the card that was left out; backup through the bridge
      await p.waitForFunction(() => document.body.dataset.ready); const n1 = await p.locator('.th').count(); await p.locator('.th label >> nth=2').click(); await p.click('#all'); await p.waitForFunction(() => log.includes('share'), null, { timeout: 30000 }); const o = await p.evaluate(() => out); assert.equal(o.length, n1 - 1); assert(o.every(f => f.head === 'PNG' && f.n > 5000 && f.type === 'image/png')); await text(p, 'stat', 'YukiRecap');
      await p.click('#save'); assert.match(await p.log(), /file yuki-recap-backup\.json application\/json/); assert.match(await p.evaluate(() => saved), /yuki/); await text(p, 'gone', '下載'); console.log('album', o.reduce((a, f) => a + f.n, 0));
    })(),
    (async () => { // handed over while the app was closed, several at once, returning by itself; a backup file; Japanese
      const p = await open([['a.gpx', gpx('07')], ['b.gpx', gpx('08')]], { lang: 'ja-JP', set: { auto: 1 } }); await days(p, 2); await p.waitForFunction(() => log.includes('back')); assert.match(await p.log(), /toast 追加しました：2\/7 – 2\/8 苗場スキー場 8 本/); const s = await p.evaluate(() => Engine.exportBackup([{ ...Engine.sample()[0] }])); await p.send([['yuki-recap-backup.json', s]]); await days(p, 3);
    })(),
    (async () => { // an app from before back, toast and saveFile
      const p = await open([['a.gpx', gpx('07')]], { less: ['back', 'toast', 'saveFile'], set: { auto: 1 }, lang: 'en-US' }); await days(p, 1); await text(p, 'rt', 'Added 1 ski day'); assert(await p.isHidden('#rauto') && await p.isHidden('#save')); await p.click('#rback'); assert.match(await p.log(), /yukiyama$/);
      const q = await open([], { less: ['done', 'folder', 'forget', 'yukiyama', 'back', 'toast', 'saveFile', 'begin', 'chunk', 'end', 'share'] }); await q.waitForSelector('#strip canvas');
    })()
  ]);
  for (const u of asked) assert(/^\/(index\.html|(app|engine|cards|pixel(-tc|-jp)?|art|terrain|resorts|japan)\.js|favicon\.ico)$/.test(u), 'the app does not ship ' + u); assert.deepEqual(errs, []); console.log('native ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
