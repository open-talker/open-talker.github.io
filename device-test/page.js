// The tablet test page: runs the checks, asks what you heard, then shows a short code to send back.
// SPDX-License-Identifier: GPL-3.0-only

import { CHROMIUM_BASE, FORMATS, MODELS, describe, encode } from "./result-code.js";

const app = document.querySelector("#app");
const nativeVoice = window.NativeVoice; // only there inside the Android app
const audio = new AudioContext();
const clips = new Map();
const values = {};
let modelName = "";
let installPrompt;

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  values.install = 1;
});

// ---------- small helpers ----------

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const within = (ms, promise, otherwise) => Promise.race([promise, sleep(ms).then(() => otherwise)]);

function el(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(label, onTap, className = "") {
  const element = el("button", label, className);
  element.addEventListener("click", onTap);
  return element;
}

function show(title, ...parts) {
  const heading = el("h1", title);
  heading.tabIndex = -1;
  app.textContent = "";
  app.append(heading, ...parts);
  heading.focus();
  window.scrollTo(0, 0);
}

function choices(options, inARow = false) {
  const box = el("div", "", inARow ? "row" : "");
  const picked = new Promise((done) => {
    for (const [label, value] of options) box.append(button(label, () => done(value)));
  });
  return { box, picked };
}

// ---------- automatic checks (each one gives up after a few seconds, so the page never gets stuck) ----------

async function readDevice() {
  const agent = navigator.userAgent;
  const extra = await within(2000, navigator.userAgentData?.getHighEntropyValues?.(["model", "platformVersion"]).catch(() => null), null);
  const fromAgent = agent.match(/Android[^;)]*; ([^;)]+?)(?: Build\/[^;)]*)?[;)]/)?.[1];
  modelName = agent.match(/\bKF[A-Z]{3,6}\b/)?.[0] ?? (extra?.model || fromAgent || "");
  const isAndroid = /Android/.test(agent);
  values.model = isAndroid ? Math.max(0, MODELS.findIndex(({ codes }) => codes?.test(modelName))) : MODELS.length - 1;
  values.android = isAndroid ? Math.min(31, parseInt(extra?.platformVersion || agent.match(/Android (\d+)/)?.[1], 10) || 0) : 0;
  values.chromium = Math.min(127, Math.max(0, Number(agent.match(/Chrome\/(\d+)/)?.[1] ?? 0) - CHROMIUM_BASE));
}

async function loadClip(file) {
  const response = await fetch(`audio/${file}`);
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  clips.set(file, await audio.decodeAudioData(await response.arrayBuffer()));
}

async function checkClips() {
  const loaded = await Promise.all(FORMATS.map((format) => within(10000, loadClip(`i-want-more.${format}`).then(() => true, () => false), false)));
  values.clips = loaded.reduce((total, works, i) => total + (works ? 1 << i : 0), 0);
  await within(10000, loadClip("alexa.mp3").catch(() => {}));
}

async function checkBrowserVoice() {
  values.browserVoice = 0;
  if (!("speechSynthesis" in window)) return;
  const listed = () => speechSynthesis.getVoices().length > 0;
  if (!listed()) await within(3000, new Promise((done) => speechSynthesis.addEventListener("voiceschanged", done, { once: true })));
  values.browserVoice = listed() ? 2 : 1;
}

function readAppVoice() {
  if (!nativeVoice) return null;
  const state = JSON.parse(nativeVoice.state());
  values.appVoice = Math.max(values.appVoice ?? 0, state.ready ? 2 : 1);
  values.appVoiceList = state.voices > 0 ? 1 : 0;
  return state;
}

async function checkOffline() {
  if (nativeVoice) {
    values.offline = JSON.parse(nativeVoice.state()).online ? 2 : 3; // the app carries every file inside it
    return;
  }
  values.offline = 0;
  if (!("serviceWorker" in navigator)) return;
  values.offline = 1; // stays at "saving failed" unless a complete copy arrives
  const saved = await within(60000, navigator.serviceWorker.ready.then(() => caches.match("audio/i-want-more.mp3")).catch(() => null));
  if (saved) values.offline = !navigator.onLine && navigator.serviceWorker.controller ? 3 : 2;
}

// Starts saving a copy of the whole app right away, so it's usually done by the time the questions are.
function startSaving() {
  if (nativeVoice || !("serviceWorker" in navigator) || !navigator.onLine) return;
  navigator.serviceWorker.register("../sw.js", { updateViaCache: "none" }).catch(() => {});
}

