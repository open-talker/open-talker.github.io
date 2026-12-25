# CLAUDE.md — Open Talker

A free, open-source AAC (augmentative and alternative communication) app **for Amazon tablets only**. People who can't rely on speech tap pictures, words or typed text, and the app speaks for them. It installs on the tablet and works fully offline.

Many families of autistic children use Amazon tablets, so the app targets two families of them:

- **Fire tablets** (Fire OS): the **Fire HD 10, which is the baseline**, and the Fire Max 11, plus their Kids and Kids Pro editions. It sold new for under $100 in December 2026, which is affordable for most families. Amazon ended Fire production in October 2026 but says it will keep supporting them.
- **Alexa Tablets** (Android with Google Play, on sale from October 14, 2026): Alexa Tablet 8, 11 and 12 Pro, and the Kids Tablets.

It is being built for every family who needs it, so **a bug here can take away someone's voice. Treat correctness, data safety and speed as the top priorities.**

Phones, iPads and computers are **not targets**, and neither are tablets slower than the Fire HD 10 (Fire 7, Fire HD 8, older Fire HD 10 generations, Fire OS 7). They may work, but never design around them or hold the app back for them. Use a desktop browser only as a development tool.

The code is licensed under GPL-3.0.

**This repository is public. Never put personal details about anyone in it:** no names, ages, diagnoses, schools or family stories, in files, commit messages or issues. Write "the first user" or "the communicator" instead. Private notes live in `CLAUDE.local.md` and `private/`, which git ignores. A commit hook (`tools/check-private.mjs`) blocks anything on the private word list.

## Read these first

| File | Read it when |
| --- | --- |
| `SPEC.md` | Always. It is the source of truth for what to build. |
| `ROADMAP.md` | Every session. Work only on the current phase. |
| `docs/AAC-PRINCIPLES.md` | Before any UI, layout or vocabulary work. |
| `docs/DATA-MODEL.md` | Before touching storage, import, export or backups. |
| `docs/AI-PROMPTS.md` | Before any AI feature (Phase 6). |
| `docs/TESTING.md` | Before calling a task or phase done. |
| `docs/DEVICE-TEST.md` | Before running the tablet test, or reading its codes. |
| `docs/VOCABULARY.md` | Before adding words or pictures to the starter boards. |
| `docs/DECISIONS.md` | Before changing an earlier choice. Add every significant new decision here. |

## Working with the maintainer

- Explain things in plain language, step by step, with honest trade-offs and no jargon.
- Testing happens on a **Fire HD 10**, the main test device, and on other Amazon tablets when available. Always give exact steps to test, like "Open the app, tap Drinks, tap Juice. You should hear 'juice'."
- Keep end-of-task summaries short: what changed, what to test, what's next.
- Ask before: adding any dependency, changing a decision in `docs/DECISIONS.md`, changing the data model, or doing anything that could change the layout of a board a family already made.
- If a request conflicts with good AAC practice, or can't work on a Fire or Alexa tablet, say so plainly and offer a better option.

## Non-negotiable rules

1. **Speech always works.** It must work offline, with no AI, no network and no symbol server, and on tablets where the browser or system has no working voice (possibly Fire tablets). Use the layered speech engine in SPEC.md section 3. Nothing may block or delay it.
2. **Never move a button a family placed.** Not in a new feature, a refactor, a migration or an AI-generated board. New vocabulary goes into empty or hidden slots, or a new folder. Only a caregiver in Arrange mode, unlocked with the caregiver key, can move, swap or delete buttons or resize a grid.
3. **Never lose family data.** Every change to stored data bumps `schemaVersion`, ships a migration, saves an automatic backup before migrating, and is tested against a fixture of old data.
4. **Private by default.** No accounts, analytics, tracking, ads, CDNs, web fonts or third-party scripts at runtime. Every library and asset lives in this repo. The only network calls are optional symbol search, sync to the family's own cloud folder, and AI requests that a caregiver turned on and previewed.
5. **Free and open source, for real.** No paid services required, ever. Only add dependencies and assets whose licenses allow free redistribution, and record each one in `docs/DECISIONS.md` and the About screen. Non-commercial (NC) content, such as ARASAAC symbols, is never bundled. It may only be fetched online at the caregiver's request, and its license is stored with each saved image.
6. **The communicator side stays calm and safe.** No links out, purchases, pop-ups, chat, social features or surprise sounds.
7. **AI gives suggestions, never diagnoses.** It must never suggest withholding food, drink, comfort, the AAC device or any other need to force communication. See `docs/AI-PROMPTS.md`.

## Tech rules

