// Packs the tablet test results into a short code that's easy to type, and turns it back into plain words.
// SPDX-License-Identifier: GPL-3.0-only

export const MODELS = [
  { name: "unknown" },
  { name: "Fire HD 10 (2023, 13th generation)", codes: /^KFTUWI/ },
  { name: "Fire Max 11 (2023, 13th generation)", codes: /^KFSNWI/ },
  { name: "Fire HD 10 (2021, 11th generation)", codes: /^KFTRP?WI/ },
  { name: "Fire HD 8 (2022 or 2024)", codes: /^KFRA[PS]?WI/ },
  { name: "another Fire tablet", codes: /^KF[A-Z]{3}/ },
  { name: "another Android device", codes: /./ },
  { name: "not an Android device" },
];

export const FORMATS = ["mp3", "m4a", "ogg", "wav"];

export const CHROMIUM_BASE = 63; // versions are stored counting from here, to save space

const heard = ["not asked", "yes", "no"];

// Every result has a name, its size in bits, a label, and what each value means. They must add up to 51 bits.
export const FIELDS = [
  { name: "place", bits: 3, label: "Opened in", means: ["unknown", "Silk", "the home-screen icon", "an Amazon Kids profile", "Amazon's Web App Tester", "the Open Talker app", "the Open Talker app, in an Amazon Kids profile", "Chrome or another browser"] },
  { name: "model", bits: 4, label: "Tablet", means: MODELS.map((model) => model.name) },
  { name: "android", bits: 5, label: "Android version", show: (value) => value || "unknown" },
  { name: "chromium", bits: 7, label: "Browser engine", show: (value) => (value ? `Chromium ${value + CHROMIUM_BASE}` : "unknown") },
  { name: "clips", bits: 4, label: "Sound files that work", show: (value) => FORMATS.filter((_, i) => value & (1 << i)).join(", ") || "none" },
  { name: "clipHeard", bits: 2, label: "You heard the sound clip", means: heard },
  { name: "wake", bits: 3, label: "First tap to sound, while the audio wakes up", means: ["not measured", "under 100 ms", "100 to 200 ms", "200 to 400 ms", "400 to 800 ms", "over 800 ms"] },
  { name: "speed", bits: 4, label: "Later taps to sound (goal: under 100 ms)", show: (value) => (value === 0 ? "not measured" : value === 15 ? "over 280 ms" : `${value * 20 - 20} to ${value * 20} ms`) },
  { name: "browserVoice", bits: 2, label: "Browser's built-in voice", means: ["missing", "there, but it lists no voices", "lists voices, but never started speaking", "started speaking"] },
  { name: "appVoice", bits: 2, label: "Tablet's own voice, in an app", means: ["not tested here", "failed to start", "ready, but never started speaking", "started speaking"] },
  { name: "appVoiceList", bits: 1, label: "Tablet lists its voices by name", means: ["no", "yes"] },
  { name: "voiceHeard", bits: 2, label: "You heard the tablet's own voice", means: heard },
  { name: "offline", bits: 2, label: "Works without internet", means: ["no, it can't save pages here", "no, saving failed", "saved, but not tried offline yet", "yes"] },
  { name: "storage", bits: 2, label: "Saves data", means: ["no", "yes", "yes, and it was still there after reopening"] },
  { name: "persist", bits: 2, label: "Agrees never to clear data by itself", means: ["can't be asked", "no", "yes"] },
  { name: "passkey", bits: 2, label: "Passkeys", means: ["not supported", "supported, but not with this tablet's own unlock", "supported with this tablet's own unlock"] },
  { name: "install", bits: 1, label: "Browser offers to install the page", means: ["no", "yes"] },
  { name: "standalone", bits: 1, label: "Opens like an app, with no address bar", means: ["no", "yes"] },
  { name: "alexa", bits: 2, label: "Saying \"Alexa\" out loud", means: ["not tested", "woke this tablet", "woke a different Alexa device", "woke nothing"] },
];

const VERSION = 1;
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // no I, L, O or U, which are easy to misread
const LENGTH = 12;
const ALL = [{ name: "version", bits: 2 }, ...FIELDS]; // 53 bits, plus 7 to catch typing mistakes

export function encode(values) {
  let data = 0n;
  for (const { name, bits } of ALL) {
    const value = name === "version" ? VERSION : values[name] ?? 0;
    if (!Number.isInteger(value) || value < 0 || value >= 1 << bits) throw new RangeError(`${name} can't be ${value}`);
    data = (data << BigInt(bits)) | BigInt(value);
  }
  let rest = (data << 7n) | (data % 127n);
  let code = "";
  for (let i = 0; i < LENGTH; i++, rest >>= 5n) code = ALPHABET[Number(rest & 31n)] + code;
  return code.match(/.{4}/g).join("-");
}

export function decode(typed) {
  const code = typed.toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  if (code.length !== LENGTH) throw new Error(`A code has ${LENGTH} letters and numbers. This one has ${code.length}.`);
  let all = 0n;
  for (const letter of code) {
    const value = ALPHABET.indexOf(letter);
    if (value < 0) throw new Error(`Codes never contain "${letter}".`);
    all = (all << 5n) | BigInt(value);
  }
  let data = all >> 7n;
  if (data % 127n !== (all & 127n)) throw new Error("That code has a typing mistake in it.");
  const values = {};
  for (const { name, bits } of [...ALL].reverse()) {
    values[name] = Number(data & ((1n << BigInt(bits)) - 1n));
    data >>= BigInt(bits);
  }
  if (values.version !== VERSION) throw new Error("That code came from a different version of the test page.");
  return values;
}

export function describe(values) {
  return FIELDS.map(({ name, label, means, show }) => {
    const value = values[name] ?? 0;
    return { name, label, text: String(show ? show(value) : means[value] ?? "unknown") };
  });
}
