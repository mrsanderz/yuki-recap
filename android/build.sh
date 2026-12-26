#!/bin/bash
# Usage: SDK=/path/to/android-sdk android/build.sh   -> dist/yuki-recap.apk
# The signing key is made on first use. Keep android/release.jks: updates must be signed with the same key.
set -euo pipefail
cd "$(dirname "$0")/.."
BT=$(ls -d "$SDK"/build-tools/* | tail -1); JAR=$(ls "$SDK"/platforms/*/android.jar | tail -1); O=$(mktemp -d); trap 'rm -rf "$O"' EXIT
mkdir -p "$O/assets" "$O/classes" dist; cp index.html engine.js cards.js app.js resorts.js japan.js "$O/assets/"
"$BT/aapt2" compile --dir android/res -o "$O/res.zip"
"$BT/aapt2" link -o "$O/a.apk" -I "$JAR" --manifest android/AndroidManifest.xml -A "$O/assets" "$O/res.zip"
javac -nowarn --release 11 -cp "$JAR" -d "$O/classes" $(find android/src -name '*.java')
"$BT/d8" --release --min-api 29 --lib "$JAR" --output "$O" $(find "$O/classes" -name '*.class')
(cd "$O" && zip -qj a.apk classes.dex)
"$BT/zipalign" -f 4 "$O/a.apk" "$O/b.apk"
[ -f android/release.jks ] || keytool -genkeypair -keystore android/release.jks -alias yuki -storepass yukirecap -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Yuki Recap"
"$BT/apksigner" sign --ks android/release.jks --ks-pass pass:yukirecap --out dist/yuki-recap.apk "$O/b.apk"
rm -f dist/*.idsig
"$BT/apksigner" verify --verbose dist/yuki-recap.apk | head -4
