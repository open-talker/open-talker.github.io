// Remembers the few choices a grown-up can make. If nothing is saved, or it can't be read, the app still works.
// SPDX-License-Identifier: GPL-3.0-only
//
// This is a small stand-in until boards can be changed (Phase 2). Then everything moves into the storage in docs/DATA-MODEL.md.

const KEY = "open-talker-settings";

export const VOICES = ["voice-1", "voice-2", "voice-3", "voice-4"];
export const LEVELS = [1, 2];

export const DEFAULTS = { level: 1, voice: "voice-1" };

export function readSettings(text) {
  let saved = {};
  try {
    saved = JSON.parse(text) ?? {};
  } catch {
    // damaged or missing: use the defaults
  }
  return {
    level: LEVELS.includes(saved.level) ? saved.level : DEFAULTS.level,
    voice: VOICES.includes(saved.voice) ? saved.voice : DEFAULTS.voice,
  };
}

export function loadSettings() {
  try {
    return readSettings(localStorage.getItem(KEY));
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // storage is full or turned off: the choice still works until the app closes
  }
}
