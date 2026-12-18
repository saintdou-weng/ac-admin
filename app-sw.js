/* VRT OS app service worker (2026-12-18). Scope: /ac-admin/ only.
   Purpose: lets Chrome / Edge install the VRT OS app and shows a small offline notice when there is no internet.
   Pages always come fresh from the network (nothing is cached except the offline notice);
   other files (js, css, pictures, data, Google Apps Script, Telegram) are not touched at all.
   It never deletes any cache or storage it did not create. Emergency off: set KILL = true and deploy. */
const KILL = false;
const OFFLINE_CACHE = 'vrtos-app-offline-v1';
const OFFLINE_URL = '/ac-admin/app/offline.html';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(OFFLINE_CACHE).then(c => c.add(OFFLINE_URL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    if (KILL) { await caches.delete(OFFLINE_CACHE); await self.registration.unregister(); return; }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  if (KILL || e.request.mode !== 'navigate' || e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).catch(() => caches.open(OFFLINE_CACHE).then(c => c.match(OFFLINE_URL)).then(r => r || Response.error())));
});
