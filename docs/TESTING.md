# Testing

Run the automated tests before every commit, and the checks for the current phase before calling it done. The app targets **Amazon tablets only**, so every manual check runs on real Amazon tablets.

## Automated tests

Run with `node --test "tests/**/*.test.mjs"` (Node 22 or later). They cover pure logic only, with no browser needed:

- storage wrapper and backup round trip: export, wipe, import, compare
- every migration, against saved fixtures of old data
- **button positions never change** across migrations, restores, sync merges and AI imports
- every move, swap, delete or resize is refused while the layout is locked
- caregiver key: hashing, the wait schedule (never over 30 minutes), recovery code and reset
- speech engine choice: recording, then clip, then tablet voice, then fallback, with no mixed voices in one message
- word finder paths, Focus mode lists and starting levels
- log analysis: counts, bursts, outcomes, goals, and modeled, babble and independent taps kept apart
- prompt builder: correct sections, and no names, photos, audio or API keys
- AI JSON import: valid boards accepted; broken or out-of-grid boards rejected with clear messages

## Devices

| Priority | Tablet | Routes to test |
| --- | --- | --- |
| 1 | **Fire HD 10** (baseline and main test device) | Installed web app in Silk, Android app package, Amazon Kids profile, speed checks |
| 1 | Alexa Tablet 8 or 11, or a Kids Tablet (Android with Google Play), when available | Installed web app in Chrome or the default browser, Android app package, Amazon Kids profile |
| 3 | Fire Max 11 or Alexa Tablet 12 Pro | Large-screen layout |

Tablets slower than the Fire HD 10 aren't tested. A desktop browser is fine for development, but it never counts as a test. If a tablet isn't available, say which checks were skipped.

## Checks for every phase

- [ ] The app opens and speaks in **airplane mode**.
- [ ] A tap starts speech with no noticeable delay on the Fire HD 10.
- [ ] It works inside an Amazon Kids profile.
- [ ] No unexpected network requests (check with remote debugging from a computer).
- [ ] Rotating between portrait and landscape doesn't move buttons or break the layout.
- [ ] Closing and reopening the app keeps everything.
- [ ] The communicator side can't reach settings, links or anything outside the app by accident.
- [ ] Nothing flashes, shakes or makes a surprise sound.
- [ ] Controls aren't hidden under the edge of a kids' foam case.

## Phase checks

### Phase 0: Setup and device tests
- [ ] Test results recorded for every route on a Fire tablet, and on an Alexa Tablet if available: speech, clip playback, offline, storage, passkeys, and whether "Alexa" wakes the tablet.

### Phase 1: Speak
- [ ] "I want more" speaks correctly, both word by word and as a whole message.
- [ ] On a Fire tablet with no system voice, the starter vocabulary still speaks from clips.
- [ ] Folders open, and Home and Back work from everywhere.
- [ ] Yes / No / Maybe is one tap away.
- [ ] The layout works on the Fire HD 10, and on the 8.7-inch Alexa Tablet 8 and 12-inch Alexa Tablet 12 Pro if available.
- [ ] The Android app package installs from a direct download and speaks with Wi-Fi off.

### Phase 2: Make it theirs
- [ ] A photo of a real object plus a recorded voice works on a button.
- [ ] Hiding and revealing a button leaves every other button in place.
- [ ] Backup, then delete the app, reinstall and restore: everything returns in the same positions.
- [ ] A printed board matches the screen layout exactly.
- [ ] The caregiver lock can't be opened by random tapping (try for 1 minute).
- [ ] With the layout locked, no button can be moved, swapped or deleted, even inside the caregiver area.
- [ ] Arrange mode asks for the key again, has working undo, and relocks after 5 minutes idle and when the app closes.
- [ ] Record whether passkeys work on each tablet family. The PIN always works.
- [ ] 5 wrong PIN tries start the waiting delay. The wait never goes over 30 minutes, the keypad closes back to the board during a wait, and the board keeps speaking.
- [ ] The recovery code (and a passkey, where it works) skips the wait.
- [ ] Tap the corner and keypad randomly for 10 minutes: no way in, nothing loud or flashing, and the board always works.
- [ ] The recovery code resets the key and keeps every board.

### Phase 3: Everyday tools
- [ ] A visual timer starts from a schedule step and ends calmly.
- [ ] Message history and favorites re-speak correctly.
- [ ] Keyboard prediction learns a new word after it's typed a few times.
- [ ] Sharing a message works through the share menu.
- [ ] Smart speaker buttons: record whether the tablet's own Alexa responds.

### Phase 4: Learning and teaching
- [ ] Word finder shows the right path, including for hidden words.
- [ ] Focus mode grays out other words without moving them, and turning it off restores everything.
- [ ] Babble mode shows hidden words, and its taps are logged as babble.

### Phase 5: Track
- [ ] Taps appear in the log with the right time and context.
- [ ] Modeled and babble taps are counted separately everywhere.
- [ ] Outcome tagging works from the badge and from Review Today, with nothing popping up for the communicator.
- [ ] CSV export opens correctly in a spreadsheet.
- [ ] The printable summary fits on one page.

### Phase 6: AI
- [ ] The preview shows exactly what will be shared.
- [ ] Prompts tested in two free AI chats follow the rules block.
- [ ] An AI-built board imports as a new folder, and existing boards are unchanged.
- [ ] Broken JSON shows a friendly error.
- [ ] Message help never speaks anything the communicator didn't pick.
- [ ] Local AI connection works with LM Studio or Ollama on the home network, or shows clear fix steps.

### Phase 7: Reach everyone
- [ ] The whole app works with only a Bluetooth switch (Space and Enter).
- [ ] Dwell select works with a Bluetooth mouse pointer.
- [ ] Touch settings filter out accidental and repeated taps.
- [ ] An .obf board exported from another AAC app imports correctly.
- [ ] The neural voice makes a clip for a new word on the Fire HD 10 in a reasonable time (record how long).

### Phase 8: Release
- [ ] VoiceView (Fire) and TalkBack (Alexa Tablets) work on all caregiver screens.
- [ ] Tap-to-speech is under 100 ms on the Fire HD 10.
- [ ] A person who has never seen the app can install it on a Fire Kids tablet and an Alexa Kids Tablet, use it offline and back it up, using only the README.
