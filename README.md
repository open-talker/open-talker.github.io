# Open Talker

A free, open-source communication app for Amazon tablets, for people who don't speak, or don't speak much. Tap pictures or words, or type, and the app speaks for you.

- **Free forever.** No accounts, ads, subscriptions or in-app purchases.
- **Works offline.** Install it to your home screen, or download it, and it works with no internet.
- **Private.** Everything stays on your device.
- **Made for families.** Use your own photos and recorded voices, track what's working, and get help from any AI you choose.

> **An early version is ready to try.** It speaks 145 words with pictures, in four voices, with 12 or 24 big buttons on a screen. You can't add your own words, photos or voices yet. It hasn't been tested on a real Fire tablet yet either. See `ROADMAP.md` for progress.

## Try it

- **On a Fire tablet:** open `open-talker.github.io/install` in Silk and follow the steps.
- **In any browser:** open `open-talker.github.io`. Hold the corner button at the top right for 3 seconds to change the voice or the number of buttons.
- **On paper:** open `open-talker.github.io/print` on a computer to print the same boards.

## Using it offline

- **Amazon Fire tablets** (Fire HD 10, Fire Max 11 and Kids editions): install the app as shown above. Older, smaller Fire tablets may work but aren't supported. Speech works even if the tablet has no built-in voice.
- **Amazon Alexa Tablets** (Alexa Tablet 8, 11, 12 Pro and Kids Tablets): setup steps coming soon.
- **Amazon Kids profiles:** setup steps coming soon.

Set up your boards inside the installed app. This app is made for Amazon tablets only.

Back up regularly from the caregiver settings. Your backup file is the only copy outside the device.

## For developers

- Project rules: `CLAUDE.md`
- What to build: `SPEC.md`
- Build order: `ROADMAP.md`
- Supporting docs: `docs/`
- Testing a tablet: `docs/DEVICE-TEST.md`
- The Android app: `android/README.md`

Run the app locally by serving the folder, for example `python -m http.server 8000`, then open `http://localhost:8000`. That is for development only; real testing happens on Amazon tablets. Run the tests with `node --test "tests/**/*.test.mjs"`. Run `git config core.hooksPath tools/git-hooks` once, so the tests also run before every commit.

## License

Code: GPL-3.0, see `LICENSE`. Pictures and sounds keep their own licenses: see `symbols/README.md`, `audio/README.md` and `device-test/audio/README.md`. The app's grown-ups page lists them all.
