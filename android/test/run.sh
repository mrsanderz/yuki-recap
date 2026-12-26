#!/bin/bash
# Usage: SDK=/path/to/android-sdk android/test/run.sh [29|35|36 ...]   (needs JDK 21)
# Tests the app on the JVM with Robolectric: the real manifest, resources and code from a freshly built APK, no phone or emulator.
# ONLY=name runs one test, ICON=x.png also draws the launcher icon there.
# The jars in jars.txt (700 MB, mostly three versions of Android itself) are downloaded once into $CACHE.
set -euo pipefail
cd "$(dirname "$0")/../.."
CACHE=${CACHE:-$HOME/.cache/yuki-recap}; mkdir -p "$CACHE"; O=$(mktemp -d); trap 'rm -rf "$O"' EXIT
while read -r sum path; do
  f=$CACHE/${path##*/}; [ -f "$f" ] && continue; echo "downloading ${path##*/}"
  # Maven Central limits large downloads per address; Google keeps a public copy of it and also hosts androidx
  for base in https://repo1.maven.org/maven2 https://maven-central.storage-download.googleapis.com/maven2 https://dl.google.com/android/maven2; do curl -fsSL -o "$f.part" "$base/$path" 2>/dev/null && break; done
  echo "$sum  $f.part" | sha256sum -c --quiet - && mv "$f.part" "$f"
done < android/test/jars.txt
CP=; while read -r _ path; do n=${path##*/}; case $n in android-all-*) continue;; *.aar) unzip -qp "$CACHE/$n" classes.jar > "$O/${n%.aar}.jar"; CP+="$O/${n%.aar}.jar:";; *) CP+="$CACHE/$n:";; esac; done < android/test/jars.txt
CP+=$(ls "$SDK"/platforms/*/android.jar | tail -1)
OUT=$O/app.apk android/build.sh > "$O/log" 2>&1 || { cat "$O/log"; exit 1; }
mkdir -p "$O/c/com/android/tools"; printf 'android_resource_apk=%s\nandroid_merged_manifest=%s\nandroid_custom_package=app.yukirecap\n' "$O/app.apk" "$PWD/android/AndroidManifest.xml" > "$O/c/com/android/tools/test_config.properties"
javac -nowarn --release 17 -cp "$CP" -d "$O/c" android/src/app/yukirecap/*.java android/test/*.java 2>&1 | grep -v -e '^Note:' -e '^Picked up' || true
java -Xmx1500m --add-opens java.base/java.io=ALL-UNNAMED -Drobolectric.offline=true -Drobolectric.dependency.dir="$CACHE" -Drobolectric.enabledSdks="$(IFS=,; echo "${*:-29,35,36}")" -Drobolectric.alwaysIncludeVariantMarkersInTestName=true -cp "$O/c:$CP" app.yukirecap.AppTest 2>&1 | grep -v '^Picked up'
