// Drives the real page: sample deck, upload, rename, dedupe, exports. Writes contact sheets to $OUT.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const root = path.join(__dirname, '..'), OUT = process.env.OUT || require('os').tmpdir();
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html;charset=utf-8' }); r.end(d); }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), errs = [];
  const open = async o => { const p = await (await b.newContext({ acceptDownloads: true, reducedMotion: 'reduce', ...o })).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.waitForSelector('#strip canvas', { timeout: 20000 }); return p; };
  const sheet = async (p, f) => { const d = await p.evaluate(() => { const n = Cards.deck(Engine.aggregate(Engine.sample(), 's2025')); return n.length; }); await p.locator('#strip').evaluate(e => { e.style.cssText = 'display:grid;grid-template-columns:repeat(6,300px);gap:8px;overflow:visible;width:1848px;background:#888'; e.querySelectorAll('button').forEach(b => { b.style.cssText = 'width:300px;height:533px'; }); }); await p.locator('#strip').screenshot({ path: path.join(OUT, f) }); return d; };
  const gpx = (day, h = 0) => { let t = Date.parse(`2026-02-${day}T00:00:00Z`) / 1000, y = 0, z = 900, s = ''; const put = () => { s += `<trkpt lat="${36.789 + y / 111320}" lon="138.782"><ele>${z}</ele><time>${new Date(t * 1000).toISOString()}</time></trkpt>`; }; for (let r = 0; r < 4 + h; r++) { for (let i = 0; i < 120; i++) { y -= 10; z += 2.5; t += 4; put(); } for (let i = 0; i < 30; i++) { y += 40; z -= 10; t += 3; put(); } } return `<gpx><trk><name>2026-02-${day}</name><trkseg>${s}</trkseg></trk></gpx>`; };
  const up = (n, s) => ({ name: n, mimeType: 'application/gpx+xml', buffer: Buffer.from(s) });
  await Promise.all([
    (async () => { const p = await open({ viewport: { width: 1880, height: 1000 }, locale: 'zh-TW' }); await p.screenshot({ path: OUT + '/desk.png' }); assert.equal(await sheet(p, 'zh.png'), 12); })(),
    (async () => { const p = await open({ viewport: { width: 1600, height: 900 }, locale: 'ja-JP', colorScheme: 'dark' }); await p.screenshot({ path: OUT + '/dark.png' }); await sheet(p, 'ja.png'); })(),
    (async () => { const p = await open({ viewport: { width: 1600, height: 900 }, locale: 'en-US' }); await sheet(p, 'en.png'); await p.selectOption('#period', 'all'); await p.waitForTimeout(1500); await sheet(p, 'all.png'); await p.selectOption('#period', 's2026'); await p.waitForTimeout(1500); await p.check('#seal'); assert.equal(await p.evaluate(() => localStorage.getItem('yr-closed')), 's2026'); })(),
    (async () => {
      const p = await open({ viewport: { width: 390, height: 844 }, locale: 'zh-TW' });
      await p.setInputFiles('#files', [up('a.gpx', gpx('07')), up('b.gpx', gpx('08', 2)), up('x.gpx', '<html>no')]); await p.waitForFunction(() => /加入了 2/.test(document.getElementById('msg').textContent)); assert.match(await p.textContent('#msg'), /x\.gpx：不是 GPX/);
      await p.waitForFunction(() => document.querySelectorAll('.day').length === 2); assert.equal(await p.inputValue('.nm input >> nth=0'), '苗場スキー場');
      await p.setInputFiles('#files', [up('a.gpx', gpx('07'))]); await p.waitForFunction(() => /略過/.test(document.getElementById('msg').textContent));
      await p.fill('.nm input >> nth=0', 'Naeba'); await p.press('.nm input >> nth=0', 'Tab'); await p.waitForFunction(() => [...document.querySelectorAll('.nm input')].every(e => e.value === 'Naeba')); await p.fill('#name', '小雪'); await p.waitForTimeout(600);
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('#one')]); const f = fs.readFileSync(await d.path()); assert.equal(f.readUInt32BE(16), 1080); assert.equal(f.readUInt32BE(20), 1920);
      const [z] = await Promise.all([p.waitForEvent('download'), p.click('#all')]); fs.copyFileSync(await z.path(), OUT + '/all.zip');
      await p.reload(); await p.waitForFunction(() => document.querySelectorAll('.day').length === 2); assert.equal(await p.inputValue('.nm input >> nth=0'), 'Naeba');
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sideways scroll'); await p.waitForSelector('#strip canvas'); await p.screenshot({ path: OUT + '/phone.png', fullPage: true });
      const [v] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#vid')]); fs.copyFileSync(await v.path(), OUT + '/' + v.suggestedFilename()); console.log('video', v.suggestedFilename(), fs.statSync(await v.path()).size);
    })()
  ]);
  assert.deepEqual(errs, []); console.log('ui ok'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
