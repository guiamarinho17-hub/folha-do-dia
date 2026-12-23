// Guarda o app inteiro para abrir sem internet. Mude VERSAO a cada publicação.
const VERSAO = 'folha-3';
const ARQS = ['./', 'index.html', 'estilo.css', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png', ...['app', 'ui', 'util', 'dados', 'arquivo', 'nativo', 'alimentos', 'calc/financas', 'calc/treino', 'calc/kcal', 'telas/hoje', 'telas/financas', 'telas/lancar', 'telas/treino', 'telas/kcal', 'telas/ajustes'].map(n => `js/${n}.js`)];
self.addEventListener('install', ev => ev.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', ev => ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('folha-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', ev => { if (ev.request.method === 'GET' && new URL(ev.request.url).origin === location.origin) ev.respondWith(caches.open(VERSAO).then(c => c.match(ev.request, { ignoreSearch: true })).then(r => r || fetch(ev.request))); });
