// Prints every word the starter boards can say, one per line, as "file-name<tab>words to say".
// SPDX-License-Identifier: GPL-3.0-only
import { allButtons, clipName } from "../js/starter-boards.js";

const words = new Set(allButtons().filter(({ action }) => action === "word").map(({ speak }) => speak));
for (const text of words) console.log(`${clipName(text)}\t${text}`);
