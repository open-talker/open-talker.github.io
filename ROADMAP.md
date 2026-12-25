# Roadmap

Build one phase at a time. Tick each box when its task works and is committed. At the end of a phase, run its checks in `docs/TESTING.md`, summarize for the maintainer, and **stop**.

Each phase has a **Done when** line, which is the test that proves it's finished. Every phase must work on **Amazon tablets only**: a Fire tablet (Fire OS) and, when one is available, an Alexa Tablet (Android).

---

## Phase 0: Setup, decisions and device tests

- [x] Choose the app name (Open Talker) and license (GPL-3.0). Put the name everywhere and add the `LICENSE` file.
- [ ] Record the details of the **Fire HD 10** used as the main test device: its generation, Fire OS version, and whether it's a Kids edition. The tablet test page reads the first two by itself.
- [x] Set up git and a public GitHub repository, with GitHub Pages serving the `main` branch.
- [x] **Tablet test page:** a tiny test page, which also runs inside the Android app (see `docs/DEVICE-TEST.md`). It checks:
    - `speechSynthesis` (does it exist, does it list voices, does it speak) and native text-to-speech
    - audio clip playback
    - service worker and offline use
    - IndexedDB storage
    - passkeys
    - whether saying "Alexa" out loud wakes the tablet
- [ ] Run the test on the main Fire HD 10 in each place, and record the results in `docs/DECISIONS.md`:
    - Silk
    - a Silk home-screen shortcut
    - the Amazon Kids browser
    - Amazon's Web App Tester
    - the Android app, sideloaded
- [ ] Run the same test on an Alexa Tablet (Chrome or the default browser, installed web app, Android app, and an Amazon Kids profile), if one is available. Record the results.
- [ ] Decide the main route for each tablet family (installed web app, Android app package, or both) from those results.
- [ ] Choose an openly licensed voice for the starter vocabulary's audio clips, confirm its license, and decide the audio format.
- [x] Download the Mulberry Symbols set (and OpenMoji, if used) with license files. Confirm the licenses from the official sources.
- [x] Pick the starter core vocabulary from a published core list (see `docs/VOCABULARY.md`). Record the source.
- [ ] Finalize the data model in `docs/DATA-MODEL.md`, with `schemaVersion: 1`.
- [x] Create the folder layout and a `tests/` setup that runs with `node --test`.

**Done when:** the repository is live, the test has been run on the main Fire HD 10 (and an Alexa Tablet if available), and every decision above is logged with its evidence.

## Phase 1: Speak

The maintainer asked for an early version on 2026-12-24, before Phase 0's tablet tests, so the first user has something to use. Ticked boxes work in a desktop browser and **still need a tablet check**.

- [ ] Layered speech engine: family recording, then pre-made clip, then device voice, then word-by-word fallback (SPEC.md section 3).
- [x] Build script in `/tools` that makes the starter vocabulary's clips.
- [x] Home core board with message bar: Speak, Backspace, Clear, Repeat last.
- [ ] Voice settings: voice picker, rate, pitch, volume and word highlighting. (Done: voice picker and highlighting.)
- [x] Folders with Home and Back always visible. Folder buttons look different from word buttons.
- [ ] Starter vocabulary and folders from SPEC.md, colored with the modified Fitzgerald Key. (Done: 12 and 24 buttons. Left: 48 buttons, and the folders that come with it.)
- [x] Yes / No / Maybe board, one tap from anywhere.
- [ ] Layouts for every supported tablet size (Alexa Tablet 8, Fire HD 10, Fire Max 11, Alexa Tablet 11 and 12 Pro), in portrait and landscape, with controls clear of kids' case edges.
- [x] PWA: manifest, icons and a service worker that caches everything for offline use.
- [ ] IndexedDB storage wrapper, with `navigator.storage.persist()`.
- [ ] Route chosen in Phase 0 working on each tablet family, with setup steps written down, including Amazon Kids.
- [x] First Android app package build (the downloadable offline edition), with step-by-step build instructions in `/android`.
- [ ] Speed check: tap-to-speech under 100 ms on the Fire HD 10, the baseline. Include the first tap after opening the app, and after 2 quiet minutes, when the tablet's audio may be asleep.

**Done when:** on the main Fire HD 10 in airplane mode (and an Alexa Tablet if available), the first user can tap "I", "want", "more" and hear it instantly, including inside an Amazon Kids profile.

## Phase 2: Make it theirs

- [ ] Caregiver key setup: PIN or password (required) plus optional passkey. Salted hash, capped wrong-guess waits (30 minutes maximum), recovery code, parent override and reset flow.
- [ ] Caregiver lock: hold a corner for 3 seconds, then the key.
- [ ] Layout lock, on by default, and Arrange mode: key required again, undo, auto-relock, and every change logged.
- [ ] Optional separate Arrange key for schools and therapists.
- [ ] Button editor: label, spoken text, picture, color, recorded audio and hide, plus a duplicate-word warning and smart symbol suggestions.
- [ ] Clips made automatically for new words where the device can make them.
- [ ] Camera and gallery photos, cropped square.
- [ ] Recorded voice clips per button.
- [ ] Hide and reveal buttons, and add words to empty slots, without needing Arrange mode.
- [ ] Undo, duplicate board, board templates, and building a board from a word list.
- [ ] Edit history.
- [ ] Themes: light, dark, high contrast and high-contrast symbols. Text size, label position, picture-only mode, button spacing and toolbar size.
- [ ] Skin tone and hair options for people symbols, where the symbol set has them.
- [ ] Backup and restore of everything as one file, with backup reminders. Single-board export and import.
- [ ] Profiles: several communicators on one device.
- [ ] Printable boards and flip books at the real layout. (Done early: the starter boards print from `/print`.)

