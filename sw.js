// Service worker de «La Noche es Nuestra»: cachea el shell para jugar offline.
// Estrategia cache-first; las navegaciones caen a index.html cacheado.

const CACHE = 'noche-v17';
const ARCHIVOS = [
  './',
  './index.html',
  './css/estilos.css',
  './js/app.js',
  './js/juego.js',
  './js/datos.js',
  './js/estado.js',
  './js/iconos.js',
  './js/sonido.js',
  './js/ambiente.js',
  './js/remoto.js',
  './manifest.webmanifest',
  './iconos/icono.svg',
  './iconos/icono-192.png',
  './iconos/icono-512.png',
  './iconos/icono-maskable-512.png',
  './iconos/icono-180.png',
  './iconos/avatar-mujer.jpg',
  './iconos/avatar-hombre.jpg',
  './iconos/pareja-hero.jpg',
  './iconos/foto-inicio.jpg',
  './iconos/foto-verdad.jpg',
  './iconos/foto-reto.jpg',
  './iconos/foto-beso.jpg',
  './iconos/foto-caricia.jpg',
  './iconos/foto-charla.jpg',
  './iconos/foto-sorpresa.jpg',
  './iconos/foto-encuentro.jpg',
  './iconos/foto-final.jpg',
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ARCHIVOS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET') return;

  evento.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cacheada) => {
      if (cacheada) return cacheada;
      return fetch(request)
        .then((respuesta) => {
          if (respuesta && respuesta.ok && new URL(request.url).origin === self.location.origin) {
            const copia = respuesta.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copia));
          }
          return respuesta;
        })
        .catch(() => {
          if (request.mode === 'navigate') return caches.match('./index.html');
          return Response.error();
        });
    })
  );
});
