// Checks the speech engine with a pretend sound system: words are never cut short, never overlap, and never play late.
import test from "node:test";
import assert from "node:assert/strict";
import { createSpeaker } from "../js/speech.js";

const tick = () => new Promise((done) => setTimeout(done, 5));

function pretendTablet({ slowFile } = {}) {
  const contexts = [];
  const sounds = []; // every clip that was started, in order
  let release;
  const held = new Promise((done) => { release = done; });
  globalThis.window = {};
  globalThis.AudioContext = class {
    state = "suspended";
    currentTime = 0;
    destination = {};
    constructor() { contexts.push(this); }
    async resume() { this.state = "running"; }
    async suspend() { this.state = "suspended"; }
    async close() { this.state = "closed"; }
    async decodeAudioData(file) { return { duration: 0.5, name: file }; }
    createGain() { return { gain: { setTargetAtTime() {} }, connect() {} }; }
    createBufferSource() {
      const sound = { connect() {}, start: (at) => { sound.at = at; sounds.push(sound); }, stop: () => { sound.stopped = true; } };
      return sound;
    }
  };
  globalThis.fetch = async (address) => {
    if (slowFile && address.includes(slowFile)) await held;
    return { ok: !address.includes("missing"), status: 404, arrayBuffer: async () => address };
  };
  return { contexts, sounds, release };
}

test("a word lasts as long as its sound, however late the tablet starts it", async () => {
  const { sounds } = pretendTablet();
  const heard = [];
  await createSpeaker("voice-1").say(["want"], (i) => heard.push(i));
  await new Promise((done) => setTimeout(done, 700)); // longer than the clip, but the sound hasn't finished yet
  assert.deepEqual(heard, [0]);
  assert.ok(!sounds[0].stopped, "the word was cut short");
  sounds[0].onended();
  assert.deepEqual(heard, [0, -1]);
});

test("a message plays its words in order, without overlapping", async () => {
  const { sounds } = pretendTablet();
  const heard = [];
  await createSpeaker("voice-1").say(["I", "want", "more"], (i) => heard.push(i));
  assert.equal(sounds.length, 3);
  assert.ok(sounds[1].at >= sounds[0].at + 0.5 && sounds[2].at >= sounds[1].at + 0.5);
  for (const sound of sounds) sound.onended();
  assert.deepEqual(heard, [0, 1, 2, -1]);
});

test("a new tap stops the older word, and the older word can't change the screen anymore", async () => {
  const { sounds } = pretendTablet();
  const speaker = createSpeaker("voice-1");
  const first = [];
  const second = [];
  await speaker.say(["want"], (i) => first.push(i));
  await speaker.say(["go"], (i) => second.push(i));
  assert.ok(sounds[0].stopped);
  sounds[0].onended();
  assert.deepEqual(first, [0, -1]);
  assert.deepEqual(second, [0]);
});

test("a word that loads slowly doesn't speak after a newer tap", async () => {
  const { sounds, release } = pretendTablet({ slowFile: "want" });
  const speaker = createSpeaker("voice-1");
  const slow = speaker.say(["want"]);
  await tick();
  await speaker.say(["go"]);
  release();
  await slow;
  assert.equal(sounds.length, 1);
  assert.ok(sounds[0]);
});

test("nothing is left to say after the screen turns off", async () => {
  const { sounds, release } = pretendTablet({ slowFile: "want" });
  const speaker = createSpeaker("voice-1");
  const slow = speaker.say(["want"]);
  await tick();
  speaker.rest();
  release();
  await slow;
  assert.equal(sounds.length, 0);
});

test("if the tablet's sound is stuck, the app starts it again and says the word", async (t) => {
  const { contexts, sounds } = pretendTablet();
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let now = 0;
  t.mock.method(performance, "now", () => now);
  const speaker = createSpeaker("voice-1");
  await speaker.say(["want"]); // the pretend clock never moves, so this one is stuck
  now = 3100;
  t.mock.timers.tick(3100);
  await new Promise((done) => setImmediate(done));
  assert.equal(contexts.length, 2, "no new sound system was made");
  assert.equal(contexts[0].state, "closed");
  assert.equal(sounds.length, 2, "the word wasn't repeated");
});

test("when a clip is missing, the tablet's own voice says the whole message", async () => {
  const { sounds } = pretendTablet();
  const said = [];
  window.NativeVoice = { state: () => '{"ready":true}', say: (text) => said.push(text) };
  await createSpeaker("voice-1").say(["want", "missing word"]);
  assert.deepEqual(said, ["want missing word"]);
  assert.equal(sounds.length, 0);
});

test("when a clip is missing and the tablet has no voice, the other words still speak", async () => {
  const { sounds } = pretendTablet();
  await createSpeaker("voice-1").say(["want", "missing word"]);
  assert.equal(sounds.length, 1);
});
