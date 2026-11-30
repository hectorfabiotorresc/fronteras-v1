// Funcionamiento sin conexión: guarda la aplicación completa en el equipo al primer uso.
// Red primero (para recibir actualizaciones) y, si no hay conexión, la copia guardada.
const CACHE = 'fronteras-v1-0.6.1';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './css/estilos.css', './js/app.js', './js/store.js', './js/fuentes.js', './js/ejemplo.js', './js/ui.js', './js/mapa.js', './js/taller.js', './js/vistas.js', './js/analisis.js', './js/almacen.js', './js/cifrado.js', './js/copias.js', './js/zip.js', './js/geo.js', './mapas/base/indice.json', './mapas/base/agua.geojson', './mapas/base/hidrografia.geojson', './mapas/base/vias.geojson', './mapas/base/lugares.geojson', './mapas/oficiales/indice.json', './mapas/oficiales/igac-municipios.geojson', './mapas/oficiales/dane-veredas-2025.geojson', './mapas/general.jpg', './mapas/norcasia-segregada.jpg', './mapas/proposicion-proyectual.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => { const copia = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
