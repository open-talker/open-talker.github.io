// Tests the check that keeps private family details out of the public repository. All names here are made up.
import test from "node:test";
import assert from "node:assert/strict";
import { findPrivate, readRules } from "../tools/check-private.mjs";

const rules = readRules("# a comment\nAnn\r\nexample.person\n\n! Ann Arbor\n! annual\n");

test("reads the list, skipping comments and blank lines", () => {
  assert.deepEqual(rules, { words: ["Ann", "example.person"], allowed: ["Ann Arbor", "annual"] });
});

test("finds a private word in any form", () => {
  for (const text of ["Ann", "ann's tablet", "Tested on ANN'S Fire HD 10", "photos/ann_cup.png", "annBoard", "for_ann", "example.person99@mail.test"]) {
    assert.equal(findPrivate(text, rules).length, 1, text);
  }
});

test("leaves ordinary words and allowed exceptions alone", () => {
  for (const text of ["Joann", "banner", "Ann Arbor", "the annual report", "examplesperson", ""]) {
    assert.deepEqual(findPrivate(text, rules), [], text);
  }
});

test("an allowed phrase doesn't hide a real leak on the same line", () => {
  assert.deepEqual(findPrivate("Ann lives in Ann Arbor", rules), ["Ann"]);
});
