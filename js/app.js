// Puts the talker on the screen: the boards, the message bar, and the page for grown-ups.
// SPDX-License-Identifier: GPL-3.0-only

import { BOARDS, YES_NO, allButtons } from "./starter-boards.js";
import { arrange, visibleAt } from "./layout.js";
import { addWord, clearAll, emptyMessage, removeLast, speakAll } from "./message.js";
import { loadSettings, saveSettings } from "./settings.js";
import { createSpeaker } from "./speech.js";

const SLIP = 24; // a finger can slide this far off a button and it still counts
const BOUNCE = 250; // a second tap on the same button this soon is a bounce, not a new tap
const RESTING = 1000; // a finger that stays down this long while another one taps is a resting hand
const HOLD = 3000; // how long to hold the corner button to open the grown-ups page

const find = (id) => document.getElementById(id);
const talker = find("talker");
const board = find("board");
const strip = find("words");
const grownups = find("grownups");

const settings = loadSettings();
const speaker = createSpeaker(settings.voice);
const screens = new Map(); // each board is built once, then kept, so it opens instantly
let current = "home";
let trail = []; // the boards to go back to
let message = emptyMessage;

// ---------- taps ----------

let lastLift = -Infinity;
let lastTap = -Infinity;

// Buttons work when the finger lifts, even if it slid a little or another finger is resting on the screen.
function onPress(element, action) {
  let pressedAt;
  let lastAction = -Infinity;
  const letGo = () => element.classList.remove("pressed");
  const act = (time) => {
    if (time - lastAction < BOUNCE) return;
    lastAction = lastTap = time;
    action();
  };
  element.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    pressedAt = event.timeStamp;
    element.classList.add("pressed");
  });
  element.addEventListener("pointercancel", letGo);
  element.addEventListener("pointerleave", letGo);
  element.addEventListener("pointerup", (event) => {
    const wasPressed = element.classList.contains("pressed");
    letGo();
    lastLift = event.timeStamp;
    const box = element.getBoundingClientRect();
    const near = event.clientX > box.left - SLIP && event.clientX < box.right + SLIP && event.clientY > box.top - SLIP && event.clientY < box.bottom + SLIP;
    const wasResting = event.timeStamp - pressedAt > RESTING && lastTap > pressedAt;
    if (wasPressed && near && !wasResting) act(event.timeStamp);
  });
  // Screen readers, switches and keyboards only send a click. After a finger lifts, the browser sends a click too,
  // and by then a different board may be under it, so that one is ignored.
  element.addEventListener("click", (event) => {
    if (event.timeStamp - lastLift > 700) act(event.timeStamp);
  });
}

// ---------- boards ----------

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function picture(source) {
  const image = make("img");
  image.src = encodeURI(source);
  image.alt = "";
  image.draggable = false;
  return image;
}

function makeTile(button) {
  const tile = make("button", `tile ${button.type}`);
  tile.type = "button";
  const face = make("span", "face");
  face.append(picture(button.picture), make("span", "label", button.label));
  tile.append(face);
  onPress(tile, () => (button.action === "folder" ? openBoard(button.opens) : tapWord(button, tile)));
  return tile;
}

function buildScreen(id) {
  const screen = make("div", id === "yes-no" ? "screen huge" : `screen level-${settings.level}`);
  if (id === "yes-no") {
    screen.append(...YES_NO.map(makeTile));
    return screen;
  }
  for (const { button, top, left, height, width } of arrange(visibleAt(BOARDS[id].buttons, settings.level))) {
    const tile = makeTile(button);
    tile.style.gridArea = `${top + 1} / ${left + 1} / span ${height} / span ${width}`;
    screen.append(tile);
  }
  return screen;
}

// Shrinks a label only when one of its words is too wide for its button.
function fitLabels() {
  const labels = [...board.querySelectorAll(".tile .label")];
  for (const label of labels) label.style.fontSize = "";
  const sizes = labels.map((label) => [label, label.scrollWidth, label.clientWidth, parseFloat(getComputedStyle(label).fontSize)]);
  for (const [label, needs, has, size] of sizes) {
    if (needs > has) label.style.fontSize = `${Math.floor((size * (has - 8)) / (needs - 4))}px`; // leaves the 4 px of space on each side
  }
}

function showBoard(id) {
  current = id;
  if (!screens.has(id)) screens.set(id, buildScreen(id));
  const old = board.firstElementChild;
  if (old) old.remove();
  board.append(screens.get(id));
  board.setAttribute("aria-label", id === "yes-no" ? "Yes, no, maybe" : BOARDS[id].name);
  fitLabels();
  find("back").classList.toggle("resting", trail.length === 0);
  find("home").classList.toggle("resting", id === "home");
}

function openBoard(id) {
  if (id === current) return;
  trail.push(current);
  showBoard(id);
}

function goHome() {
  trail = [];
  showBoard("home");
}

function goBack() {
  if (trail.length) showBoard(trail.pop());
}

// ---------- the message bar ----------

