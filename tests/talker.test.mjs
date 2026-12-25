// Checks the talker's thinking: how buttons grow, what the message bar does, which voice speaks, and what happens to damaged settings.
import test from "node:test";
import assert from "node:assert/strict";
import { arrange, visibleAt } from "../js/layout.js";
import { MOST_WORDS, addWord, clearAll, emptyMessage, removeLast, speakAll } from "../js/message.js";
import { DEFAULTS, readSettings } from "../js/settings.js";
import { chooseSpeech } from "../js/speech.js";

const shape = (buttons) => arrange(buttons).map(({ top, left, height, width }) => [top, left, height, width]);

test("a button alone in its block fills the whole block", () => {
  assert.deepEqual(shape([{ row: 0, col: 1 }]), [[0, 0, 2, 2]]);
  assert.deepEqual(shape([{ row: 5, col: 6 }]), [[4, 6, 2, 2]]);
});

test("buttons share a block without overlapping", () => {
  assert.deepEqual(shape([{ row: 0, col: 0 }, { row: 0, col: 1 }]), [[0, 0, 2, 1], [0, 1, 2, 1]]);
  assert.deepEqual(shape([{ row: 0, col: 0 }, { row: 1, col: 0 }]), [[0, 0, 1, 2], [1, 0, 1, 2]]);
  assert.deepEqual(shape([{ row: 0, col: 0 }, { row: 1, col: 1 }]), [[0, 0, 2, 1], [0, 1, 2, 1]]);
  assert.deepEqual(shape([{ row: 0, col: 0 }, { row: 1, col: 0 }, { row: 0, col: 1 }]), [[0, 0, 1, 1], [1, 0, 1, 1], [0, 1, 2, 1]]);
});

test("a higher level only adds buttons", () => {
  const buttons = [{ level: 1 }, { level: 2 }, { level: 1 }];
  assert.equal(visibleAt(buttons, 1).length, 2);
  assert.equal(visibleAt(buttons, 2).length, 3);
});

const say = (message, ...words) => words.reduce(addWord, message);

test("words collect in order, and Erase and Clear work", () => {
  let message = say(emptyMessage, "I", "want", "more");
  assert.deepEqual(message.words, ["I", "want", "more"]);
  message = removeLast(message);
  assert.deepEqual(message.words, ["I", "want"]);
  assert.deepEqual(clearAll(message).words, []);
  assert.deepEqual(removeLast(emptyMessage).words, []);
});

test("after speaking, the message stays until the next word starts a new one", () => {
  const spoken = speakAll(say(emptyMessage, "want", "juice"));
  assert.deepEqual(spoken.words, ["want", "juice"]);
  assert.deepEqual(speakAll(spoken).words, ["want", "juice"]);
  assert.deepEqual(say(spoken, "more").words, ["more"]);
  assert.deepEqual(say(removeLast(spoken), "milk").words, ["want", "milk"]);
});

test("with nothing in the bar, Speak repeats the last message", () => {
  assert.deepEqual(speakAll(clearAll(speakAll(say(emptyMessage, "all done")))).words, ["all done"]);
  assert.deepEqual(speakAll(emptyMessage).words, []);
});

test("tapping for hours keeps only the newest words", () => {
  const message = say(emptyMessage, ...Array.from({ length: 500 }, (_, i) => i));
  assert.equal(message.words.length, MOST_WORDS);
  assert.equal(message.words[MOST_WORDS - 1], 499);
});

test("a message is never spoken in two different voices", () => {
  assert.equal(chooseSpeech([true, true], true), "clips");
  assert.equal(chooseSpeech([true, true], false), "clips");
  assert.equal(chooseSpeech([true, false], true), "tablet voice");
  assert.equal(chooseSpeech([true, false], false), "clips");
  assert.equal(chooseSpeech([false], false), "nothing");
});

test("missing or damaged settings never stop the app", () => {
  for (const text of [null, "", "{", "null", "[]", '"text"', '{"level":99,"voice":"nobody"}']) assert.deepEqual(readSettings(text), DEFAULTS, String(text));
  assert.deepEqual(readSettings('{"level":2,"voice":"voice-3"}'), { level: 2, voice: "voice-3" });
});
