// Lays out every board for printing, with each word in the same place as on the screen.
// SPDX-License-Identifier: GPL-3.0-only

import { BOARDS, YES_NO } from "../js/starter-boards.js";
import { arrange, visibleAt } from "../js/layout.js";
import { loadSettings } from "../js/settings.js";

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function makeTile({ type, label, picture }) {
  const tile = make("div", `tile ${type}`);
  const image = make("img");
  image.src = encodeURI(`../${picture}`);
  image.alt = "";
  const face = make("span", "face");
  face.append(image, make("span", "label", label));
  tile.append(face);
  return tile;
}

function makeSheet(name, screen) {
  const sheet = make("section", "sheet");
  sheet.append(make("h2", "", name), screen, make("p", "", "Open Talker. Pictures: Mulberry Symbols by Steve Lee, and OpenMoji. Both CC BY-SA 4.0."));
  return sheet;
}

function boardSheet({ name, buttons }, level) {
  const screen = make("div", `screen level-${level}`);
  for (const { button, top, left, height, width } of arrange(visibleAt(buttons, level))) {
    const tile = makeTile(button);
    tile.style.gridArea = `${top + 1} / ${left + 1} / span ${height} / span ${width}`;
    screen.append(tile);
  }
  return makeSheet(name, screen);
}

function show(level) {
  for (const choice of document.querySelectorAll("[data-level]")) choice.setAttribute("aria-pressed", String(choice.dataset.level === String(level)));
  const yesNo = make("div", "screen huge");
  yesNo.append(...YES_NO.map(makeTile));
  // Only the folders this level can open, in the order they appear on Home.
  const folders = visibleAt(BOARDS.home.buttons, level).filter(({ action }) => action === "folder").map(({ opens }) => BOARDS[opens]);
  const sheets = document.getElementById("sheets");
  sheets.textContent = "";
  sheets.append(boardSheet(BOARDS.home, level), makeSheet("Yes / No", yesNo), ...folders.map((board) => boardSheet(board, level)));
}

for (const choice of document.querySelectorAll("[data-level]")) choice.addEventListener("click", () => show(Number(choice.dataset.level)));
document.getElementById("print").addEventListener("click", () => window.print());
show(loadSettings().level);
