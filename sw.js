// Service worker do PWA — v1.4.0
// Estratégia: páginas (navegação) buscam a rede primeiro e caem para o cache
// offline; arquivos do app usam stale-while-revalidate, então uma versão nova
// publicada chega ao aparelho sem depender de trocar um número manualmente.
const CACHE_NAME = 'acervo-homiletico-v1.4.0';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './updater.js',
  './download.html',
  './data/acervo-61.js',
  './manifest.json',
  './icons/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Só cuida dos arquivos do próprio app; APIs e o version.json vão direto.
  if (url.origin !== self.location.origin || url.pathname.endsWith('version.json')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