- Plain HTML, CSS and JavaScript. No framework, and no build step is needed to run the app from source.
- **One codebase, delivered in the ways Phase 0 proves work on real tablets:**
    1. **Website and installed web app:** hosted on GitHub Pages, opened in Silk (Fire) or Chrome (Alexa Tablets), installed to the home screen as a Progressive Web App (PWA), and fully offline after the first load.
    2. **Android app package:** the same web code inside a thin Android wrapper (for example Capacitor), so it can use the tablet's native text-to-speech if available. Distribute it through:
        - the Amazon Appstore, the only store on Fire tablets
        - Google Play, for Alexa Tablets (Google charges a one-time developer fee, so this is the maintainer's call)
        - a direct download from GitHub Releases
        - Google announced developer verification for apps installed outside Google Play on certified Android devices, rolling out from 2026. Check the current rules before relying on direct installs on Alexa Tablets.
    3. **Inside Amazon Kids profiles:** as a parent-approved website, or as an app the parent adds in the Parent Dashboard.
- The **downloadable offline edition** is the Android app package attached to every GitHub Release. Once installed, it needs no internet.
- Dev-only tooling, such as Node scripts and tests, lives in `/tools` and `/tests` and must have no npm dependencies unless the maintainer approves. The running app never needs it. The Android wrapper's build files live in `/android` and are documented step by step.
- Keep pure logic (storage, migrations, log analysis, prompt building, JSON validation) separate from DOM code, so it can be tested with `node --test`.
- Start every file with a short plain-English comment saying what it does.
- Speed: a tap must start speech in under 100 ms **on the Fire HD 10**, the baseline. If it's fast there, it's fast on every supported tablet. Never show a loading screen on the communicator side, and never let the layout jump.
- Performance budget: first load under 3 seconds on the Fire HD 10 over home Wi-Fi. Load each board's pictures only when it opens. Keep pictures to SVG or images no larger than 256×256. Avoid blur, big shadows and animation, because the Fire HD 10's processor is modest.
- Layout: use `dvh` units, not `100vh`. Add `touch-action: manipulation` to stop double-tap zoom, and `user-select: none` on buttons. Keep important controls away from screen edges, because kids' foam cases cover them.
- Use semantic HTML. Caregiver screens must work with VoiceView (Fire's screen reader) and TalkBack (Alexa Tablets).

## Fire tablet gotchas (Fire OS)

Check all of these on a real Fire tablet in Phase 0 and record what you find.

- **Speech:** a developer reported `window.speechSynthesis` missing on a Fire HD 10 Kids Pro in Amazon's Web App Tester. Amazon's docs say Fire tablets support Android's `TextToSpeech` for apps, but one developer found the voice list empty on Fire OS 8. A likely cause is Android 11's package visibility rule, so the Android package must declare `TTS_SERVICE` in the `<queries>` part of its manifest (see `docs/DECISIONS.md`). Never assume a system voice exists; the pre-made clips must carry speech.
- **Browsers:** Silk is Amazon's Chromium-based browser and may lag behind Chrome. Child profiles use the Amazon Kids browser, where parents approve websites in the Parent Dashboard. There's no Google Play, so no Chrome by default.
- **Fire OS version:** target the version on the main test Fire HD 10 (expected to be Fire OS 8, based on Android 11; confirm in Phase 0). Fire OS 7 and older aren't targets.
- **The main test Fire HD 10 is the baseline.** Record its generation, RAM and Fire OS version in Phase 0, and make everything work there first.
- **Hardware:** the Fire HD 10 has a 1920×1200 screen and a modest processor. Everything supported is at least this fast.
- **No fingerprint or face unlock** on most models, so passkeys may not work. Test, and rely on the PIN and recovery code.
- **App store:** the Amazon Appstore still runs on Fire tablets, though it shut down on regular Android phones in August 2025. Check its current rules for web apps and Android packages.
- **Future:** no new Fire tablets are being made. Watch for the end of Fire OS updates, and keep the Fire build working as long as families use them.

## Alexa Tablet gotchas (Android with Google Play)

These are new (October 2026), so little is published. Check all of these on a real one in Phase 0.

- **Specs:** Alexa Tablet 8 (8.7-inch, 1340×800, 4 GB RAM), Alexa Tablet 11 (2560×1600, 8 GB), Alexa Tablet 12 Pro (2800×1840, 3:2 screen, 8 GB). Kids Tablets come in 8.7-inch and 11-inch sizes with a case and Amazon Kids+.
- **Unknown until tested:** the Android version, the default browser, whether Chrome and Google's text-to-speech are preinstalled, whether the Amazon Appstore is present, biometrics, and how Amazon Kids handles websites and apps.
- **Alexa+ is built in.** Test whether the app saying "Alexa" out loud wakes the tablet's own Alexa. This matters for the smart speaker buttons, and could be a feature or a problem.

## How to work

1. At the start of each session, read `ROADMAP.md` and say which phase and task you're on.
2. Build one task at a time. When it works, tick its checkbox in `ROADMAP.md` and commit with a clear message.
3. Write automated tests for anything that touches family data or analysis. Run them before every commit.
4. At the end of each phase: run the checks in `docs/TESTING.md`, give the maintainer a summary of 10 lines or fewer and the tablet test steps, then **stop and wait**.
5. Don't say something works on a Fire or Alexa tablet unless it was tested on one. Say "needs a tablet check" instead.

## Accuracy

Families, teachers and speech therapists may rely on what this app says.

- Verify facts about AAC practice, licenses, Amazon devices and browser support against official sources. Cite them in `docs/DECISIONS.md`.
- Insights must use precise language: show the counts and date ranges behind every number, always separate modeled taps from independent ones, and say when a sample is too small to mean much.
