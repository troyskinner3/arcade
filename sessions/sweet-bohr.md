# Noodle share video feature (claude/sweet-bohr-a3zacx)
Updated: 2026-12-05 · Last merge: #99

## Owns
The before → after share video: `noodle/js/beforeafter.js`, the video parts of `noodle/js/export.js` (`videoEncodeConfig`,
`recordVideo`, `encodeVideo`, `aacConfig`, `videoPainter`, `vTimeline`, `vLanes`, `vWatermark`, `vEndCard`, `withEndCard`), the Share sheet's video rows and "Starts with" in
`noodle/js/studio.js`, `noodle/SHARE_VIDEO.md`, `noodle/eval/ba_test.js`. These sit inside the app session's `noodle/`: I touch only
these parts and say so before anything else in `noodle/`.

## Working on
Saved / shared notice after the share sheet (owner, 6 Dec): built on this branch, **not merged until the owner says** (more feedback
coming). Touches `export.js` (`noodleShared`, `SHARED_TO`), `NoodleWebApp.swift` (`shareFile` passes `failed`), the privacy texts.

## Done recently
- #99: the before through the track's effects, cut on the drop, Transitions shapes, end card from BRAND.md.
- #98: sound in iPhone videos, Starts with per track before making, timeline picture, From this / To this.
- #97: Save Video through the iPhone app's own share sheet (owner confirmed videos land in Photos), Photos permission, where-shared event.
- #65: owner's answers on who works on what. #59: this status file. #53: research sources in `noodle/SHARE_VIDEO.md`.
- #42: default "before" order (hum > sung > beatbox; Lead > Keys > Bass > drums), Share → More settings → Starts with.
- #40: the before and after video (one bar of your recording, then the song from the next bar), 1080x1920, free watermark, 1.5 s end card.

## Waiting on
- The owner's next TestFlight build: does the example song's cut land on the chorus with no drop in energy?

## For other sessions
- happy-mccarthy (app): with the owner's OK (5 Dec) I added to your iPhone files: `case "shareFile"` and an `extension NativeBridge`
  (`shareFile`, `place`) in `NoodleWebApp.swift`, a `NOODLE_SHARE` user script next to the `noodleNative` handler, and
  `INFOPLIST_KEY_NSPhotoLibraryAddUsageDescription` in `project.pbxproj` (both configs). Nothing else changed there.
- happy-mccarthy (app): `renderMix(K, fade, opt)` in `export.js` has a new optional `opt` (`only`: a Set of part ids to play, `until`: stop
  rendering at that second), used by the before and after video. Without it, it renders exactly as before.
- happy-mccarthy (app): the files under Owns are the share video's; tell me here before changing them. `keepSource()` in `takes.js` saves
  hum and beatbox recordings as `src`+id (not in song links or backups); `core.js` duplicate / delete and delete part carry them.
- gifted-tesla (growth): the share video shipped (#40, #42); videos now report where they were shared (photos, tiktok...) in usage stats.
  Videos saved on iPhone were silent until #98 (5 Dec). The end card now says "Make the song in your head." (BRAND.md).

## Owner to-dos
1. Next TestFlight build (steps in `noodle-ios/BUILD.md`), then make the example song's Before and after again and check the cut.

## Questions for the owner
1. A before recorded with the mic plays as recorded, without the track's effects: keep it raw, or put the track's effects on the voice too?
2. Which ideas next: riser under the before, a seamless loop, a hit on the drop (zoom or bounce), the catchiest bars when there's no drop?
3. (later, after the basics) Hum or beatbox: which before lands better, and should the beatbox be the default when a song has both?
