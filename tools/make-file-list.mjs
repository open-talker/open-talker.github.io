// Writes files.js: every file the app needs, each with a fingerprint of its contents. Run it after changing anything the app uses:
//   node tools/make-file-list.mjs
// SPDX-License-Identifier: GPL-3.0-only
//
// The website uses the list to keep a complete offline copy, and the Android app uses it to know what to pack.

import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { VOICES } from "../js/settings.js";
import { allButtons, clipName } from "../js/starter-boards.js";

const everythingIn = (folder) =>
  readdirSync(folder, { recursive: true }).map((name) => `${folder}/${name.replaceAll("\\", "/")}`).filter((path) => statSync(path).isFile());

export function neededFiles() {
  const buttons = allButtons();
  const words = buttons.filter(({ action }) => action === "word").map(({ speak }) => clipName(speak));
  return [...new Set([
    "index.html", "manifest.json",
    ...["css", "icons", "js", "install", "print", "device-test"].flatMap(everythingIn),
    ...buttons.map(({ picture }) => picture),
    ...VOICES.flatMap((voice) => words.map((word) => `audio/${voice}/${word}.mp3`)),
  ])].filter((path) => !path.endsWith(".md")).sort();
}

// Git stores text with Unix line endings, so the fingerprint has to match that on every computer.
function contents(path) {
  const bytes = readFileSync(path);
  return /\.(html|js|css|json|svg)$/.test(path) ? Buffer.from(bytes.toString("latin1").replaceAll("\r\n", "\n"), "latin1") : bytes;
}

export function fileList() {
  const files = neededFiles().map((path) => [path, `sha256-${createHash("sha256").update(contents(path)).digest("base64")}`]);
  const version = createHash("sha256").update(JSON.stringify(files)).digest("hex").slice(0, 8);
  const lines = files.map(([path, print]) => `  ${JSON.stringify(path)}: "${print}",\n`).join("");
  return `// Made by tools/make-file-list.mjs. Don't edit it by hand.\nself.VERSION = "${version}";\nself.FILES = {\n${lines}};\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = fileList();
  writeFileSync("files.js", text);
  console.log(`${text.split("\n").length - 6} files, ${text.match(/VERSION = "(\w+)"/)[1]}`);
}
