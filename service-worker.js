// Mude o número da versão abaixo (v2, v3, v4...) toda vez que fizer alterações no seu app
const CACHE_NAME = 'taximetro-sj-v6';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './map.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/@babel/standalone/babel.min.js',
  'https://unpkg.com/react@18/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) return caches.delete(cache);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Estratégia "Network First" apenas para o map.html
  if (url.pathname.endsWith('map.html')) {
    event.respondWith(
      fetch(event.request).then((networkResponse) => {
        // Se a rede funcionou, atualiza o cache silenciosamente e retorna a resposta
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, networkResponse.clone());
          return networkResponse;
        });
      }).catch(() => {
        // Se a rede falhar (offline), busca do cache
        return caches.match(event.request);
      })
    );
  } else {
    // Estratégia "Cache First" para o restante do app (imagens, libs, index.html)
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        return cachedResponse || fetch(event.request);
      }).catch(() => { /* offline e sem cache */ })
    );
  }
});