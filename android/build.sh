#!/bin/bash
# Usage: SDK=/path/to/android-sdk android/build.sh   -> dist/yuki-recap.apk (or $OUT)
# The signing key is made on first use. Keep android/release.jks: updates must be signed with the same key.
set -euo pipefail
cd "$(dirname "$0")/.."
BT=$(ls -d "$SDK"/build-tools/* | tail -1); JAR=$(ls "$SDK"/platforms/*/android.jar | tail -1); OUT=${OUT:-dist/yuki-recap.apk}; O=$(mktemp -d); trap 'rm -rf "$O"' EXIT
# the page, every script it loads (the fonts of the pixel look are fetched by name), and the fonts with their licences
mkdir -p "$O/assets" "$O/classes" "$(dirname "$OUT")"; cp index.html $(grep -oE 'src="[^":]+\.js"' index.html | cut -d'"' -f2) pixel-tc.js pixel-jp.js "$O/assets/"; cp -r android/fonts "$O/assets/"; cp fonts/pixel-OFL.txt "$O/assets/fonts/"
"$BT/aapt2" compile --dir android/res -o "$O/res.zip"
"$BT/aapt2" link -0 .woff2 -o "$O/a.apk" -I "$JAR" --manifest android/AndroidManifest.xml -A "$O/assets" "$O/res.zip"
javac -nowarn --release 11 -cp "$JAR" -d "$O/classes" $(find android/src -name '*.java')
"$BT/d8" --release --min-api 29 --lib "$JAR" --output "$O" $(find "$O/classes" -name '*.class')
(cd "$O" && zip -qj a.apk classes.dex)
"$BT/zipalign" -f 4 "$O/a.apk" "$O/b.apk"
[ -f android/release.jks ] || keytool -genkeypair -keystore android/release.jks -alias yuki -storepass yukirecap -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Yuki Recap"
"$BT/apksigner" sign --ks android/release.jks --ks-pass pass:yukirecap --out "$OUT" "$O/b.apk"
rm -f "$OUT.idsig"
"$BT/apksigner" verify --verbose "$OUT" | head -4
