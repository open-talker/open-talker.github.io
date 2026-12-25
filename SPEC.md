# Open Talker — Product spec

This is the source of truth for what to build. `ROADMAP.md` says in what order. If anything here is unclear, conflicts with something else, or conflicts with good AAC practice, ask the maintainer before building.

## 1. Overview and who it's for

Open Talker is a free, open-source AAC (augmentative and alternative communication) app **for Amazon tablets only**. People who are nonverbal or minimally verbal tap pictures, words or typed text, and the app speaks for them.

Many families of autistic children use Amazon tablets because they're affordable and come in kid-proof editions. The app must work for any age, on the Amazon tablets in section 2, online or offline. Phones, iPads and computers are not targets.

A real problem it must help with: a communicator asks for the same thing (say, "juice") over and over, then refuses it when they get it. Their family doesn't know what they actually mean. The app should help families work out moments like this.

### Goals

- Free forever, and truly open source: no accounts, ads, subscriptions, paid services or money-making of any kind.
- Works fully offline, both installed and as a downloaded copy.
- Match the paid AAC apps (Proloquo2Go, LAMP Words for Life, TD Snap, Grid, Speak for Yourself, Avaz, CoughDrop) feature for feature wherever a free app can, and beat them on insights.
- AI that helps families understand communication patterns and grow vocabulary, using any AI they choose, including free ones.
- Two sides: a **communicator side** that is calm, fast and simple, and a **caregiver side** for setup, teaching, insights and AI, behind a lock.

### Design principles

- **Motor planning:** once a button is placed, it never moves. New words go into empty or hidden slots, never by reshuffling.
- **Core words first:** high-frequency words (such as I, you, want, more, stop, help, different, not, go, like, all done, yes, no, hurt) always sit on the home board. Nouns live in category folders.
- **Speed:** a tap starts speech in under 100 ms on the Fire HD 10, the baseline. No loading screens on the communicator side.
- **Calm, autism-friendly design:** no distracting animation, flashing, error sounds or surprise noises. Predictable screens that never change unexpectedly.
- **Built for Amazon tablets:** works in portrait and landscape on every supported screen, from the 8.7-inch Alexa Tablet 8 to the 12-inch Alexa Tablet 12 Pro, with buttons at least 64 px by default.

## 2. Devices

The app supports Amazon tablets only. Amazon ended Fire tablet production in October 2026 and replaced the line with Android-based Alexa Tablets, so there are two families to support.

| Family | Models | System and store | Notes |
| --- | --- | --- | --- |
| **Fire tablets** | Fire HD 10 (the baseline) and Fire Max 11, plus Kids and Kids Pro editions | Fire OS 8 (Android 11) expected; Silk browser; Amazon Appstore; no Google Play | The Fire HD 10 was under $100 new in December 2026, which most families can afford. Fire production ended in October 2026, but Amazon says it will keep supporting them. 1920×1200 screen. |
| **Alexa Tablets** | Alexa Tablet 8 (8.7-inch, 1340×800, 4 GB RAM), Alexa Tablet 11 (2560×1600, 8 GB), Alexa Tablet 12 Pro (2800×1840, 8 GB), plus Kids Tablets in 8.7- and 11-inch sizes | Android with full Google Play, on sale from October 14, 2026 | Faster. Android version, default browser, biometrics and Amazon Kids details aren't published yet. Phase 0 tests them. |

**Baseline and main test device:** the Fire HD 10. Everything must be fast and work fully there.

**Not targets:** tablets slower than the Fire HD 10 (Fire 7, Fire HD 8, older Fire HD 10 generations, Fire OS 7), plus phones, iPads and computers. They may work, but nothing is designed around them or held back for them.

### Amazon tablet requirements

