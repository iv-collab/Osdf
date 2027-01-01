#!/usr/bin/env bash
# Build an unsigned APK with standard Android SDK tools.
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK directory}"
bt="$sdk/build-tools/35.0.0"
platform="$sdk/platforms/android-35/android.jar"
(cd .. && node build.cjs --android)
src="build/assets/empire.html"
out="$PWD/build"
[[ -s $src ]] || { echo 'Run npm run build in the game root first.' >&2; exit 1; }
mkdir -p "$out"
tmp=$(mktemp -d "$out/temp.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp"/{classes,assets,dex}
cp -R build/assets/. "$tmp/assets/"
"$bt/aapt2" compile --dir res -o "$tmp/res.zip"
"$bt/aapt2" link -I "$platform" --manifest AndroidManifest.xml -A "$tmp/assets" -o "$tmp/package.apk" "$tmp/res.zip"
java --module jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -Xlint:-options -bootclasspath "$bt/core-lambda-stubs.jar:$platform" \
      -encoding UTF-8 -g:none -d "$tmp/classes" src/game/epochsofempire/mobile/GameActivity.java
"$bt/d8" --lib "$platform" --min-api 31 --release --output "$tmp/dex" "$tmp"/classes/game/epochsofempire/mobile/*.class
zip -q -j "$tmp/package.apk" "$tmp/dex/classes.dex"
"$bt/zipalign" -f -P 16 4 "$tmp/package.apk" "$out/empire-unsigned.apk"
"$bt/zipalign" -c -P 16 4 "$out/empire-unsigned.apk"
echo "Built $out/empire-unsigned.apk"
