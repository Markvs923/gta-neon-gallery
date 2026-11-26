const CACHE = 'gta-neon-v1';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './manifest.json',
  './images/launch_gallery.webp',
  './images/fleeca.jpg',
  './images/club.jpg',
  './images/waterfront.jpg',
  './images/boat.jpg',
  './images/mural.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});