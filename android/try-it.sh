#!/usr/bin/env bash
# Installs the app on an emulated Android 11 tablet the size of a Fire HD 10, and uses it the way a person would.
# GitHub runs this before every release, so an app that doesn't open or react to taps is never published.
# It can't show how loud, fast or clear a real tablet is. Only a real tablet can.
# Ends with 0 if everything passed, 1 if the app failed, and 75 if the emulator itself couldn't be started.
set -euo pipefail
cd "$(dirname "$0")"
app=io.github.open_talker
image="system-images;android-30;google_apis;x86_64"
results=build/tried
mkdir -p "$results"
exec 3> "$results/steps.txt" # every step, with its time, to see where it stopped
BASH_XTRACEFD=3
PS4='$(date +%T) '
set -x
note() { echo "$1" | tee -a "$results/results.txt"; }
not_tried() { note "NOT TRIED: $1"; exit 75; }
export ANDROID_AVD_HOME="$HOME/.android/avd" # the tools don't agree on a folder unless they're told
mkdir -p "$ANDROID_AVD_HOME"
PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"

yes | timeout 60 sdkmanager --licenses > /dev/null 2>&1 || true
timeout 300 sdkmanager emulator platform-tools "$image" > "$results/setup.txt" 2>&1 < /dev/null || not_tried "the emulator couldn't be installed"
echo no | timeout 60 avdmanager create avd --force --name tablet --package "$image" >> "$results/setup.txt" 2>&1 || not_tried "the emulated tablet couldn't be made"
config="$ANDROID_AVD_HOME/tablet.avd/config.ini"
sed -i '/^hw\.lcd\./d; /^hw\.initialOrientation/d; /^skin\./d' "$config"
printf '%s\n' hw.lcd.width=1920 hw.lcd.height=1200 hw.lcd.density=240 hw.initialOrientation=landscape >> "$config" # the page is 1280 by 800, as on a Fire HD 10
emulator -avd tablet -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 -cores 4 > "$results/emulator.txt" 2>&1 &
trap 'timeout 30 adb logcat -d -t 4000 > "$results/log.txt" 2>&1 || true; timeout 20 adb emu kill > /dev/null 2>&1 || true' EXIT
sleep 5
kill -0 $! 2> /dev/null || not_tried "the emulator stopped right away"
timeout 240 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 1; done' < /dev/null || not_tried "the emulated tablet didn't start"
size=$(adb shell wm size)
[[ "$size" == *1920x1200* ]] || not_tried "the emulated screen is the wrong size: $size"
adb shell settings put system accelerometer_rotation 0
sleep 5

picture() { adb exec-out screencap -p > "$results/$1.png"; }
screen() { timeout 40 adb shell 'rm -f /sdcard/screen.xml; uiautomator dump /sdcard/screen.xml > /dev/null 2>&1; cat /sdcard/screen.xml' 2>&1 || true; }
fail() {
  screen > "$results/failed-screen.xml" || true
  picture failed || true
  note "FAILED: $1"
  exit 1
}
# Finds a button by its name, and sets x and y to the middle of it.
find_button() {
  local box
  box=$(screen | grep -oE "\"$1\"[^>]*bounds=\"[^\"]*\"" | tail -1 | grep -oE '[0-9]+' | tail -4 | tr '\n' ' ' || true)
  [ -n "$box" ] || fail "finding the button \"$1\""
  local left top right bottom
  read -r left top right bottom <<< "$box"
  x=$(((left + right) / 2))
  y=$(((top + bottom) / 2))
}
tap() { find_button "$1"; adb shell input tap "$x" "$y"; sleep 1.5; }
expect() { # the words that should be on the screen, and what that proves
  local try
  for try in 1 2 3 4 5 6; do
    if [[ "$(screen)" == *"$1"* ]]; then note "ok: $2"; return; fi
    sleep 2
  done
  fail "$2"
}

turn() { # 0 is sideways, 1 is upright
  local try
  for try in 1 2 3; do
    adb shell settings put system user_rotation "$1"
    sleep 4 # reading the screen locks it the way it's facing, so let it finish turning first
    if [[ "$(screen)" == *"rotation=\"$1\""* ]]; then return; fi
  done
  adb shell dumpsys window displays > "$results/displays.txt" || true
  fail "turning the tablet"
}

timeout 120 adb install -r build/open-talker.apk
engine=$(adb shell dumpsys package com.google.android.webview | grep versionName || true)
note "web engine: ${engine%%$'\n'*}"
timeout 60 adb shell am start -W -n "$app/.MainActivity"
expect 'all done' "the talker opens"
picture 1-home
tap want
expect 'Message: want.' "tapping a word adds it to the message"
sound=$(adb shell dumpsys audio | grep "state:started" || true)
[ -n "$sound" ] || fail "sound plays"
note "ok: sound plays"
tap Food
expect 'pizza' "a folder opens"
picture 2-food
tap pizza
expect 'Message: want pizza.' "a word in a folder joins the message"
tap Speak
picture 3-speak
adb shell input keyevent KEYCODE_BACK
expect 'Message: want pizza.' "the tablet's back button doesn't close the talker"
find_button "Grown-ups. Hold for 3 seconds."
adb shell input swipe "$x" "$y" "$x" "$y" 3600
expect 'Buttons on each screen' "holding the corner opens the grown-ups page"
picture 4-grown-ups
tap "Back to talking"
expect 'all done' "back to talking"
turn 1
tap want
expect 'Message: want.' "it works held upright, and a new message starts after speaking"
picture 5-upright
turn 0
adb shell locksettings set-pin 1234 > /dev/null
adb shell input keyevent KEYCODE_SLEEP
sleep 3
adb shell input keyevent KEYCODE_WAKEUP
sleep 3
tap go
expect 'Message: want go.' "after sleeping, it talks without unlocking"
picture 6-after-sleep
errors=$(adb logcat -d | grep -E "Process: io\.github\.open_talker|Uncaught.*appassets" || true)
[ -z "$errors" ] || fail "no errors in the log: $errors"
note "Everything passed."
