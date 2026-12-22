/* Service worker: deixa o jogo funcionando sem internet */
const CACHE = 'ilhas-v25';
const FILES = ['./','index.html','style.css','lib/three.min.js','lib/GLTFLoader.js','config.js','data.js','icons.js','sfx.js','chars.js','scene.js','scene3d.js','sync.js','app.js','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','assets/chars/cinnamoroll.png','assets/chars/hellokitty.png','assets/chars/mymelody.png','assets/chars/kuromi.png','assets/chars/pompompurin.png','assets/icons/explore.png','assets/icons/quests.png','assets/icons/boxes.png','assets/icons/bag.png','assets/icons/outfits.png','assets/models/cinnamoroll.glb','assets/models/hellokitty.glb','assets/models/mymelody.glb','assets/models/kuromi.glb','assets/models/pompompurin.glb','assets/models/chococat.glb','assets/models/keroppi.glb','assets/models/tuxedosam.glb','assets/models/badtzmaru.glb','assets/models/pochacco.glb'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // nuvem passa direto
  // rede primeiro (pega atualizações), cache se estiver offline
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
