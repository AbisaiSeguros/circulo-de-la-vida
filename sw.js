// El Círculo de la Vida — funcionamiento sin conexión.
// Guarda las páginas en el dispositivo; no se envía ni se guarda ningún dato del ejercicio.
const CACHE = 'circulo-de-la-vida-v2';
const ARCHIVOS = [
  './',
  './index.html',
  './agentes/',
  './agentes/index.html',
  './manifest.webmanifest',
  './agentes/manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ARCHIVOS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((guardado) => {
      const red = fetch(event.request)
        .then((respuesta) => {
          if (respuesta && respuesta.ok && new URL(event.request.url).origin === self.location.origin) {
            const copia = respuesta.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copia));
          }
          return respuesta;
        })
        .catch(() => guardado);
      return guardado || red;
    })
  );
});
