#!/usr/bin/env bash
# Builds the Android app from the website's own files. Needs Java 17 and the Android SDK, and downloads nothing.
# GitHub runs this by itself after each change (see .github/workflows/android-app.yml).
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

echo "1. Packing the pages, pictures and sounds"
# files.js lists everything the app needs, so the app and the website's offline copy always match.
{ echo files.js; sed -n 's/^  "\([^"]*\)": .*/\1/p' ../files.js; } > build/files.txt
tar -C .. -cf - -T build/files.txt | tar -C build/assets -xf -
content=$(sed -n 's/^self.VERSION = "\(.*\)";$/\1/p' ../files.js)
aapt2 compile --dir res -o build/res.zip
aapt2 link -o build/unsigned.apk -I "$ANDROID_JAR" --manifest AndroidManifest.xml -A build/assets \
  --version-code "$(date -u +%y%j%H%M)" --version-name "$(date -u +%Y.%m.%d)-$content" build/res.zip

echo "2. Building the code"
find src -name '*.java' > build/sources.txt
javac -Xlint:-options -encoding UTF-8 -source 11 -target 11 -classpath "$ANDROID_JAR" -d build/classes @build/sources.txt
find build/classes -name '*.class' > build/classes.txt
d8 --release --min-api 28 --lib "$ANDROID_JAR" --output build/dex @build/classes.txt
jar --update --no-manifest --file build/unsigned.apk -C build/dex classes.dex

echo "3. Signing it with the early-version key"
# This key is public on purpose. It only lets an early version install over the one before it.
# A secret, permanent key has to replace it before the app stores anything a family made (see docs/DECISIONS.md).
zipalign -f -p 4 build/unsigned.apk build/aligned.apk
apksigner sign --ks early.keystore --ks-pass pass:open-talker --out build/open-talker.apk build/aligned.apk
apksigner verify --min-sdk-version 28 build/open-talker.apk
echo "Done: android/build/open-talker.apk"
