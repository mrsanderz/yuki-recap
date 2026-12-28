// Offline copy of the site itself. Ski days never pass through here: they live in the page's own database.
const HOME = new URL('./', location).href, NAME = 'yuki-recap ' + HOME + ' ', CACHE = NAME + 'v10', FONTS = 'yuki-recap-fonts', INBOX = 'yuki-recap-inbox';
const OWN = ['./', 'app.js', 'resorts.js', 'japan.js', 'engine.js', 'cards.js', 'pixel.js', 'art.js', 'terrain.js', 'manifest.webmanifest', 'icons/icon-192.png'].map(f => new URL(f, HOME).href);

addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(OWN.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
// other pages may share this address (user.github.io/...), so only this copy's old versions go
addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(n => n.startsWith(NAME) && n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())));

// Newest version when the network answers, the stored one when it does not or takes too long (weak signal on the lift).
async function fresh(key) {
  const c = await caches.open(CACHE), old = await c.match(key), net = fetch(key, { cache: 'no-cache' }).then(r => { if (r.ok && !r.redirected) c.put(key, r.clone()); return r; });
  if (!old) return net; net.catch(() => { });
  return Promise.race([net.then(r => r.ok ? r : old, () => old), new Promise(r => setTimeout(r, 3500, old))]);
}
async function kept(q) { const c = await caches.open(FONTS), old = await c.match(q); if (old) return old; const r = await fetch(q); if (r.ok) c.put(q, r.clone()); return r; }
// Android's share sheet posts files here; the page picks them up and empties the box
async function inbox(q) {
  try { const c = await caches.open(INBOX), F = (await q.formData()).getAll('files').filter(f => f.size); await Promise.all(F.map((f, i) => c.put(`${HOME}inbox/${Date.now()}-${i}/${encodeURIComponent(f.name || 'shared.gpx')}`, new Response(f)))); } catch { }
  return Response.redirect(HOME + '?shared', 303);
}
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), bare = u.origin + u.pathname;
  if (q.method === 'POST') { if (bare === HOME + 'share') e.respondWith(inbox(q)); return; }
  if (q.method !== 'GET') return;
  if (u.hostname === 'fonts.gstatic.com') return e.respondWith(kept(q));
  if (u.hostname === 'fonts.googleapis.com') return e.respondWith(fresh(q.url));
  if (bare === HOME || bare === HOME + 'index.html') return e.respondWith(fresh(HOME));
  if (bare.startsWith(HOME) && /\.(js|png|webmanifest)$/.test(bare)) e.respondWith(fresh(bare)); // clips and the APK go straight to the network
});
