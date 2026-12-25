// Saves the start page and the tablet test on the tablet, so both open with no internet.
// It sits at the top of the site because it can only look after pages in its own folder and below.
// Phase 1 replaces it with the app's own version.
// SPDX-License-Identifier: GPL-3.0-only

const CACHE = "tablet-test-1";
const FILES = [
  "./", "index.html",
  "device-test/", "device-test/index.html", "device-test/voices.html", "device-test/style.css",
  "device-test/page.js", "device-test/voices.js", "device-test/result-code.js", "device-test/manifest.json",
  "device-test/icon-192.png", "device-test/icon-512.png",
  "device-test/audio/i-want-more.mp3", "device-test/audio/i-want-more.m4a", "device-test/audio/i-want-more.ogg", "device-test/audio/i-want-more.wav",
  "device-test/audio/alexa.mp3",
];

self.addEventListener("install", (event) => {
  const fresh = FILES.map((file) => new Request(file, { cache: "reload" }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(fresh)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  // Every page on this site shares the same storage, so only remove this test's own old copies.
  const isOld = (name) => name.startsWith("tablet-test-") && name !== CACHE;
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter(isOld).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});

async function savedCopy(request) {
  const saved = await caches.match(request, { ignoreSearch: true });
  if (saved) return saved;
  // Someone may type "/device-test" without the last slash.
  const withSlash = `${request.url}/`;
  return (await caches.match(withSlash)) ? Response.redirect(withSlash) : Response.error();
}

// Uses the newest copy when there's internet, and the saved copy when there isn't.
self.addEventListener("fetch", (event) => {
  if (event.request.method === "GET") event.respondWith(fetch(event.request).catch(() => savedCopy(event.request)));
});
