// Speaks words. Each word has a clip in every built-in voice, so speech works with no internet and no tablet voice.
// SPDX-License-Identifier: GPL-3.0-only

import { clipName } from "./starter-boards.js";

const GAP = 0.04; // seconds between words in a message
const CLIP_WAIT = 1500; // how long a tap waits for a clip that's still loading
const STUCK_AFTER = 3000; // how long the sound can stay stopped before the app starts it again

// Never mixes two voices in one message: all clips, or else all in the tablet's own voice.
export function chooseSpeech(hasClip, tabletVoiceWorks) {
  if (hasClip.length && hasClip.every(Boolean)) return "clips";
  if (tabletVoiceWorks) return "tablet voice";
  return hasClip.some(Boolean) ? "clips" : "nothing";
}

const within = (ms, promise, otherwise) => Promise.race([promise, new Promise((done) => setTimeout(() => done(otherwise), ms))]);

// The voice that comes with the tablet, if this app is allowed to use it.
function tabletVoice() {
  if (window.NativeVoice) {
    return JSON.parse(window.NativeVoice.state()).ready ? (text) => window.NativeVoice.say(text) : null;
  }
  if (!("speechSynthesis" in window) || !speechSynthesis.getVoices().length) return null;
  return (text) => {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  };
}

export function createSpeaker(startVoice) {
  let voice = startVoice;
  let context;
  let turn = 0; // goes up each time something new is said, so older speech knows to stop
  let playing = [];
  let stopped = () => {}; // tells the screen that the current speech ended, even if it was cut short
  let watch;
  let lastTap = { clock: -1, at: 0 };
  const ready = new Map(); // clips that can play right now
  const loading = new Map();

  // The tablet turns its sound off to save power, and turning it on takes a moment. So this runs as early as possible.
  function wake() {
    if (!context || context.state === "closed") context = new AudioContext({ latencyHint: "interactive" });
    if (context.state !== "running") context.resume().catch(() => {});
  }

  // Some tablets lose their sound after sleeping. If the audio clock hasn't moved since an earlier tap, throw it away,
  // and wake() makes a fresh one.
  function dropIfStuck() {
    const stuck = Boolean(context) && context.currentTime === lastTap.clock && performance.now() - lastTap.at > STUCK_AFTER;
    if (stuck) {
      context.close().catch(() => {});
      context = undefined;
      playing = [];
    }
    return stuck;
  }

  function load(file) {
    if (ready.has(file)) return Promise.resolve(ready.get(file));
    if (!loading.has(file)) {
      const job = (async () => {
        const response = await fetch(`audio/${file}.mp3`);
        if (!response.ok) throw new Error(`${file}: ${response.status}`);
        const clip = await context.decodeAudioData(await response.arrayBuffer());
        ready.set(file, clip);
        return clip;
      })().catch(() => null).then((clip) => {
        loading.delete(file); // a clip that failed gets another try next time
        return clip;
      });
      loading.set(file, job);
    }
    return loading.get(file);
  }

  const fileFor = (text) => `${voice}/${clipName(text)}`;

  // Gets words ready ahead of time, a few at once so the screen stays quick.
  async function prepare(texts) {
    const files = texts.map(fileFor);
    const helper = async () => {
      while (files.length) await load(files.shift());
    };
    await Promise.all([helper(), helper(), helper(), helper()]);
  }

  function hush() {
    for (const { source, volume } of playing) {
      volume.gain.setTargetAtTime(0, context.currentTime, 0.008); // a very quick fade, so stopping doesn't click
      source.stop(context.currentTime + 0.04);
    }
    playing = [];
    stopped();
    stopped = () => {};
  }

  // Everything here follows the sound itself, never a timer. A tablet that's waking up can start its sound late, and a
  // timer would cut the first word short.
  function playClips(clips, onWord) {
    const mine = turn;
    const words = clips.map((clip, i) => ({ clip, i })).filter(({ clip }) => clip);
    let start = context.currentTime;
    words.forEach(({ clip }, n) => {
      const source = context.createBufferSource();
      const volume = context.createGain();
      source.buffer = clip;
      source.connect(volume);
      volume.connect(context.destination);
      source.onended = () => {
        if (mine === turn) onWord(n + 1 < words.length ? words[n + 1].i : -1);
      };
      source.start(start);
      playing.push({ source, volume });
      start += clip.duration + GAP;
    });
    stopped = () => onWord(-1);
    onWord(words[0].i);
  }

  // Says the words in order. onWord(i) runs as each one starts, and onWord(-1) when it ends or is cut short.
  async function say(texts, onWord = () => {}, tries = 2) {
    const mine = ++turn;
    dropIfStuck();
    wake();
    hush();
    if (context.currentTime !== lastTap.clock) lastTap = { clock: context.currentTime, at: performance.now() };
    const files = texts.map(fileFor);
    let clips = files.map((file) => ready.get(file));
    if (clips.includes(undefined)) {
      clips = await Promise.all(files.map((file) => within(CLIP_WAIT, load(file), null)));
      if (mine !== turn) return; // something newer was tapped while waiting
    }
    const speakWithTablet = clips.every(Boolean) ? null : tabletVoice();
    const how = chooseSpeech(clips.map(Boolean), Boolean(speakWithTablet));
    if (how === "tablet voice") {
      speakWithTablet(texts.join(" "));
    } else if (how === "clips") {
      playClips(clips, onWord);
      clearTimeout(watch);
      watch = setTimeout(() => {
        if (mine === turn && tries > 0 && dropIfStuck()) say(texts, onWord, tries - 1);
      }, STUCK_AFTER + 100);
    }
  }

  // When the app is out of sight, stop talking, so nothing is left to say when the tablet wakes up.
  function rest() {
    turn++;
    hush();
    if (context && context.state === "running") context.suspend().catch(() => {});
  }

  wake();
  return {
    say,
    prepare,
    wake,
    rest,
    setVoice(name) {
      voice = name;
      ready.clear(); // one voice at a time, to save memory
    },
  };
}
