# Empire Mobile HD

Based on iv-collab/Osdf tag v2.69.0, commit a875ecc. The tag contains Goldfields 2.16.0. This independent build uses version 2.16.0-mobile.1 and package game.epochsofempire.mobile.remaster. The original installation and its saves remain separate.

## Settings

* Start with Mobile Adaptive, Adaptive resolution and automatic frames. The world buffer adjusts to sustained frame times on hardware WebGL while the interface keeps its own resolution.
* For maximum mobile detail try High detail, Sharp and effects on. Sharp caps the world at 3.2 million pixels. For heat or battery concerns try 30 FPS with Battery resolution. Performance, Native, Cinematic and Compatibility use their own resolution rules.
* Use Reduced combat motion to suppress extra melee movement, hit recoil and the new impact flourishes. Existing game animations remain active.
* An unmounted or mounted melee fighter hitting an enemy combatant in the rear 120 degrees deals 15% extra damage. Shield formations, stationed units, siege, ships and civilians are excluded. Orange marks qualifying hits when effects and full motion are enabled.

## Build

Use Node 20 or newer, JDK 17 or newer, Android platform 35, Build Tools 35.0.0 and zip. Set ANDROID_HOME to the SDK root. From a fresh checkout of the tag run the following after applying the patch.

```sh
npm ci
node --test tests/*.cjs
bash android/build.sh
```

Sign android/build/empire-unsigned.apk with your own persistent Android signing key for distribution. The downloadable test APK uses a local development signature. Future updates require the same signing identity. There is no Cloud Android device in this workspace. Check frame pacing, heat, texture loading, save persistence and film playback on target devices.
