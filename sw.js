const CACHE_NAME = 'stark-lab-ar-v12';
const CORE_ASSETS = [
  './',
  './index.html',
  './marker.html',
  './prop_markers.html',
  './stark_lab_ar_prop_marker_A4.pdf',
  './prop_simulation.html',
  './prop_scanner.html',
  './manifest.json',
  './icon.svg',
  './supabase_config.js',
  './lib/cv.js',
  './lib/aruco.js',
  './lib/aruco_4x4_1000.js',
  './lib/svd.js',
  './lib/posit1.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // API-Calls & hochgeladene Live-Sync-Dateien nicht cachen
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/models/')) {
    return;
  }

  // Three.js CDN-Module & lokale App-Dateien: Network-First mit Offline-Cache-Fallback
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && (res.status === 200 || res.type === 'opaque')) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
