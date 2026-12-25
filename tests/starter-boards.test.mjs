// Checks the starter boards: nothing ever moves, nothing overlaps, and every word has a picture and a clip in every voice.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { BOARDS, COLS, ROWS, YES_NO, allButtons, clipName } from "../js/starter-boards.js";
import { arrange, visibleAt } from "../js/layout.js";
import { LEVELS, VOICES } from "../js/settings.js";

const boards = Object.entries(BOARDS);

test("no starter word has moved from the place people learned", () => {
  const learned = JSON.parse(readFileSync("tests/fixtures/starter-places.json", "utf8"));
  const now = Object.fromEntries(boards.flatMap(([id, { buttons }]) => buttons.map(({ label, row, col }) => [`${id} > ${label}`, [row, col]])));
  for (const [word, place] of Object.entries(learned)) assert.deepEqual(now[word], place, `${word} moved or disappeared. Put it back.`);
  for (const word of Object.keys(now)) assert.ok(learned[word], `Add "${word}": ${JSON.stringify(now[word])} to tests/fixtures/starter-places.json, so it can never move.`);
});

test("every button is on the grid, and no two share a place", () => {
  for (const [id, { buttons }] of boards) {
    const places = buttons.map(({ row, col }) => `${row},${col}`);
    assert.equal(new Set(places).size, places.length, id);
    for (const { row, col, label } of buttons) assert.ok(row >= 0 && row < ROWS && col >= 0 && col < COLS, `${id} > ${label}`);
  }
});

test("at every level, buttons never overlap, and each one covers its own permanent place", () => {
  for (const [id, { buttons }] of boards) {
    for (const level of LEVELS) {
      const covered = new Map();
      for (const { button, top, left, height, width } of arrange(visibleAt(buttons, level))) {
        assert.ok(button.row >= top && button.row < top + height && button.col >= left && button.col < left + width, `${id} > ${button.label}`);
        for (let row = top; row < top + height; row++) {
          for (let col = left; col < left + width; col++) {
            assert.ok(row < ROWS && col < COLS && !covered.has(`${row},${col}`), `${id} > ${button.label} overlaps ${covered.get(`${row},${col}`)}`);
            covered.set(`${row},${col}`, button.label);
          }
        }
      }
    }
  }
});

test("the first level has at most 12 big buttons on a screen, and the second at most 24", () => {
  for (const [id, { buttons }] of boards) {
    const first = arrange(visibleAt(buttons, 1));
    assert.ok(first.length <= 12 && first.every(({ height, width }) => height === 2 && width === 2), id);
    assert.ok(visibleAt(buttons, 2).length <= 24, id);
  }
});

test("folders open real boards, and every board can be reached from Home", () => {
  const opened = boards.flatMap(([, { buttons }]) => buttons.filter(({ action }) => action === "folder").map(({ opens }) => opens));
  assert.deepEqual([...opened].sort(), Object.keys(BOARDS).filter((id) => id !== "home").sort());
});

test("each word lives in one place only, so the path to it is always the same", () => {
  const words = boards.flatMap(([, { buttons }]) => buttons.map(({ label }) => label));
  assert.deepEqual(words.filter((word, i) => words.indexOf(word) !== i), []);
});

test("the words every communicator needs are on the Home board", () => {
  const home = BOARDS.home.buttons.map(({ label }) => label);
  for (const word of ["I", "you", "want", "more", "stop", "help", "different", "not", "go", "like", "all done", "yes", "no", "hurt", "break"]) assert.ok(home.includes(word), word);
  assert.deepEqual(YES_NO.map(({ label }) => label), ["yes", "no", "maybe"]);
});

test("every button has its picture, and every word has a clip in every voice", () => {
  for (const { action, label, speak, picture } of allButtons()) {
    assert.ok(existsSync(picture), picture);
    if (action !== "word") continue;
    for (const voice of VOICES) {
      const clip = `audio/${voice}/${clipName(speak)}.mp3`;
      assert.ok(existsSync(clip) && statSync(clip).size > 1500, `${label}: ${clip}`);
    }
  }
});

test("two different words never share a clip name", () => {
  const words = [...new Set(allButtons().filter(({ action }) => action === "word").map(({ speak }) => speak))];
  assert.equal(new Set(words.map(clipName)).size, words.length);
  assert.equal(clipName("I don't know"), "i-dont-know");
});
