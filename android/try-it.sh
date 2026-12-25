#!/usr/bin/env bash
# Installs the app on an emulated Android 11 tablet the size of a Fire HD 10, and uses it the way a person would.
# GitHub runs this before every release, so an app that doesn't open or react to taps is never published.
# It can't show how loud, fast or clear a real tablet is. Only a real tablet can.
set -euo pipefail
cd "$(dirname "$0")"
app=io.github.open_talker
image="system-images;android-30;google_apis;x86_64"
results=build/tried
mkdir -p "$results"
PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"

yes | sdkmanager --licenses > /dev/null 2>&1 || true
sdkmanager emulator platform-tools "$image" > /dev/null
echo no | avdmanager create avd --force --name tablet --package "$image" > /dev/null
emulator -avd tablet -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 -cores 4 > "$results/emulator.txt" 2>&1 &
trap 'adb logcat -d -t 4000 > "$results/log.txt" 2>&1 || true; adb emu kill > /dev/null 2>&1 || true' EXIT
timeout 400 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 1; done'
adb shell wm size 1920x1200
adb shell wm density 240 # makes the page 1280 by 800, the same as on a Fire HD 10
adb shell settings put system accelerometer_rotation 0
sleep 5

# Places on the page, turned into places on the screen.
tap() { adb shell input tap $(($1 * 3 / 2)) $(($2 * 3 / 2)); sleep 1.5; }
picture() { adb exec-out screencap -p > "$results/$1.png"; }
screen() { adb shell 'uiautomator dump /sdcard/screen.xml > /dev/null 2>&1; cat /sdcard/screen.xml'; }
note() { echo "$1" | tee -a "$results/results.txt"; }
fail() {
  screen > "$results/failed-screen.xml" || true
  picture failed || true
  note "FAILED: $1"
  exit 1
}
expect() { # the words that should be on the screen, and what that proves
  local try
  for try in 1 2 3 4 5 6; do
    if [[ "$(screen)" == *"$1"* ]]; then note "ok: $2"; return; fi
    sleep 2
  done
  fail "$2"
}

adb install -r build/open-talker.apk
engine=$(adb shell dumpsys package com.google.android.webview | grep versionName || true)
note "web engine: ${engine%%$'\n'*}"
adb shell am start -W -n "$app/.MainActivity"
expect 'all done' "the talker opens"
picture 1-home
tap 174 225
expect 'Message: want.' "tapping a word adds it to the message"
sound=$(adb shell dumpsys audio | grep "state:started" || true)
[ -n "$sound" ] || fail "sound plays"
note "ok: sound plays"
tap 1106 225
expect 'pizza' "a folder opens"
picture 2-food
tap 484 225
expect 'Message: want pizza.' "a word in a folder joins the message"
tap 882 60
picture 3-speak
adb shell input keyevent KEYCODE_BACK
expect 'Message: want pizza.' "the tablet's back button doesn't close the talker"
adb shell input swipe 1845 90 1845 90 3600
expect 'Buttons on each screen' "holding the corner opens the grown-ups page"
picture 4-grown-ups
tap 953 60
expect 'all done' "back to talking"
adb shell locksettings set-pin 1234 > /dev/null
adb shell input keyevent KEYCODE_SLEEP
sleep 3
adb shell input keyevent KEYCODE_WAKEUP
sleep 3
expect 'all done' "after sleeping, the talker is there without unlocking"
picture 5-after-sleep
adb shell settings put system user_rotation 1
sleep 3
picture 6-upright
tap 114 385
expect 'Message: want.' "it still works held upright, and a new message starts after speaking"
errors=$(adb logcat -d | grep -E "Process: io\.github\.open_talker|Uncaught.*appassets" || true)
[ -z "$errors" ] || fail "no errors in the log: $errors"
note "Everything passed."
