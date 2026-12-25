// Checks the web pages: every file they need is here, and they never load anything from another website.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

const pages = ["index.html", "sw.js", ...readdirSync("device-test").filter((name) => /\.(html|js|css|json)$/.test(name)).map((name) => `device-test/${name}`)];
const allowed = ["https://github.com/open-talker/"]; // a download link that a person taps, not something the page loads

test("pages only point to files that exist", () => {
  for (const page of pages.filter((name) => name.endsWith(".html"))) {
    for (const [, link] of readFileSync(page, "utf8").matchAll(/(?:href|src)="([^"]+)"/g)) {
      assert.ok(existsSync(join(dirname(page), link)), `${page} points to ${link}`);
    }
  }
});

test("everything saved for offline use exists, and nothing a page needs is left out", () => {
  const list = readFileSync("sw.js", "utf8").match(/const FILES = \[([\s\S]*?)\];/)[1];
  const saved = [...list.matchAll(/"([^"]+)"/g)].map(([, file]) => file);
  for (const file of saved) assert.ok(existsSync(file), file);
  for (const page of pages.filter((name) => name !== "sw.js")) assert.ok(saved.includes(page), page);
});

test("pages never load anything from another website", () => {
  for (const page of pages) {
    for (const [address] of readFileSync(page, "utf8").matchAll(/(?:https?:)?\/\/[a-z0-9-]+\.[a-z][^\s"'`)]*/gi)) {
      assert.ok(allowed.some((start) => address.startsWith(start)), `${page}: ${address}`);
    }
  }
});
