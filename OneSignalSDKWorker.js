/* iPhone ouvre souvent l'appli sans suivre l'adresse de la notification touchée : on la note ici, et la page la relit en s'affichant. */
/* Sans connexion : la page d'accueil gardée sur le téléphone s'ouvre, avec le dernier programme vu. */
const GARDE = ["/", "/icon-192.png", "/scene.html"], garde = () => caches.open("ct-hl");
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(garde().then(c => c.addAll(GARDE)).catch(() => {})); });
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url), k = u.pathname === "/index.html" ? "/" : u.pathname;
  if (q.method !== "GET" || u.origin !== self.location.origin || !GARDE.includes(k)) return;
  const reseau = fetch(q).then(r => { if (r.ok) { const x = r.clone(); garde().then(c => c.put(k, x)).catch(() => {}); } return r; });
  const secours = () => garde().then(c => c.match(k));
  e.respondWith(Promise.race([reseau, new Promise((_, non) => setTimeout(non, 5000))]).catch(() => secours().then(r => r || reseau)));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("notificationclick", e => {
  let u = null;
  try { u = JSON.stringify(e.notification.data || "").match(/https:\/\/chatrtone-live\.github\.io\/\?a=[^"\\\s]{1,200}/); } catch (x) {}
  if (u) e.waitUntil(caches.open("ct-clic").then(c => c.put("/ct-clic", new Response(JSON.stringify({ u: u[0], t: Date.now() })))).catch(() => {}));
});
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