- **Speech must not depend on one speech feature.** A developer reported `window.speechSynthesis` missing on a Fire HD 10 Kids Pro in Amazon's Web App Tester, and Fire tablets' system voice may not be available to apps. Alexa Tablets probably have Google's text-to-speech, but that's unconfirmed. The layered speech engine (section 3) solves this. Phase 0 tests every route on real tablets of both families.
- **Performance budget:** first load under 3 seconds on the Fire HD 10 over home Wi-Fi. Load each board's pictures only when the board opens. Keep pictures small (SVG or images no larger than 256×256). Avoid heavy CSS effects such as blur, large shadows and animation.
- **Kids editions:** many families use Amazon Kids profiles. The app must work for a child in an Amazon Kids profile on both families, either as a parent-approved website or as an app the parent adds in the Parent Dashboard. Document the setup steps with screenshots.
- **Kids' cases:** thick foam cases cover the screen edges, so keep important controls away from them.
- **Keeping the child in the app:** document the best option for each family (Amazon Kids, or Android screen pinning where available).
- **Built-in Alexa:** both families have Alexa, and Alexa Tablets have Alexa+ built into the system. Test whether the app saying "Alexa" out loud wakes the tablet's own assistant.
- **Distribution options to compare in Phase 0:**
    1. the website in Silk (Fire) or Chrome (Alexa Tablets), installed to the home screen
    2. an Android app package wrapping the same web code, on the Amazon Appstore (Fire) and Google Play (Alexa Tablets), and as a direct download
    3. an Amazon Appstore web app, if the Appstore still accepts them
    - The Amazon Appstore still runs on Fire tablets, though it shut down on regular Android phones in August 2025.

## 3. Tech stack, hosting, speech and offline

Plain HTML, CSS and JavaScript with no framework and no build step to run. It must run straight from GitHub Pages, and a beginner must be able to read and edit it.

### Ways to run it

1. **Website:** hosted free on GitHub Pages.
2. **Installed web app:** a Progressive Web App (manifest plus service worker), installed to the home screen from Silk or Chrome, and fully offline after the first load.
3. **Android app package (the downloadable offline edition):** the same web code in a thin Android wrapper, attached to every GitHub Release and offered through the Amazon Appstore and Google Play. Once installed, it needs no internet. It can use the tablet's native text-to-speech where one exists.
4. Phase 0 decides which of these is the main route for each tablet family (section 2).

### Layered speech engine

Speech must work on every device, including ones with no working system voice. When a button is tapped, the app plays the first of these that's available:

1. **Family recording** on that button, which always wins.
2. **Pre-made audio clip** for the button's spoken text:
    - The starter vocabulary ships with clips made at build time from an openly licensed voice. Confirm the voice's license in Phase 0.
    - New words get a clip when a caregiver adds them, made on the device with an open neural voice if it can run there (Phase 7), or with the system voice where the browser can record it.
    - Clips play instantly and sound the same on every device.
3. **The tablet's own voice:** native text-to-speech in the Android app package, or `speechSynthesis` in the browser, whichever works. It has a voice picker plus rate, pitch and volume, and handles voices that load late.
4. **Fallback for typed text** on a device with no system voice: an on-device neural voice (Phase 7). Until that exists, speak word by word from clips and show the text full screen.

Other speech rules:

- Avoid mixing two different voices within one message. If every word in a message has a clip from the same voice, play the clips. Otherwise, use the device voice for the whole message where it exists.
- Use an audio format every target browser plays. Test this; MP3 is the safe default.
- Optional **voice styles** (quiet, normal, loud, excited, sad) adjust rate, pitch and volume. Paid apps such as Avaz offer AI emotional tones; this is the free approximation.

### Building blocks

- **Storage:** IndexedDB for boards, images, audio and logs, through one small wrapper module. Call `navigator.storage.persist()` and show storage status in settings.
- **Open standard:** import and export Open Board Format (.obf and .obz), so boards move to and from other AAC apps.
- **Code layout:** `index.html`, `manifest.json`, `sw.js`, `/css`, `/symbols`, `/audio`, `/js` (modules such as `storage`, `speech`, `boards`, `editor`, `log`, `insights`, `ai`, `access`, `print`, `sync`), `/tools` (dev-only scripts), `/tests`.

### Symbols and licenses

| Symbol set | License | How it's used |
| --- | --- | --- |
| Mulberry Symbols | CC BY-SA 4.0 | Bundled. The default set. |
| OpenMoji | CC BY-SA 4.0 | A small set is bundled, for words Mulberry has no picture for (see `docs/VOCABULARY.md`). |
| ARASAAC | CC BY-NC-SA 4.0 (non-commercial) | **Never bundled.** Optional online search through ARASAAC's public API. Images are cached only when a caregiver picks one, and the license is stored with each. |
| Family photos and AI-made pictures | Belong to the family | Stored only on the device. |

