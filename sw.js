// Keeps a complete copy of the app on the tablet, so it opens and speaks with no internet.
// SPDX-License-Identifier: GPL-3.0-only
//
// files.js lists every file with a fingerprint. A new version is only used once every file has arrived and matches,
// so a bad connection can never leave a tablet with half an app.

importScripts("files.js"); // sets VERSION and FILES

const NAME = "open-talker-";
const CACHE = NAME + VERSION;

async function save(cache, file, tries = 4) {
  if (await cache.match(file)) return;
  try {
    const response = await fetch(new Request(file, { cache: "no-cache", integrity: FILES[file] }));
    if (!response.ok) throw new Error(`${file}: ${response.status}`);
    await cache.put(file, response);
  } catch (error) {
    if (tries <= 1) throw error;
    await new Promise((done) => setTimeout(done, 1000));
    await save(cache, file, tries - 1);
  }
}

async function saveEverything() {
  const cache = await caches.open(CACHE);
  const waiting = Object.keys(FILES);
  const helper = async () => {
    while (waiting.length) await save(cache, waiting.pop());
  };
  await Promise.all(Array.from({ length: 8 }, helper));
}

self.addEventListener("install", (event) => event.waitUntil(saveEverything().then(() => self.skipWaiting())));

self.addEventListener("activate", (event) => {
  const isOld = (name) => (name.startsWith(NAME) || name.startsWith("tablet-test-")) && name !== CACHE;
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter(isOld).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});

async function answer(request) {
  const cache = await caches.open(CACHE);
  const address = new URL(request.url);
  address.search = "";
  address.hash = "";
  if (address.pathname.endsWith("/")) address.pathname += "index.html";
  const saved = await cache.match(address.href);
  if (saved) return saved;
  // Someone may type "/install" without the last slash.
  if (request.mode === "navigate" && (await cache.match(`${address.href}/index.html`))) return Response.redirect(`${address.href}/`);
  return fetch(request);
}

// The saved copy always comes first, so nothing waits for the internet.
self.addEventListener("fetch", (event) => {
  if (event.request.method === "GET" && new URL(event.request.url).origin === self.location.origin) event.respondWith(answer(event.request));
});
