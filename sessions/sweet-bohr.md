# claude/sweet-bohr-a3zacx (the share-video session)
Updated: 2026-12-02 · Last merge: #59

## Owns
The before → after share video: `noodle/js/beforeafter.js`, the video parts of `noodle/js/export.js` (`videoEncodeConfig`,
`recordVideo`, `videoPainter`, `vWatermark`, `vEndCard`, `withEndCard`), the Share sheet's video rows and "Starts with" in
`noodle/js/studio.js`, `noodle/SHARE_VIDEO.md`, `noodle/eval/ba_test.js`. These sit inside the app session's `noodle/`: I touch only
these parts and say so before anything else in `noodle/`.

## Working on
Nothing in progress. Next: the owner's TestFlight notes on the video, then polish rounds (`noodle/SHARE_VIDEO.md` → Action items).

## Done recently
- #59: this status file. #53: research sources in `noodle/SHARE_VIDEO.md`.
- #42: default "before" order (hum > sung > beatbox; Lead > Keys > Bass > drums), Share → More settings → Starts with.
- #40: the before and after video (one bar of your recording, then the song from the next bar), 1080x1920, free watermark, 1.5 s end card.

## Waiting on
- The owner's TestFlight notes (questions below).

## For other sessions
- happy-mccarthy (app): the files listed under Owns are the share video's; please tell me here before changing them, and I'll do the
  same for anything else in `noodle/`. `keepSource()` in `takes.js` addTake saves hum and beatbox recordings as `src`+id (not in song
  links or backups); `projDuplicate` / `projDelete` in `core.js` and delete part in `studio.js` carry them. Owner agreed this split
  (2 Dec); details in `noodle/SHARE_VIDEO.md` → Who works on it.
- gifted-tesla (growth): the share video shipped (#40, #42); `noodle/GROWTH.md` item 1 already says step 1 is built. Direct posting to
  TikTok / Reels and the end card's install source tag come later (`noodle/SHARE_VIDEO.md` → Action items).

## Owner to-dos
1. On TestFlight, try the Before and after video with a real hum, a beatbox and a song tapped in by hand; send notes.
2. Make one song both ways (Share → More settings → Starts with: the hum, then the beatbox) and say which lands better.

## Questions for the owner
Kept open until the owner has tried the video on TestFlight (owner, 2 Dec: "will review soon").
1. Hum or beatbox: which "before" lands better, and should the beatbox become the default when a song has both?
2. Should "Starts with" also offer all your recordings playing together, then the song, or keep it to one part?
3. Anything that feels off at the cut, in the captions or in the length?
