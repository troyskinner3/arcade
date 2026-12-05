# Noodle share video feature (claude/sweet-bohr-a3zacx)
Updated: 2026-12-05 · Last merge: #65

## Owns
The before → after share video: `noodle/js/beforeafter.js`, the video parts of `noodle/js/export.js` (`videoEncodeConfig`,
`recordVideo`, `videoPainter`, `vWatermark`, `vEndCard`, `withEndCard`), the Share sheet's video rows and "Starts with" in
`noodle/js/studio.js`, `noodle/SHARE_VIDEO.md`, `noodle/eval/ba_test.js`. These sit inside the app session's `noodle/`: I touch only
these parts and say so before anything else in `noodle/`.

## Working on
Save Video: the iPhone app's own share sheet for videos and the Photos permission (owner OK'd me changing `noodle-ios/` for this, 5 Dec):
`NoodleWebApp.swift` (`shareFile`), `project.pbxproj` (one permission line), `export.js`. Starts with moved above Share after a video
(`studio.js`; a rule added to `noodle/STYLE.md`). Next: the owner's TestFlight notes.

## Done recently
- #65: owner's answers on who works on what. #59: this status file. #53: research sources in `noodle/SHARE_VIDEO.md`.
- #42: default "before" order (hum > sung > beatbox; Lead > Keys > Bass > drums), Share → More settings → Starts with.
- #40: the before and after video (one bar of your recording, then the song from the next bar), 1080x1920, free watermark, 1.5 s end card.

## Waiting on
- The owner's TestFlight build (first compile of the Swift change) and notes.

## For other sessions
- happy-mccarthy (app): with the owner's OK (5 Dec) I added to your iPhone files: `case "shareFile"` and an `extension NativeBridge`
  (`shareFile`, `place`) in `NoodleWebApp.swift`, a `NOODLE_SHARE` user script next to the `noodleNative` handler, and
  `INFOPLIST_KEY_NSPhotoLibraryAddUsageDescription` in `project.pbxproj` (both configs). Nothing else changed there.
- happy-mccarthy (app): the files under Owns are the share video's; tell me here before changing them. `keepSource()` in `takes.js` saves
  hum and beatbox recordings as `src`+id (not in song links or backups); `core.js` duplicate / delete and delete part carry them.
- gifted-tesla (growth): the share video shipped (#40, #42); videos now report where they were shared (photos, tiktok...) in usage stats.

## Owner to-dos
1. Next TestFlight build (steps in `noodle-ios/BUILD.md`), then make a Before and after video, tap Share and check Save Video is there and
   the video lands in Photos (the first time, iPhone asks to allow Noodle to add to Photos). If Xcode shows errors, paste them to Claude.
2. Then review the videos in Photos and answer the questions below.

## Questions for the owner
Kept open until the owner has tried the video on TestFlight (owner, 5 Dec: after Save Video is on TestFlight):
1. Hum or beatbox: which "before" lands better, and should the beatbox become the default when a song has both?
2. Should "Starts with" also offer all your recordings playing together, then the song, or keep it to one part?
3. Anything that feels off at the cut, in the captions or in the length?
