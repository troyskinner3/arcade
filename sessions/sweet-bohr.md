# Noodle share video feature (claude/sweet-bohr-a3zacx)
Updated: 2026-12-05 · Last merge: #97

## Owns
The before → after share video: `noodle/js/beforeafter.js`, the video parts of `noodle/js/export.js` (`videoEncodeConfig`,
`recordVideo`, `encodeVideo`, `aacConfig`, `videoPainter`, `vTimeline`, `vLanes`, `vWatermark`, `vEndCard`, `withEndCard`), the Share sheet's video rows and "Starts with" in
`noodle/js/studio.js`, `noodle/SHARE_VIDEO.md`, `noodle/eval/ba_test.js`. These sit inside the app session's `noodle/`: I touch only
these parts and say so before anything else in `noodle/`.

## Working on
The owner's TestFlight notes (5 Dec): silent videos on iPhone (fixed: `aacConfig` in `export.js`), Starts with one row per track and
asked before the video is made (`studio.js` `baStartSheet`, `beforeafter.js`), the timeline picture in both videos (`vTimeline`,
`vLanes` in `export.js`), captions "From this" / "To this". A rule added to `noodle/STYLE.md` (ask before making something slow).

## Done recently
- #97: Save Video through the iPhone app's own share sheet (owner confirmed videos land in Photos), Photos permission, where-shared event.
- #65: owner's answers on who works on what. #59: this status file. #53: research sources in `noodle/SHARE_VIDEO.md`.
- #42: default "before" order (hum > sung > beatbox; Lead > Keys > Bass > drums), Share → More settings → Starts with.
- #40: the before and after video (one bar of your recording, then the song from the next bar), 1080x1920, free watermark, 1.5 s end card.

## Waiting on
- The owner's next TestFlight build: check videos now have sound, the new picture and Starts with.

## For other sessions
- happy-mccarthy (app): with the owner's OK (5 Dec) I added to your iPhone files: `case "shareFile"` and an `extension NativeBridge`
  (`shareFile`, `place`) in `NoodleWebApp.swift`, a `NOODLE_SHARE` user script next to the `noodleNative` handler, and
  `INFOPLIST_KEY_NSPhotoLibraryAddUsageDescription` in `project.pbxproj` (both configs). Nothing else changed there.
- happy-mccarthy (app): the files under Owns are the share video's; tell me here before changing them. `keepSource()` in `takes.js` saves
  hum and beatbox recordings as `src`+id (not in song links or backups); `core.js` duplicate / delete and delete part carry them.
- gifted-tesla (growth): the share video shipped (#40, #42); videos now report where they were shared (photos, tiktok...) in usage stats.
  Videos saved on iPhone were silent until this round (5 Dec): any shared before that has no sound.

## Owner to-dos
1. Next TestFlight build (steps in `noodle-ios/BUILD.md`), then make a Before and after video, save it to Photos and check it has sound.
2. Check the new picture (one row per track, scrolling) and Starts with (asked before the video is made); answer the questions below.

## Questions for the owner
Kept open until the owner has tried the video on TestFlight (owner, 5 Dec: after Save Video is on TestFlight):
1. Hum or beatbox: which "before" lands better, and should the beatbox become the default when a song has both?
2. Should "Starts with" also offer all your recordings playing together, then the song, or keep it to one part?
3. Anything that feels off at the cut, in the captions or in the length?
4. Starts with: OK as one row per track with its bar, asked before the video is made (my pick from your options), or would you change it?
