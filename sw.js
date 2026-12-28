// Guarda el juego para usarlo sin conexión. Primero red (con límite de 3 s), después copia local.
const V = 'hnc-1', FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'js/apps.js','js/audio.js','js/core.js','js/data/achievements.js','js/data/cases.js','js/data/hosts.js','js/data/items.js','js/data/missions.js','js/data/sites.js','js/data/story.js','js/games/decrypt.js','js/games/firewall.js','js/games/forensic.js','js/games/network.js','js/games/terminal.js','js/look.js','js/main.js','js/op.js','js/room.js','js/shell.js','js/ui.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hnc-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(V), hit = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? await c.match('index.html') : undefined);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!hit) return net; net.catch(() => { });
    return Promise.race([net.then(r => r.ok ? r : hit), new Promise(r => setTimeout(() => r(hit), 3000))]).catch(() => hit);
  })());
});
