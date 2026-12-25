// Plays the four sample voices, one at a time.
// SPDX-License-Identifier: GPL-3.0-only

const player = new Audio();
const list = document.querySelector("#voices");
const problem = document.querySelector("#problem");

for (const number of [1, 2, 3, 4]) {
  const card = document.createElement("section");
  card.className = "card";
  const heading = document.createElement("h2");
  heading.textContent = `Voice ${number}`;
  const row = document.createElement("div");
  row.className = "row";
  for (const [label, kind] of [["Single words", "words"], ["A sentence", "sentence"]]) {
    const button = document.createElement("button");
    button.textContent = label;
    button.setAttribute("aria-label", `Voice ${number}: ${label}`);
    button.addEventListener("click", () => {
      problem.textContent = "";
      player.src = `audio/voice-${number}-${kind}.mp3`;
      player.play().catch((error) => {
        // "AbortError" only means another button was tapped before this one started.
        if (error.name !== "AbortError") problem.textContent = "That one wouldn't play. This page needs internet, so check the connection and try again.";
      });
    });
    row.append(button);
  }
  card.append(heading, row);
  list.append(card);
}