function showMessage() {
  strip.textContent = "";
  for (const { label, picture: source } of message.words) {
    const chip = make("span", "chip");
    chip.append(picture(source), make("b", "", label));
    strip.append(chip);
  }
  strip.scrollLeft = strip.scrollWidth;
  const text = message.words.map(({ label }) => label).join(" ");
  find("message").setAttribute("aria-label", text ? `Message: ${text}. Tap to speak it.` : "Message: empty");
}

function light(element, on) {
  if (element) element.classList.toggle("saying", on);
}

function tapWord(button, tile) {
  message = addWord(message, button);
  speaker.say([button.speak], (i) => light(tile, i === 0));
  showMessage();
}

function speakMessage() {
  message = speakAll(message);
  showMessage();
  if (!message.words.length) return;
  const chips = [...strip.children];
  speaker.say(message.words.map(({ speak }) => speak), (i) => {
    chips.forEach((chip, n) => light(chip, n === i));
    if (chips[i]) chips[i].scrollIntoView({ block: "nearest", inline: "nearest" });
  });
}

// ---------- the page for grown-ups ----------

const inAndroidApp = Boolean(window.NativeVoice);

function mark(name, value) {
  for (const choice of grownups.querySelectorAll(`[data-${name}]`)) {
    choice.setAttribute("aria-pressed", String(choice.dataset[name] === String(value)));
  }
}

function change(name, value) {
  settings[name] = value;
  saveSettings(settings);
  mark(name, value);
}

async function showOffline() {
  const saved = inAndroidApp || Boolean((await navigator.serviceWorker?.getRegistration())?.active);
  find("offline").textContent = saved
    ? "Yes. Everything is saved on this tablet."
    : "Not yet. Keep this page open for a minute with the internet on, then look here again.";
}

async function showVersion() {
  const list = await fetch("files.js").then((response) => response.text()).catch(() => "");
  find("version").textContent = `Version ${list.match(/VERSION = "(\w+)"/)?.[1] ?? "unknown"}`;
}

function openGrownups() {
  talker.hidden = true;
  grownups.hidden = false;
  grownups.scrollTop = 0;
  showOffline();
  showVersion();
  find("done").focus();
}

function closeGrownups() {
  grownups.hidden = true;
  talker.hidden = false;
  goHome();
}

function setUpGrownups() {
  let holding;
  const corner = find("corner");
  corner.addEventListener("pointerdown", () => {
    clearTimeout(holding);
    holding = setTimeout(openGrownups, HOLD);
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) corner.addEventListener(type, () => clearTimeout(holding));
  corner.addEventListener("click", (event) => {
    if (event.detail === 0) openGrownups(); // a screen reader or keyboard can't hold
  });

  for (const choice of grownups.querySelectorAll("[data-level]")) {
    choice.addEventListener("click", () => {
      change("level", Number(choice.dataset.level));
      screens.clear();
    });
  }
  for (const choice of grownups.querySelectorAll("[data-voice]")) {
    choice.addEventListener("click", () => {
      change("voice", choice.dataset.voice);
      speaker.setVoice(settings.voice);
      speaker.say(["I", "want", "more"]);
      prepareWords();
    });
  }
  mark("level", settings.level);
  mark("voice", settings.voice);
  find("done").addEventListener("click", closeGrownups);
}

// ---------- start ----------

const wordsOn = (buttons) => buttons.filter(({ action }) => action === "word").map(({ speak }) => speak);

// Loads the Home words first, then everything else, so every later tap is instant.
async function prepareWords() {
  await speaker.prepare(wordsOn(visibleAt(BOARDS.home.buttons, settings.level)));
  await speaker.prepare([...new Set(wordsOn(allButtons()))]);
}

function keepOfflineCopy() {
  if (inAndroidApp || !("serviceWorker" in navigator)) return;
  const hadCopy = Boolean(navigator.serviceWorker.controller);
  let updated = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { updated = hadCopy; });
  // A new version starts only while the app is out of sight, so nothing changes under someone's finger.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && updated) location.reload();
  });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
  navigator.storage?.persist?.().catch(() => {}); // asks the browser never to clear the saved copy by itself
}

onPress(find("home"), goHome);
onPress(find("back"), goBack);
onPress(find("yes-no"), () => openBoard("yes-no"));
onPress(find("message"), () => { if (message.words.length) speakMessage(); }); // an empty bar stays quiet; only Speak repeats the last message
onPress(find("speak"), speakMessage);
onPress(find("erase"), () => { message = removeLast(message); showMessage(); });
onPress(find("clear"), () => { message = clearAll(message); showMessage(); });
setUpGrownups();

// The browser only allows sound after a touch, so wake the sound on any touch at all.
for (const type of ["pointerup", "touchend", "click", "keydown"]) addEventListener(type, speaker.wake, { capture: true, passive: true });
document.addEventListener("visibilitychange", () => (document.hidden ? speaker.rest() : speaker.wake()));
addEventListener("contextmenu", (event) => event.preventDefault());
addEventListener("resize", fitLabels);

showBoard("home");
showMessage();
prepareWords().then(keepOfflineCopy); // the words come first, then the rest of the offline copy
