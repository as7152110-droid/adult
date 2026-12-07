const prefix = "phoenix-shell:" + self.registration.scope + ":";
const name = prefix + "b6ce17afaa38cf39";
const fromScope = (file) => new URL(file, self.registration.scope).href;
const index = fromScope("./index.html");
const pages = [self.registration.scope, index, ...["app.html"].map(fromScope)];
const assets = ["./adult-icon-192.png","./adult-icon-512.png","./app.html","./assets/Scanner-CPTO9Ko1.js","./assets/index-BUHc67Bk.css","./assets/index-a04w2ACr.js","./index.html","./manifest.webmanifest"].map(fromScope);
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(name).then((cache) => cache.addAll(assets)));
});
self.addEventListener("message", (event) => {
  if (event.data === "activate-release") event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys
    .filter((key) => key.startsWith(prefix) && key !== name)
    .map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const navigation = request.mode === "navigate" && pages.includes(url.origin + url.pathname);
  if (navigation) {
    event.respondWith((async () => {
      const response = await fetch(request, { signal: AbortSignal.timeout(4500) }).catch(() => undefined);
      if (response?.ok) return response;
      const cache = await caches.open(name);
      return await cache.match(index) ?? response ?? Response.error();
    })());
  } else if (assets.includes(request.url)) {
    event.respondWith(caches.open(name).then((cache) => cache.match(request, { ignoreVary: true }))
      .then((response) => response || fetch(request)));
  }
});
