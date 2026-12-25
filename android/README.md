# The Android app

The same files as the website, inside a small app, so it installs on a tablet and never needs the internet. It has no added libraries and no permission to go online.

| File | What it does |
| --- | --- |
| `src/.../MainActivity.java` | Shows the talker full screen, and lets it use the tablet's own voice |
| `AndroidManifest.xml` | The app's name, icon and settings |
| `build.sh` | Builds the app into `android/build/open-talker.apk` |
| `try-it.sh` | Installs the app on an emulated tablet and uses it the way a person would |
| `early.keystore` | Signs early versions. It's public on purpose: see "Signing" |

## How a new version gets out

1. Change the app, run `node tools/make-file-list.mjs`, and push to `main`.
2. GitHub builds the app and runs `try-it.sh`. If anything fails, nothing is published.
3. GitHub attaches the app to the **early** release, where the button on the install page points. Pictures and notes from the try-out go to the `android-check` branch.

## Building it yourself

You need Java 17 and the Android SDK (platform 30 or later, with build tools).

1. Set `ANDROID_HOME` to the SDK's folder.
2. Run `bash android/build.sh`.
3. Copy `android/build/open-talker.apk` to the tablet and open it.

## Signing

A tablet only installs an update if it's signed with the same key as the version it already has. Early versions use a key that anyone can see, so it proves nothing about who made an app. Only install Open Talker from the install page.

Before the app stores anything a family made (Phase 2), a secret key replaces it. Everyone will have to remove the early version once.
