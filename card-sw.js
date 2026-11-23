/* Service worker for the digital business card (card.html).
   Scope is limited to /card*, so the main portfolio is never affected.
   Strategy: network first (always fresh), falling back to the cache when the
   network is slow or missing, so the card still opens at events with bad signal. */
const CACHE = "amjad-card-v3";
const CORE = [
  "card.html",
  "card-assets/card.css",
  "card-assets/card.js",
  "card-assets/qrcode.js",
  "card-assets/portrait.jpg",
  "card-assets/contact-photo.jpg",
  "card-assets/icon-192.png",
  "HD_logo_gold_V2.png",
];
const NETWORK_TIMEOUT = 3500;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(CORE.map((path) => new Request(path, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("amjad-card-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!sameOrigin && !isFont) return;
  if (sameOrigin && url.pathname.endsWith(".pdf")) return; // let the résumé download normally

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const network = fetch(request)
        .then((response) => {
          if (response && (response.ok || response.type === "opaque")) cache.put(request, response.clone());
          return response;
        })
        .catch(() => null);

      const fromCache = () =>
        cache.match(request, { ignoreSearch: request.mode === "navigate" }).then((hit) => hit || (request.mode === "navigate" ? cache.match("card.html") : undefined));

      const timeout = new Promise((resolve) => setTimeout(() => resolve("timeout"), NETWORK_TIMEOUT));
      const first = await Promise.race([network, timeout]);
      if (first && first !== "timeout") return first;

      const cached = await fromCache();
      if (cached) return cached;
      const late = await network;
      return late || Response.error();
    })(),
  );
});
