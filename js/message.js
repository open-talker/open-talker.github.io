// Keeps track of the words in the message bar.
// SPDX-License-Identifier: GPL-3.0-only
//
// Speaking the whole message leaves it on screen, so people nearby can read it. The next word then starts a new message.

export const MOST_WORDS = 30; // keeps the newest words if someone taps for a long time

export const emptyMessage = { words: [], spoken: false, last: [] };

export const addWord = (message, word) => ({
  ...message,
  words: [...(message.spoken ? [] : message.words), word].slice(-MOST_WORDS),
  spoken: false,
});

export const removeLast = (message) => ({ ...message, words: message.words.slice(0, -1), spoken: false });

export const clearAll = (message) => ({ ...message, words: [], spoken: false });

// With nothing in the bar, Speak brings back the last message and says it again.
export function speakAll(message) {
  const words = message.words.length ? message.words : message.last;
  return { words, spoken: true, last: words };
}
