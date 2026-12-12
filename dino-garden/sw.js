/* The web version of Dino Garden moved to /dino-garden/play/ (Apple devices) and Google Play. This retires the old offline copy on devices that installed it, and leaves the new play copy alone. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (!/^dino-garden-play/.test(k)) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
})()));