The OpenSymbols API is not used, because it requires a secret key kept on a server, and this app has no server.

- **Skin tone and hair options:** where a symbol set offers variants, let families pick the skin tone and hair color used for people symbols.
- **Smart symbol suggestions:** when a caregiver types a button label, suggest matching symbols automatically.

### License

Code: GPL-3.0. Bundled symbols and voices keep their own licenses. Credits and licenses for every symbol set, voice and library appear on the About screen.

## 4. Communicating

The communicator side is a grid of picture buttons that builds and speaks messages.

- **Board grid:** picture plus word on each button, with grid size adjustable from 1×2 up to 8×12.
- **Message bar:** tapped words collect at the top with their pictures. Buttons for Speak, Backspace, Clear and Repeat last. A setting chooses speaking each word on tap, the whole message on Speak, or both.
- **Word highlight:** each word lights up as it is spoken.
- **Message history:** a list of recently spoken messages, to re-speak with one tap.
- **Favorites:** saved messages, with one-tap access.
- **Home board and folders:** core words on Home. Folders for Food, Drinks, Feelings, Body, People, Places, Play, Clothes, Bath and Bathroom, Animals, School, Questions and About Me. Folder buttons look different from word buttons. Home and Back are always visible.
- **Color coding:** modified Fitzgerald Key by default (people yellow, actions green, describing words blue, things orange, social words pink, questions purple, "not" and "stop" red). Colors are editable.
- **Starter vocabulary:** a ready-made core board based on a published core vocabulary list (see `docs/AAC-PRINCIPLES.md`), plus starter folders. It must include words for more than asking for things: something else, not that, I don't know, help, break, all done, hurts, where, feelings, yes and no.
- **About Me page:** name, age, family, likes, dislikes, "I communicate with this app," and medical or emergency info, shown full screen on request.
- **Quick phrases:** one-tap full messages such as "I need a break" and "I'm hungry," editable.
- **Yes / No / Maybe board:** three huge buttons, one tap away from anywhere.
- **Body map:** tap where it hurts on a body outline, and it speaks "My ___ hurts."
- **Choice maker:** a caregiver snaps 2 to 4 photos on the spot, and the communicator picks one.
- **Visual schedule and First-Then board:** picture steps for routines, with done checkmarks.
- **Visual timers:** a calm countdown ("bath ends in 5 minutes"), shown as a shrinking color, with an optional gentle sound at the end. It can be started from a schedule step.
- **Scripts and social stories:** step-by-step picture pages for situations (haircut, doctor, fire drill), read aloud one page at a time.
- **Visual scene displays:** a photo (like the kitchen or bathtub) with tappable hotspots that speak.
- **Keyboard mode:** for people who can spell, in ABC or QWERTY layout:
    - word prediction that learns from their own usage, on the device
    - Speak as You Type (each word spoken as it's finished)
    - abbreviation expansion, so "brb" becomes "be right back"
    - typed text can be spoken and saved as a phrase
- **Grammar helpers:** long-press a word for forms like eat, ate, eating, or cat, cats. Automatic plurals and verb endings can be turned on.
- **Show to listener:** displays the current message full screen in large text, for noisy places or listeners with hearing loss.
- **Share a message:** send the current message as text, or as an audio file, through the device's share menu (Web Share API where supported).
- **Smart speaker buttons:** a starter folder of phrases like "Alexa, play music" and "Hey Google, what's the weather," spoken out loud so a nearby smart speaker hears them. Families edit the wake word. Amazon tablets have Alexa built in, so test whether the tablet's own Alexa responds. If it does, the communicator can use Alexa on the same tablet.
- **Two languages at once:** a communicator can use two languages. Each word is spoken in its own language's voice (code switching), with a one-tap language switch.
- **Languages:** the interface and boards can be translated, including regional spellings (US, UK, Canada, Australia), and speech uses any language the device or clip voices support.

## 5. Learning and teaching tools

These help families teach, and help communicators grow, without ever moving a button.

- **Word finder:** search any word to see where it lives. The app highlights each button to tap in order (Home → Drinks → juice), so a caregiver can model it or the communicator can learn the path. It works for hidden words too.
- **Focus mode:** pick a list of target words for a session. Every other button grays out but stays in place. Save lists for reuse, such as "bath time words."
- **Babble mode:** temporarily shows every hidden word so the communicator can explore freely. Babble taps are logged separately.
- **Starting levels:** begin with a small set of visible words (for example 12, 24 or 48), each already in its final position, then reveal more in planned stages. Presets follow the starter vocabulary.
- **Button boost:** temporarily enlarge target words without moving them, for learners still building accuracy.
- **Practice games:** simple cause-and-effect activities for learning to tap accurately, or to use a switch or eye gaze. For example, tap a big button to make a bubble pop and a word play. Targets shrink as accuracy grows.
- **Parent coaching:**
    - a "word of the week" card with tips for modeling it in daily routines
    - short how-to guides on modeling, pausing and responding
    - written in plain language, using the principles in `docs/AAC-PRINCIPLES.md`
- **Printable boards:** print any board, or a whole flip book, at its real layout, so a laminated copy matches the motor plan exactly. Use it for bath, pool, outdoor play, repairs or a dead battery. Output is a print-ready page from the browser's Print or Save as PDF.

## 6. Customization and editing

Caregivers can reshape everything, but only behind a lock the communicator can't open by accident.

- **Caregiver lock:** hold a corner for 3 seconds, then enter the caregiver key (see "Caregiver key" below). Settings, editing, logs and AI live behind it.
- **Button editor:** change the label, spoken text (can differ from the label), picture, color and recorded audio, or hide the button. Warn when a word already exists somewhere else.
- **Real photos:** take a photo of the actual cup, snack, toy or person, or pick one from the gallery, then crop it square.
- **Family voices:** record a voice clip per button, so it can sound like a sibling or parent.
- **Grow without moving:** hidden buttons keep their slot. Revealing them adds vocabulary while every other button stays put.
- **Layout lock (on by default):** existing buttons can't be moved, swapped or deleted, and grids can't be resized. Caregivers can still edit labels, pictures and sounds, hide or reveal buttons, and add words to empty slots without unlocking it.
- **Arrange mode:** the only way to move, swap or delete buttons or resize a grid. It asks for the key again, even inside the caregiver area. It warns that moving breaks learned motor patterns, has undo, logs every change, and relocks when the caregiver leaves it, after 5 minutes idle, or when the app closes.
- **Edit history:** every edit is logged with its date, so families and therapists can see what changed.
- **Undo** for every edit, plus duplicate boards, board templates, and building a board from a typed word list.
- **Profiles:** several communicators on one device, for siblings or a classroom.
- **Display options:** light, dark and high-contrast themes (including a high-contrast symbol set for low vision); text size; label above, below or hidden; picture-only mode; adjustable button spacing and toolbar size for keyguards.
- **Backup and restore:** export everything (boards, photos, audio, logs, notes, reports) as one file, and import it on another device. Automatic backup reminders. Also export or import a single board to share with another family.

### Caregiver key

One key protects the caregiver area and Arrange mode.

- **Setup on first use:** choose a PIN (at least 4 digits) or a password, then optionally add a passkey where the tablet supports one. A passkey unlocks with the tablet's fingerprint or screen lock, so nobody has to remember anything.
- **PIN or password always required:** passkeys may not work on many Amazon tablets. Most Fire tablets lack fingerprint unlock and Google's passkey service. Alexa Tablets have Google Play and may support them. Passkeys are also tied to the site's address. Phase 0 tests both families, in the browser and in the Android app package.
- **Stored safely on the device:** the PIN or password is kept only as a salted hash (PBKDF2 through Web Crypto). Passkeys are kept as a credential id and public key, and checked on the device with no server. Backups carry the hash so the lock comes along. Passkeys may need adding again on a new device.
- **Wrong guesses (built for a child who may tap for hours):**
    - After 5 wrong tries, wait 30 seconds. Each further miss steps the wait up: 1, 2, 5, 10, 15, then 30 minutes. **The wait never goes over 30 minutes.** The count resets after a correct entry.
    - During a wait, the keypad closes and the screen goes back to the communication board. There's no countdown to fixate on, and taps during a wait don't count or add time.
    - The keypad closes by itself after 30 seconds without input.
    - Calm feedback only: no error sounds, red flashes or shaking.
    - **Parent override:** the recovery code skips the wait at any time, for example during a meltdown. On tablets where passkeys work, a fingerprint or screen-lock passkey does too. Keep the recovery code somewhere a parent can reach fast, like a photo on their own phone.
    - Lockouts only affect the caregiver area. The communication board and speech always keep working.
- **Recovery:** a one-time recovery code is shown at setup, to print or save. If the key and code are both lost, "Forgot key" lets an adult reset the key by typing a sentence shown on screen. Boards and data are kept.
- **Optional separate Arrange key:** for schools or therapy, so teachers can edit words while only parents or the speech therapist can move buttons.
- **Honest limits:** this lock stops accidental and curious changes. It can't stop someone with full control of the device, since the data lives in the browser. Say this plainly in the setup screen.

## 7. Accessibility and access methods

The app must work for people who can't tap accurately, or can't tap at all.

- **Touch settings:** select on touch or on release; ignore taps shorter than a set hold time; ignore repeat taps within a set window, for tremors or repeated hitting.
- **Preview before selecting (auditory touch):** touching a button speaks it quietly in a second voice, and lifting the finger selects it. For low vision and motor planning.
- **Switch scanning:**
    - automatic, step and inverse scanning; row-column, column-row or item by item
    - auto-select after a delay
    - the screen itself can act as a switch
    - switches arrive as key presses (such as Space and Enter), including Bluetooth switches
    - spoken cue for each highlighted item, optionally in a second voice through headphones (auditory scanning)
    - a button action to change access method on the fly
- **Dwell select:** hovering for a set time selects, for head pointers, Bluetooth mice and eye-gaze systems that move a pointer. On Alexa Tablets, also test Android's Camera Switches (face gestures as switches) if it's available.
- **Screen readers:** caregiver screens have proper labels for VoiceView (Fire tablets) and TalkBack (Alexa Tablets).
- **Vision:** high contrast, color-blind-safe palettes, adjustable sizes, and respect for the reduced-motion setting.
- **Cognitive load:** picture-only mode, fewer buttons per board, and a layout that never changes unexpectedly.

## 8. Logging, outcomes and insights without AI

The app quietly records communication on the device, so families can see patterns with or without AI. Paid apps charge for this (LAMP uses the separate Realize Language service); here it's free and private.

- **Tap log:** time, word, board, full message spoken, independent, modeled or babble, and profile. Stored on the device only.
- **Modeling mode:** a caregiver toggle for showing words by tapping them (aided language modeling). These taps are logged as modeled, so they never inflate the communicator's own numbers.
- **Context tags:** one tap sets the current situation, such as meal, bath, car, school, bedtime, therapy or outside. It stays set until changed. Families can add their own.
- **Outcome tags:** after a request, caregivers record what happened. Options: gave it and accepted; gave it and refused or ignored; not available; not now; not sure what they meant. Offer a small caregiver-only badge in the message bar, plus a Review Today screen for tagging later. Never pop up anything in front of the communicator.
- **Caregiver notes:** quick timestamped notes with tags like mood, sleep, sick, new place or schedule change.
- **Insights dashboard:**
    - words used per day, week and month, and new words with the date first used
    - most-used words, and core versus folder words
    - time-of-day heatmap, and average words per message
    - what messages do: requesting, refusing, commenting, feelings, questions, social
    - repeated-request bursts (same word 3 or more times in 10 minutes) with their outcomes
    - independent versus modeled use over time
    - layout changes marked on every timeline
    - every number shows its count and date range, and small samples are labeled as small
- **Goals:** caregivers or therapists set simple goals (for example "uses 'help' 5 times a week") and see progress.
- **Charts:** drawn locally with SVG, with no external chart library.
- **Exports:** CSV of the raw log, and a printable one-page summary for therapists, teachers and IEP meetings.
- **Retention:** keep logs 30 days, 90 days, 1 year or forever, plus a Delete All button with confirmation.

## 9. AI assistant features

The app never requires a paid AI. Full prompt wording and rules are in `docs/AI-PROMPTS.md`.

### Ways to connect

1. **Copy and paste (default):** works with Claude, ChatGPT, Gemini or any free AI chat. No setup.
2. **Local AI:** an OpenAI-compatible URL on the home network, such as LM Studio or Ollama. Show clear messages for CORS and http-versus-https errors, with fix steps.
3. **Own API key (optional):** stored only on the device, with a plain warning about cost and privacy.

### For caregivers: understanding and planning

- **Prompt builder:** the caregiver picks a date range and a template, and the app builds the full prompt. It sends summaries, not raw dumps. It uses "the child" or "the person" instead of a name, and only an age range. It always shows a preview of exactly what will be shared.
- **Templates:**
    - Weekly summary
    - What might this word mean? (for example "juice")
    - Next words to teach
    - Patterns and triggers
    - Meeting prep (therapist, teacher or IEP)
    - Progress check
    - Goal ideas
    - Ask anything
- **Board builder and schedule builder:** paste-back JSON loop that adds a new folder, validated and previewed, never moving existing buttons.
- **Script and social story builder:** the same loop, producing a picture story.
- **Picture maker:** builds a prompt for any image AI to make a symbol in a consistent style (flat colors, thick outlines, plain background, no text). The caregiver saves the image and adds it to a button. This fills gaps in the free symbol sets.
- **Reports journal:** caregivers save AI answers with a date and template name, so insights build up over months.

### For the communicator: message help (optional, off by default)

Paid apps added these in 2026 using on-device AI. Here they need local AI or an API key, because copy and paste is too slow mid-conversation.

- **Message help:** turns "want juice" into suggestions like "I want juice, please." The communicator sees the original and up to 3 suggestions, and picks one or keeps their own. Nothing is spoken without their choice.
- **Translate:** speaks the current message in another language.
- **Learns their style:** suggestions use the About Me page and past messages, only on the device or the family's chosen AI.
- **Rules:** AI never adds meaning the communicator didn't choose. The original message is always one tap away, and both are logged.

## 10. Voices, sync and team (advanced)

- **On-device neural voices (experimental):** open-source voices that run in the browser, such as Piper (GPL-3.0 engine since 2025; voices roughly 16–75 MB each, licenses vary per voice) or Kokoro (Apache-2.0; English adult voices only). Use them to make clips for new words, and as the typed-text fallback where there's no system voice. Look for an openly licensed child voice. Test speed on the Fire HD 10.
- **Sync between a family's devices:** without a server, through a sync file in the family's own cloud folder (Google Drive, Dropbox or OneDrive), or by exporting and importing. Merge by last-changed time, and never move buttons during a merge. Ask before overwriting.
- **Team sharing:** a therapist or teacher gets a copy of the boards to prepare new folders or model from their own device, then sends a board file back. The parent previews it before importing.
- **Store listings:** publish the Android app package on the Amazon Appstore (Fire tablets) and Google Play (Alexa Tablets). Google charges a one-time developer fee, so that listing is the maintainer's call; the direct download stays free either way.

## 11. Privacy and safety rules

These are non-negotiable, because families will trust this app with a child's voice and private patterns.

- All data stays on the device by default. No accounts, analytics, tracking or third-party scripts at runtime.
- The only network calls are optional: symbol search when online, AI calls a caregiver turned on, and sync to the family's own cloud folder.
- Nothing goes to any AI without a caregiver turning it on and seeing a preview of exactly what is shared.
- The communicator side has no links out, ads, purchases, chat or social features.
- API keys stay on the device and are left out of exports unless the caregiver opts in.
- Logs, notes, AI tools and settings sit behind the caregiver lock.
- Updates never delete or reshuffle a family's boards. Every data-format change ships with a tested migration and an automatic backup first.
- Speech keeps working with no internet, no AI and no symbol server.

## 12. Open source and community

- The code, docs and bundled assets are all openly licensed and free to copy, change and share.
- No donations, ads or paid tiers are built into the app.
- The repository includes a README written for families, a `CONTRIBUTING.md`, issue templates and a changelog.
- Releases are versioned, and each one attaches the Android app package for Amazon tablets.
- A community board library: shared boards stored as plain files in the GitHub repository, which families can browse and import.
