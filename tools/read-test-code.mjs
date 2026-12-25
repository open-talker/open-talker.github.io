// Turns codes from the tablet test page into plain words. Example: node tools/read-test-code.mjs K7M2-9QXD-4T0B
// SPDX-License-Identifier: GPL-3.0-only

import { decode, describe } from "../device-test/result-code.js";

const codes = process.argv.slice(2);
if (!codes.length) console.log("Add one or more codes from the tablet test page.");
for (const code of codes) {
  console.log(`\n${code}`);
  try {
    for (const { label, text } of describe(decode(code))) console.log(`  ${label}: ${text}`);
  } catch (error) {
    console.log(`  Can't read this one. ${error.message}`);
    process.exitCode = 1;
  }
}
