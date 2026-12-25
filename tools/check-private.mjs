// Stops private family details from being committed to this public repository.
// SPDX-License-Identifier: GPL-3.0-only
//
// The words to block are listed in private/never-publish.txt. Git ignores that file, so this one gives nothing away.
//   node tools/check-private.mjs --commit           checks everything about to be committed, and who the commit is from
//   node tools/check-private.mjs --message <file>   checks a commit message
//   node tools/check-private.mjs --all              checks everything above, plus every past commit

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const LIST = "private/never-publish.txt";

export function readRules(text) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
  return {
    words: lines.filter((line) => !line.startsWith("!")),
    allowed: lines.filter((line) => line.startsWith("!")).map((line) => line.slice(1).trim()),
  };
}

// A match can't start in the middle of a word, so a listed "Ann" is found in "Ann's" and "Ann_photo" but not in "Joann".
export function findPrivate(text, { words, allowed }) {
  const escape = (word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let rest = text;
  for (const phrase of allowed) rest = rest.replace(new RegExp(escape(phrase), "gi"), "");
  return words.filter((word) => new RegExp(`(?<![a-z])${escape(word)}`, "i").test(rest));
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 30 });

function checkFiles(rules) {
  const problems = [];
  for (const file of git("ls-files", "-z").split("\0").filter(Boolean)) {
    if (findPrivate(file, rules).length) problems.push(`The file name ${file}`);
  }
  const search = rules.words.flatMap((word) => ["-e", word]);
  let hits = "";
  try {
    hits = git("grep", "--cached", "-I", "-i", "-n", "-F", ...search);
  } catch (error) {
    if (error.status !== 1) throw error; // 1 only means nothing was found
  }
  for (const line of hits.split("\n").filter(Boolean)) {
    const [, where, content] = line.match(/^(.*?:\d+):(.*)$/s);
    if (findPrivate(content, rules).length) problems.push(where);
  }
  return problems;
}

function main([mode, messageFile]) {
  if (!existsSync(LIST)) {
    console.log(`Privacy check skipped: there is no ${LIST} on this computer.`);
    return [];
  }
  const rules = readRules(readFileSync(LIST, "utf8"));
  if (mode === "--message") return findPrivate(readFileSync(messageFile, "utf8"), rules).length ? ["The commit message"] : [];

  const problems = checkFiles(rules);
  if (findPrivate(git("var", "GIT_AUTHOR_IDENT") + git("var", "GIT_COMMITTER_IDENT"), rules).length) {
    problems.push("The name or email address on the commit");
  }
  if (mode === "--all") {
    for (const entry of git("log", "--all", "--format=%h%x00%an %ae %cn %ce %B%x01").split("\x01")) {
      const [id, details = ""] = entry.trim().split("\0");
      if (findPrivate(details, rules).length) problems.push(`Past commit ${id}`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = main(process.argv.slice(2));
  if (problems.length) {
    console.error(`STOPPED: private details found. This repository is public, so take them out first:\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
}
