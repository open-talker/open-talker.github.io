# Tablet test

This test shows how Open Talker should run on a tablet. Each run takes about 2 minutes and ends with a 12-character code. Send back the code for each place, or a photo of the results screen. "It wouldn't open" is a useful result too.

Turn the volume up before you start. If you only have 10 minutes, do A and B.

## A. Silk, the tablet's web browser

1. Open **Silk** and go to `open-talker.github.io`.
2. Tap **Tablet test**, then **In Silk, the tablet's web browser**. Follow the steps.
3. At the end, it asks you to try again with no internet. Turn on airplane mode, close Silk, open the page again and pick the same place.
4. Write down the new code. Turn airplane mode off.

## B. The test app

1. On the tablet, open **Settings > Security & Privacy > Apps from Unknown Sources > Silk Browser** and turn on **Allow from this source**. The wording may differ a little.
2. In Silk, open the results screen from part A and tap **Download the tablet test app**.
3. Open the downloaded file and tap **Install**, then **Open**. If it says "App not installed", remove the older Tablet Test app first.
4. Turn on **airplane mode**, tap **In a normal profile** and follow the steps.
5. Write down the code. Turn airplane mode off, and turn **Allow from this source** off again.

## C. The home-screen icon

1. In Silk, on the results screen, tap **Add this page to the home screen**. If that button isn't there, look in Silk's menu for "Add to Home Screen" or "Install".
2. Open the new icon, tap **From the icon on the home screen** and follow the steps, including airplane mode.

If there's no way to add it, send back "no home-screen option".

## D. The web page in an Amazon Kids profile

1. In the child's profile, open the **Grownups** menu at the top right, then **Manage Content > Web content**. Enter the adult profile's PIN.
2. Add `open-talker.github.io` and tap **Done**. If there's nowhere to type an address, add it at parents.amazon.com, in the child's settings, under the web browser options.
3. Open the page in the child's profile, tap **In an Amazon Kids profile** and follow the steps.

## E. The test app in an Amazon Kids profile

1. Open **Grownups > Manage Content**. Look for **Tablet Test** under **Library** and **Device storage**, select it and tap **Done**.
2. Open it in the child's profile, in airplane mode, and follow the steps.

If it isn't listed, send back "the app can't be shared with Kids". That's quite possible, and it matters (see below).

## F. Amazon's Web App Tester (only if we still have questions)

Install **Amazon Web App Tester** from the Appstore, enter `https://open-talker.github.io/device-test/` and run the test there.

## Pick a voice (once)

Go to `open-talker.github.io`, tap **Pick a voice** and send back the number you like best.

## Reading the codes

Run `node tools/read-test-code.mjs` followed by one or more codes. A mistyped code is caught, not misread.

## What the results decide

| If we find | Then |
| --- | --- |
| The test app speaks with the tablet's own voice | The Android app is the main route on Fire tablets. It can say words that have no clip, and its data is separate from the browser's. |
| The test app can't be shared with Amazon Kids | The app needs a (free) Amazon Appstore listing early, in Phase 1 instead of Phase 8. |
| The home-screen icon works offline | The installed web app is a good backup route, with nothing to download. |
| Neither route has a built-in voice | Clips carry all speech until the on-device voice in Phase 7. |
| "Alexa" wakes this tablet | Smart speaker buttons can use the tablet itself, and need a warning. |
