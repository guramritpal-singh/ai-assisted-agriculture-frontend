// Web Push only. No caching and no fetch handler: the app is not offline-capable, and pages must never be stale.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

const windows = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });

/** A path of this app, else the home page: never another site. */
function safePath(link) {
  if (typeof link !== 'string' || !/^\/(?![/\\])/.test(link)) return '/';
  const url = new URL(link, self.location.origin);
  return url.origin === self.location.origin ? url.pathname + url.search + url.hash : '/';
}

self.addEventListener('push', (event) => {
  let message;
  try { message = event.data.json(); } catch { return; }
  if (!message || typeof message.title !== 'string' || !message.title) return;
  event.waitUntil((async () => {
    // A signed-in tab being looked at already shows a pop-up (server-sent events). The login page does not.
    // Safari (iPhone, Mac) may cancel the subscription when a push shows nothing, so there it always shows.
    const apple = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent);
    const watching = !apple && (await windows()).some((w) =>
      w.focused && w.visibilityState === 'visible' && !new URL(w.url).pathname.startsWith('/login'));
    if (watching) return;
    await self.registration.showNotification(message.title, {
      body: typeof message.body === 'string' ? message.body : '',
      icon: '/icon-192.png',
      badge: '/badge-72.png',
      tag: message.id ? String(message.id) : undefined,
      data: { link: safePath(message.link) },
      lang: /[\u0A00-\u0A7F]/.test(message.title) ? 'pa' : 'en',
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const link = safePath(event.notification.data && event.notification.data.link);
  const target = new URL(link, self.location.origin).href;
  event.waitUntil((async () => {
    const all = await windows();
    const open = all.find((w) => w.url === target) || all.find((w) => w.focused) || all[0];
    if (open) {
      try {
        const focused = await open.focus();
        if (focused.url === target || await focused.navigate(target)) return;
      } catch { /* a window this worker does not control cannot be moved: open a new one */ }
    }
    await self.clients.openWindow(link);
  })());
});
