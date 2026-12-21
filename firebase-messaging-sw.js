/* FCM background handler. Active once a VAPID key + sending server exist. */
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");
firebase.initializeApp({
  apiKey: "AIzaSyDQjoUeDuHPZ6l9zrqCqiqEySB4YEDWgMA",
  authDomain: "wellmart-dffbf.firebaseapp.com",
  projectId: "wellmart-dffbf",
  storageBucket: "wellmart-dffbf.firebasestorage.app",
  messagingSenderId: "995388994039",
  appId: "1:995388994039:web:8c3705dac324fe3ecc3ef2"
});
const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload) => {
  const n = payload.notification || {};
  const d = payload.data || {};
  self.registration.showNotification(n.title || d.title || "🔔 New Well Mart Order", {
    body: n.body || d.body || "A new customer order has arrived",
    icon: "icon-192.png",
    badge: "icon-192.png",
    tag: d.orderId ? "wellmart-order-" + d.orderId : "wellmart-order",
    renotify: true,
    vibrate: [200, 100, 200, 100, 400],
    data: { url: d.url || "shop.html?admin=1" }
  });
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "shop.html?admin=1";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) { if ("focus" in c) { c.navigate(url).catch(()=>{}); return c.focus(); } }
    return clients.openWindow(url);
  }));
});
