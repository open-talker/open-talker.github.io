// Checks the web pages: every file they need is here and saved for offline use, nothing loads from another website,
// and nothing needs a newer browser than an older tablet has.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileList, neededFiles } from "../tools/make-file-list.mjs";

const inFolder = (folder) => readdirSync(folder).filter((name) => /\.(html|js|css|json)$/.test(name)).map((name) => `${folder}/${name}`);
const pages = ["index.html", "manifest.json", "sw.js", ...["css", "js", "install", "print", "device-test"].flatMap(inFolder)];
const allowed = ["https://github.com/open-talker/"]; // the app download, which a person taps. Pages never load it by themselves.

test("pages only point to files that exist", () => {
  for (const page of pages.filter((name) => name.endsWith(".html"))) {
    for (const [, link] of readFileSync(page, "utf8").matchAll(/(?:href|src)="([^"]+)"/g)) {
      assert.ok(link.startsWith("https:") || existsSync(join(dirname(page), link)), `${page} points to ${link}`);
    }
  }
});

test("the list of files to save for offline use is up to date", () => {
  assert.equal(readFileSync("files.js", "utf8").replaceAll("\r\n", "\n"), fileList(), "Run: node tools/make-file-list.mjs");
});

test("the offline copy includes every page, script, picture and sound", () => {
  const needed = neededFiles();
  for (const page of pages.filter((name) => name !== "sw.js")) assert.ok(needed.includes(page), page);
  for (const file of needed) assert.ok(existsSync(file), file);
});

test("pages never load anything from another website", () => {
  for (const page of pages) {
    for (const [address] of readFileSync(page, "utf8").matchAll(/(?:https?:)?\/\/[a-z0-9-]+\.[a-z][^\s"'`)]*/gi)) {
      assert.ok(allowed.some((start) => address.startsWith(start)), `${page}: ${address}`);
    }
  }
});

test("nothing needs a newer browser engine than Chromium 83", () => {
  const tooNew = { js: /\.replaceChildren\(|\.replaceAll\(|\.at\(|structuredClone|randomUUID|\?\?=|\|\|=|Object\.hasOwn|\.findLast/, css: /\binset:|aspect-ratio|:has\(|:is\(|:where\(|@container|color-mix/ };
  for (const page of pages) {
    const kind = page.endsWith(".js") ? "js" : page.endsWith(".css") ? "css" : null;
    if (kind) assert.equal(readFileSync(page, "utf8").match(tooNew[kind])?.[0], undefined, page);
  }
});
