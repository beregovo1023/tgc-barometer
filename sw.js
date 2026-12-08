// Coordinator Barometer service worker: shows push notifications and opens the item when tapped.
const ICON = 'https://heguurvygjfodakutxvg.supabase.co/functions/v1/barometer/icon-192.png';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Barometer', body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    await self.registration.showNotification(d.title || 'Barometer', { body: d.body || '', tag: d.tag || undefined, icon: ICON, badge: ICON, data: { id: d.id, kind: d.kind } });
    try { if (d.badge && self.navigator.setAppBadge) await self.navigator.setAppBadge(d.badge); } catch (err) {}
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    cs.forEach((c) => c.postMessage({ type: 'push', d }));
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const id = e.notification.data && e.notification.data.id;
  const url = new URL('./' + (id ? '?item=' + id : ''), self.registration.scope).href;
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of cs) { if ('focus' in c) { await c.focus(); if (id) c.postMessage({ type: 'open', id }); c.postMessage({ type: 'push' }); return; } }
    await self.clients.openWindow(url);
  })());
});
