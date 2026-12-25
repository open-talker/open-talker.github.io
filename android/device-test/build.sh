#!/usr/bin/env bash
# Builds the tablet test app from the tablet test page. Needs Java 17 and the Android SDK, and downloads nothing.
# GitHub runs this by itself after each change (see .github/workflows/tablet-test-app.yml).
set -euo pipefail
cd "$(dirname "$0")"

newest() { ls "$1" | grep -E "$2" | sort -V | tail -n 1; }
if [ -n "${ANDROID_HOME:-}" ]; then
  tools="$ANDROID_HOME/build-tools/$(newest "$ANDROID_HOME/build-tools" '^[0-9.]+$')"
  : "${ANDROID_JAR:=$ANDROID_HOME/platforms/$(newest "$ANDROID_HOME/platforms" '^android-[0-9]+$')/android.jar}"
  PATH="$tools:$PATH"
fi

rm -rf build
mkdir -p build/assets build/classes build/dex
cp -r ../../device-test build/assets/device-test

echo "1. Packing the page, icon and settings"
aapt2 compile --dir res -o build/res.zip
aapt2 link -o build/unsigned.apk -I "$ANDROID_JAR" --manifest AndroidManifest.xml -A build/assets build/res.zip

echo "2. Building the code"
find src -name '*.java' > build/sources.txt
javac -Xlint:-options -encoding UTF-8 -source 11 -target 11 -classpath "$ANDROID_JAR" -d build/classes @build/sources.txt
find build/classes -name '*.class' > build/classes.txt
d8 --release --min-api 28 --lib "$ANDROID_JAR" --output build/dex @build/classes.txt
jar --update --no-manifest --file build/unsigned.apk -C build/dex classes.dex

echo "3. Signing it with a throwaway test key"
zipalign -f -p 4 build/unsigned.apk build/aligned.apk
keytool -genkeypair -keystore build/test.keystore -storepass android -keypass android -alias test \
  -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Open Talker tablet test"
apksigner sign --ks build/test.keystore --ks-pass pass:android --out build/tablet-test.apk build/aligned.apk
apksigner verify --min-sdk-version 28 build/tablet-test.apk
echo "Done: android/device-test/build/tablet-test.apk"
