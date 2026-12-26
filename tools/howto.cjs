// Renders docs/howto-{app,web}-{zh,ja,en}.{mp4,gif}. Screens of our own app are real captures with made-up data.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process'), root = path.join(__dirname, '..');
const run = (c, a) => new Promise((ok, no) => spawn(c, a, { stdio: ['ignore', 'inherit', 'inherit'] }).on('close', x => x ? no(new Error(c + x)) : ok()));
(async () => {
  const b = await chromium.launch(), tmp = fs.mkdtempSync(os.tmpdir() + '/howto-'), LOC = { zh: 'zh-TW', ja: 'ja-JP', en: 'en-US' }, only = process.argv[2];
  const shots = async (lang, app) => {
    const p = await (await b.newContext({ viewport: { width: 356, height: 766 }, deviceScaleFactor: 1.5, locale: LOC[lang], reducedMotion: 'reduce' })).newPage();
    await p.route('https://appassets.androidplatform.net/**', r => { const u = new URL(r.request().url()).pathname; r.fulfill({ body: fs.readFileSync(path.join(root, u)), contentType: u.endsWith('.js') ? 'text/javascript' : 'text/html' }); });
    if (app) await p.addInitScript(() => { window.Android = { pending: () => '[]', hasFolder: () => false, back() { }, yukiyama: () => true, toast() { } }; });
    const go = async () => { await p.goto('https://appassets.androidplatform.net/index.html'); await p.waitForSelector('#strip canvas'); await p.waitForTimeout(300); }, cap = async () => { const h = await p.evaluate(() => document.documentElement.scrollHeight); return { h, src: 'data:image/png;base64,' + (await p.screenshot({ fullPage: true })).toString('base64') }; };
    const mid = s => p.locator(s).evaluate(e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + scrollY + r.height / 2 }; });
    await go(); const o = { empty: await cap(), pick: await mid('.pick') };
    // all but the last days are there already; those come in through the file picker, so that the page shows what it really shows
    const n = app ? 1 : 3, late = await p.evaluate(n => new Promise(ok => { const L = Engine.sample().filter(s => s.date > '2025-07' && s.date < '2026-07'), r = indexedDB.open('yuki-recap', 1); r.onsuccess = () => { const t = r.result.transaction('days', 'readwrite'); L.slice(0, -n).forEach(s => t.objectStore('days').put(s)); t.oncomplete = () => ok(Engine.exportBackup(L.slice(-n))); }; }), n);
    await go(); await p.setInputFiles('#files', { name: 'a.json', mimeType: 'application/json', buffer: Buffer.from(late) }); await p.waitForSelector('#res:not([hidden])'); await p.waitForTimeout(1500); await p.evaluate(() => scrollTo(0, 0));
    if (app) o.back = await mid('#rback');
    o.top = await cap(); o.btn = await mid('#all'); o.play = (await mid('#player')).y - 330; await p.context().close(); return o;
  };
  const one = async (kind, lang) => {
    const img = await shots(lang, kind === 'app'), p = await (await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 4 / 3 })).newPage(); await p.goto('file://' + path.join(__dirname, 'howto.html'));
    const T = await p.evaluate(([k, l, i]) => setup(k, l, i), [kind, lang, img]); for (let t = 0; t < T; t += 1.5) await p.evaluate(t => seek(t), t); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800); await p.evaluate(() => { last = -1; });
    const d = `${tmp}/${kind}-${lang}`; fs.mkdirSync(d); const N = Math.floor(T * 10); for (let i = 0; i < N; i++) { await p.evaluate(t => seek(t), i / 10); await p.screenshot({ path: `${d}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); } await p.context().close();
    const o = `${root}/docs/howto-${kind}-${lang}`, q = ['-v', 'error', '-y', '-framerate', '10', '-i', d + '/%04d.jpg'];
    await run('ffmpeg', [...q, '-vf', 'scale=720:1280,format=yuv420p', '-r', '30', '-c:v', 'libx264', '-crf', '24', '-movflags', '+faststart', o + '.mp4']); await run('ffmpeg', [...q, '-vf', 'fps=8,scale=300:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=none', o + '.gif']); console.log(o, N);
  };
  const L = only ? [only] : ['zh', 'ja', 'en']; for (const l of L) await Promise.all([one('app', l), one('web', l)]); fs.rmSync(tmp, { recursive: true }); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