**Done when:** a parent can photograph a real cup, put it on a button with their own recorded voice, print the board, back up, delete the app, restore, and everything returns in the same places. No button can be moved without the key.

## Phase 3: Everyday tools

- [ ] Message history and favorites.
- [ ] About Me page, with emergency info shown full screen.
- [ ] Quick phrases and voice styles (quiet, loud, excited and so on).
- [ ] Body map ("my ___ hurts") and Choice maker.
- [ ] Visual schedule, First-Then board and visual timers.
- [ ] Scripts and social stories.
- [ ] Visual scene displays: a photo with tappable hotspots.
- [ ] Keyboard mode: ABC and QWERTY, on-device word prediction, Speak as You Type, abbreviation expansion.
- [ ] Grammar helpers and automatic word endings.
- [ ] Show to listener, and share a message as text or audio.
- [ ] Smart speaker starter folder.

**Done when:** at bath time, a parent can start a 5-minute visual timer from the bath schedule, and the communicator can say "My ear hurts" with the body map and re-speak it from history.

## Phase 4: Learning and teaching

- [ ] Word finder, with step-by-step highlighting.
- [ ] Focus mode with saved word lists.
- [ ] Babble mode, logged separately.
- [ ] Starting levels with staged reveals.
- [ ] Button boost.
- [ ] Practice games for tapping, switch and eye-gaze skills.
- [ ] Parent coaching: word of the week, and modeling guides.

**Done when:** a parent can find "swing" with the word finder, model it while every other word is grayed out in Focus mode, and the communicator can explore everything in Babble mode, with nothing moving.

## Phase 5: Track

- [ ] Tap log: time, word, board, message spoken, independent, modeled or babble, profile.
- [ ] Modeling mode toggle for caregivers.
- [ ] Context tags (meal, bath, car, school, bedtime, therapy, outside, plus custom).
- [ ] Outcome tags through a caregiver-only badge and a Review Today screen. Nothing ever pops up in front of the communicator.
- [ ] Caregiver notes with tags.
- [ ] Insights dashboard (SVG charts drawn locally), following SPEC.md section 8, with layout changes marked.
- [ ] Repeated-request bursts with outcomes.
- [ ] Goals and progress.
- [ ] CSV export and a printable one-page summary.
- [ ] Log retention settings and Delete All.

**Done when:** after a day of use, the dashboard shows when "juice" was asked for, how often, in which contexts, and what happened each time.

## Phase 6: AI assistant

- [ ] Prompt builder with a privacy-safe summary and a preview, as described in `docs/AI-PROMPTS.md`.
- [ ] All caregiver templates.
- [ ] Reports journal.
- [ ] Board, schedule, and script or social story builders (paste-back JSON, validated, added as new folders).
- [ ] Picture maker prompt, plus adding the resulting image to a button.
- [ ] Optional local AI connection (LM Studio or Ollama), with clear error fixes.
- [ ] Optional own API key, stored only on the device.
- [ ] Communicator message help and translate (off by default; the communicator chooses before anything is spoken).

**Done when:** a parent generates the "What might 'juice' mean?" prompt, pastes it into a free AI chat, and saves the answer. An AI-built board imports as a new folder without moving anything.

## Phase 7: Reach everyone

- [ ] Touch settings: select on touch or release, hold time, ignore repeat taps.
- [ ] Preview before selecting (auditory touch) in a second voice.
- [ ] Switch scanning: automatic, step and inverse; row-column, column-row and item by item; auto-select; screen as switch; spoken and auditory cues; change-access-method action.
- [ ] Dwell select, tested with a Bluetooth mouse or head pointer, and Android's Camera Switches on an Alexa Tablet if available.
- [ ] Two languages at once with code switching, and regional spellings.
- [ ] Interface translation.
- [ ] Open Board Format (.obf and .obz) import and export.
- [ ] Optional online ARASAAC symbol search, with the license stored per image.
- [ ] On-device neural voice experiment (Piper or Kokoro): clips for new words, and a typed-text fallback. Speed-tested on the Fire HD 10.

**Done when:** the whole app can be used with only a Bluetooth switch, and typed text speaks on a Fire tablet even where the system voice is missing.

## Phase 8: Sync, team, packages and release

- [ ] Sync through a file in the family's own cloud folder, with safe merging.
- [ ] Team sharing: board files to and from therapists and teachers, with a preview before import.
- [ ] Store listings: Amazon Appstore for Fire tablets, and Google Play for Alexa Tablets if the maintainer approves the one-time Google developer fee.
- [ ] Accessibility audit with VoiceView (Fire) and TalkBack (Alexa Tablets).
- [ ] Full tablet pass from `docs/TESTING.md`.
- [ ] About screen with every license and credit.
- [ ] Family-friendly README with Fire tablet and Alexa Tablet guides, including Amazon Kids setup, plus screenshots.
- [ ] Release process: versioned GitHub Releases with the offline edition and packages attached, and a changelog.
- [ ] `CONTRIBUTING.md`, issue templates, and a community board library.

**Done when:** a family who has never heard of the app can find it, install it on a Fire Kids tablet or an Alexa Kids Tablet, use it offline and back it up, using only the README.

---

## Later ideas (not scheduled)

- Sync through a small optional self-hosted server, for families who self-host.
- Partner-assisted scanning, where a caregiver reads the options aloud.