async function checkPromises() {
  values.persist = 0;
  if (navigator.storage?.persist) values.persist = (await within(5000, navigator.storage.persist().catch(() => false), false)) ? 2 : 1;
  values.passkey = 0;
  if (window.PublicKeyCredential) {
    const builtIn = await within(5000, PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false), false);
    values.passkey = builtIn ? 2 : 1;
  }
}

// ---------- saved results, one set per place (this also tests storage, using a small file like a photo) ----------

function database() {
  return new Promise((done, fail) => {
    const opening = indexedDB.open("device-test", 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore("runs", { keyPath: "place" });
    opening.onsuccess = () => done(opening.result);
    opening.onerror = () => fail(opening.error);
  });
}

async function store(mode, action) {
  const db = await database();
  try {
    return await new Promise((done, fail) => {
      const change = db.transaction("runs", mode);
      const request = action(change.objectStore("runs"));
      change.oncomplete = () => done(request.result);
      change.onerror = change.onabort = () => fail(change.error);
    });
  } finally {
    db.close();
  }
}

async function readSaved(place) {
  const saved = await store("readonly", (runs) => runs.get(place));
  return saved && (await saved.file.text()) === "a small test file" ? saved.answers : null;
}

async function save() {
  const { clipHeard, wake, speed, browserVoice, appVoice, voiceHeard, alexa } = values;
  try {
    await store("readwrite", (runs) =>
      runs.put({ place: values.place, answers: { clipHeard, wake, speed, browserVoice, appVoice, voiceHeard, alexa }, file: new Blob(["a small test file"]) }));
    if (await readSaved(values.place)) values.storage = Math.max(values.storage ?? 0, 1);
  } catch {
    values.storage = 0;
  }
}

// ---------- playing sounds ----------

async function playClip(file, tap) {
  const asleep = audio.state !== "running";
  if (asleep) await audio.resume();
  const sound = audio.createBufferSource();
  sound.buffer = clips.get(file);
  sound.connect(audio.destination);
  sound.start();
  const reaction = performance.now() - tap.timeStamp;
  await sleep(300); // the browser only knows its own output delay once sound is playing
  return { asleep, delay: reaction + 1000 * (audio.outputLatency || audio.baseLatency || 0) };
}

const workingClip = () => FORMATS.map((format) => `i-want-more.${format}`).find((file) => clips.has(file));

const TEST_LINE = "This is the tablet's own voice.";

function sayInBrowser() {
  return within(5000, new Promise((done) => {
    const speech = new SpeechSynthesisUtterance(TEST_LINE);
    speech.lang = "en-US";
    speech.onstart = () => done(true);
    speech.onerror = () => done(false);
    speechSynthesis.cancel();
    speechSynthesis.speak(speech);
  }), false);
}

function sayInApp() {
  return within(5000, new Promise((done) => {
    window.addEventListener("nativevoice", (event) => done(event.detail === "start"), { once: true });
    nativeVoice.say(TEST_LINE);
  }), false);
}

// ---------- the steps ----------

async function askPlace() {
  const { box, picked } = choices(nativeVoice
    ? [["In a normal profile", 5], ["In an Amazon Kids profile", 6]]
    : [["In Silk, the tablet's web browser", 1], ["From the icon on the home screen", 2], ["In an Amazon Kids profile", 3], ["In Amazon's Web App Tester", 4], ["In Chrome or another browser", 7]]);
  const before = nativeVoice
    ? "Before you start, turn on airplane mode and turn the volume up. This app has to talk without internet. Then pick where you opened it."
    : "This takes about two minutes. Turn the volume up, then pick where you opened this page.";
  show("Tablet test", el("p", before), box);
  return picked;
}

// "play" makes the sound. It can return a hint, such as "tap again", to hold back the question.
async function askHeard(title, text, label, play) {
  const answer = choices([["Yes, I heard it", 1], ["No sound", 2]], true);
  const question = el("div");
  question.hidden = true;
  question.append(el("h2", "Did you hear it?"), answer.box);
  const hint = el("h2");
  const tapToPlay = button(label, async (tap) => {
    hint.textContent = (await play(tap)) ?? "";
    question.hidden = hint.textContent !== "";
  }, "main");
  show(title, el("p", text), tapToPlay, hint, question);
  return answer.picked;
}

async function soundStep() {
  const file = workingClip();
  if (!file) return;
  if (audio.state === "running") await audio.suspend(); // so the first tap always shows how long the audio takes to wake up
  let taps = 0;
  values.clipHeard = await askHeard("1. Recorded voice", "Tap the button. You should hear \"I want more.\"", "I want more", async (tap) => {
    const { asleep, delay } = await playClip(file, tap);
    if (asleep) values.wake = 1 + [100, 200, 400, 800].filter((limit) => delay >= limit).length;
    else values.speed = Math.min(15, Math.max(1, Math.ceil(delay / 20)));
    taps += 1;
    return taps < 2 ? "Now tap it one more time." : undefined;
  });
}

async function voiceStep() {
  readAppVoice();
  const canTry = nativeVoice ? values.appVoice >= 2 : values.browserVoice >= 1;
  if (!canTry) {
    const next = choices([["Next", true]]);
    show("2. The tablet's own voice", el("p", "There's no built-in voice here. That's fine. The app is planned to work without one, and it's good to know."), next.box);
    await next.picked;
    return;
  }
  values.voiceHeard = await askHeard("2. The tablet's own voice", `Tap the button. The tablet should say "${TEST_LINE}"`, "Use the tablet's voice", async () => {
    const started = nativeVoice ? await sayInApp() : await sayInBrowser();
    if (started) values[nativeVoice ? "appVoice" : "browserVoice"] = 3;
  });
}

async function alexaStep() {
  if (!clips.has("alexa.mp3")) return;
  const answer = choices([["This tablet answered", 1], ["A different Alexa device answered", 2], ["Nothing answered", 3], ["Skip this one", 0]]);
  show("3. Does \"Alexa\" wake the tablet?",
    el("p", "Tap the button and wait about 5 seconds. The page will ask Alexa for the time."),
    button("Say \"Alexa, what time is it?\"", (tap) => playClip("alexa.mp3", tap), "main"),
    el("h2", "What happened?"), answer.box);
  values.alexa = await answer.picked;
}

function showResults() {
  const inApp = Boolean(nativeVoice);
  const code = el("section", "", "card");
  code.append(el("h2", "Your code"), el("p", encode(values), "code"), el("p", "Type this code into your reply, or send a photo of this screen.", "quiet"));

  const parts = [code];
  if (values.offline === 2) {
    const next = el("section", "", "card");
    const steps = el("ol");
    const list = inApp
      ? ["Turn on airplane mode.", "Tap \"Run the test again\" below.", "Send the new code instead of this one."]
      : ["Turn on airplane mode.", "Close this page completely.", "Open it again the same way, and pick the same place.", "Send the new code instead of this one."];
    for (const step of list) steps.append(el("li", step));
    next.append(el("h2", "One more thing: try it with no internet"), steps);
    parts.push(next);
  } else if (values.offline === 3) {
    const done = el("section", "", "card good");
    done.append(el("h2", "It works with no internet"), el("p", "This is the final code for this place. You can turn airplane mode off again."));
    parts.push(done);
  }

  if (workingClip()) parts.push(button("Play \"I want more\" again", (tap) => playClip(workingClip(), tap)));
  if (installPrompt) parts.push(button("Add this page to the home screen", () => installPrompt.prompt()));
  parts.push(button("Run the test again", async () => {
    await questions();
    showResults();
  }));
  const back = el("a", "Go to the talker", "button");
  back.href = "../index.html";
  parts.push(back);

  const table = el("table");
  for (const { name, label, text } of describe(values)) {
    if (name === "place" || (inApp ? name === "browserVoice" : name.startsWith("appVoice"))) continue;
    const row = el("tr");
    row.append(el("th", label), el("td", name === "model" && modelName ? `${text} (${modelName})` : text));
    table.append(row);
  }
  const details = el("section", "", "card");
  details.append(el("h2", "What we found"), table);
  parts.push(details);
  show("Results", ...parts);
}

async function questions() {
  await soundStep();
  await voiceStep();
  await alexaStep();
  show("One moment", el("p", "Saving a copy on this tablet."));
  await checkOffline();
  await save();
}

async function start() {
  values.standalone = ["standalone", "fullscreen", "minimal-ui"].some((mode) => matchMedia(`(display-mode: ${mode})`).matches) ? 1 : 0;
  startSaving();
  const checks = Promise.allSettled([readDevice(), checkClips(), checkBrowserVoice(), checkPromises()]);
  values.place = await askPlace();
  show("One moment", el("p", "Checking this tablet."));
  await checks;
  const saved = await readSaved(values.place).catch(() => null);
  if (saved) {
    values.storage = 2;
    Object.assign(values, saved);
    await checkOffline();
  } else {
    await questions();
  }
  showResults();
}

start().catch((error) => {
  show("The test stopped early", el("p", "Take a photo of this screen and send it back. That's a useful result too."), el("p", String(error?.stack ?? error), "quiet"));
});
