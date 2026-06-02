const CACHE_NAME = 'hem-absences-v1';
const ASSETS = [
  './dev1-auth-admin/login.html',
  './dev1-auth-admin/admin-dashboard.html',
  './dev1-auth-admin/filieres-modules.html',
  './dev1-auth-admin/student-management.html',
  './dev1-auth-admin/user-management.html',
  './dev1-auth-admin/logo-hem.png',
  './dev1-auth-admin/css/login.css',
  './dev1-auth-admin/css/dashboard.css',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
});

self.addEventListener('fetch', e => {
  if (e.request.url.includes('ngrok') || e.request.url.includes('api')) return;
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});