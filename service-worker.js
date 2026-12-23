const CACHE_NAME = "wellmart-cache-v204";
const ASSETS = ["style.css","app.js","manifest.json","icon.svg?v=20261223z43","banner.jpg"];
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).catch(()=>{}));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => k !== CACHE_NAME ? caches.delete(k) : null))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE_NAME).then(c => c.put(e.request, copy)).catch(()=>{});
    return res;
  }).catch(() => caches.match(e.request)));
});
/* Push notifications (Web Push / FCM payloads) */
self.addEventListener("push", (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) { data = { notification: { body: e.data ? e.data.text() : "" } }; }
  const n = data.notification || {};
  const d = data.data || {};
  const title = n.title || d.title || "🔔 New Well Mart Order";
  const body = n.body || d.body || "A new customer order has arrived";
  e.waitUntil(self.registration.showNotification(title, {
    body: body,
    icon: "icon.svg?v=20261223z43",
    badge: "icon.svg?v=20261223z43",
    tag: d.orderId ? "wellmart-order-" + d.orderId : "wellmart-order",
    renotify: true,
    vibrate: [200, 100, 200, 100, 400],
    data: { url: d.url || "shop.html?admin=1" }
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "shop.html?admin=1";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) { if ("focus" in c) { c.navigate(url).catch(()=>{}); return c.focus(); } }
    return clients.openWindow(url);
  }));
});
