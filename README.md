# Open Talker

A free, open-source communication app for Amazon tablets, for people who don't speak, or don't speak much. Tap pictures or words, or type, and the app speaks for you.

- **Free forever.** No accounts, ads, subscriptions or in-app purchases.
- **Works offline.** Install it to your home screen, or download it, and it works with no internet.
- **Private.** Everything stays on your device.
- **Made for families.** Use your own photos and recorded voices, track what's working, and get help from any AI you choose.

> This app is being built. Install steps, screenshots and guides will be added as it's finished. See `ROADMAP.md` for progress.

## Using it offline

- **Amazon Fire tablets** (Fire HD 10, Fire Max 11 and Kids editions): setup steps coming soon. Older, smaller Fire tablets may work but aren't supported. Speech works even if the tablet has no built-in voice.
- **Amazon Alexa Tablets** (Alexa Tablet 8, 11, 12 Pro and Kids Tablets): setup steps coming soon.
- **Amazon Kids profiles:** setup steps coming soon.

Set up your boards inside the installed app. This app is made for Amazon tablets only.

Back up regularly from the caregiver settings. Your backup file is the only copy outside the device.

## For developers

- Project rules: `CLAUDE.md`
- What to build: `SPEC.md`
- Build order: `ROADMAP.md`
- Supporting docs: `docs/`
- Trying it on a tablet: `docs/DEVICE-TEST.md`

Run the app locally by serving the folder, for example `python -m http.server 8000`, then open `http://localhost:8000`. That is for development only; real testing happens on Amazon tablets. Run the tests with `node --test "tests/**/*.test.mjs"`. Run `git config core.hooksPath tools/git-hooks` once, so the tests also run before every commit.

## License

Code: GPL-3.0, see `LICENSE`. Pictures and sounds keep their own licenses: see `symbols/README.md` and `device-test/audio/README.md`. The app's About screen will list them all.
