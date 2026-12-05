# Noodle: before → after share video

The share video that sells Noodle by itself, and the faceless videos we post on TikTok, Reels and Shorts. Started 28 Nov 2026 from
`briefs/share-video.md`. Future sessions: read this before touching the share videos (`js/beforeafter.js`, `js/export.js`); log each
round's decisions here and tick action items off. **agreed** = owner confirmed; **proposed** = waiting on the owner.

## What it is (v1, built 28 Nov)
- **Before:** one bar of the first part recorded with the mic (hum, beatbox, singing), exactly as recorded: light clean-up (no rumble), turned
  up to sit just under the song, never sped up or tuned. Caption **"So I went like this…"**, the recording drawn as a waveform while it plays,
  the beats of the bar as dots. (agreed)
- **The cut:** a hard cut on the next downbeat; the song picks up at the **next bar**, so it flows straight on from the recording. A short
  white flash on the cut. Caption **"To make this."** (agreed: the owner's wording, to be tuned; custom captions are an idea for later)
- **After:** the song from that bar, the parts as lanes with a playhead, up to about 15 s in all (2–8 bars), ending on a bar line with the last
  notes ringing out. Near the song's end it carries on from bar 1. (agreed: start of the song)
- **Fast songs:** when a bar is shorter than 2 s (above 120 BPM) the before is 2 bars, so there is time to hear it. (agreed for now; the owner
  may move the threshold after testing)
- **Which part comes first** (agreed 28 Nov): parts recorded with the mic first, hummed, then sung, then beatboxed (earliest first within
  each). With no mic recording (drawn, Play Pad, typed): that part on its own, Lead, then Keys and other tune parts, then Bass, then drums,
  then the whole song comes in. Every song can make the video.
- **Choosing it** (owner, 5 Dec; was a More settings group from 28 Nov, which looked out of place and promised more than one setting):
  once a Before and after video is made, **Starts with** shows above Share (only when there are 2+ choices): the song's mic parts
  ("Lead (hummed)", "Drum kit (beatboxed)"), or its parts when nothing was recorded. Tapping one plays its bar; going back with a new pick
  makes the video again. The choice is kept with the song (`S.baPart`). Other ideas offered: a ••• on the Before and after row.
- **Size:** 1080×1920 when the phone can encode it, else 720×1280. (agreed)
- **Free vs Pro:** the video is free. Free videos carry a small see-through Noodle mark (top left, clear of the apps' buttons) and end on a
  1.5 s card ("Free on the App Store"); Pro has neither. No audio tag ever. (agreed 28 Nov; in `PRO.md` as proposed until confirmed there)
- **Share sheet:** "Before and after" and "Song video" (the whole song, as before) are both rows. (agreed)
- **Usage events:** `export` with `video ba <hum|beatbox|sing|part>` and the length in seconds; `export` `video ba pick <type>` when Starts
  with is changed; `export` `shared <kind>` when the share sheet
  sends it somewhere (iPhone doesn't say where). No new event names, so no takes-service change. Privacy texts say kind and length.

## After a video is made (owner, 5 Dec)
- Just one **Share** button: no "Save to Files", no "Your video is ready…" text (agreed). Where a browser can't share files (some desktop
  browsers), Save to Files and the text still show, so there is a way out. Audio keeps both buttons.
- **Photos is the most important place for videos (owner).** The share sheet on the owner's phone had no Save Video. Findings (5 Dec):
  the web share sheet (Web Share API) in Safari and in app web views has dropped "Save Image" / Save to Photos since iOS 16 (WebKit
  bugs [255544](https://bugs.webkit.org/show_bug.cgi?id=255544), [255641](https://bugs.webkit.org/show_bug.cgi?id=255641); Apple
  [forum thread](https://developer.apple.com/forums/thread/729782)); text shared beside a file is also reported to remove it. Saving to
  Photos from an app also needs the photo-library-add permission text in the app (`NSPhotoLibraryAddUsageDescription`; without it, saving
  crashes: [Titanium report](https://jira-archive.titaniumsdk.com/MOD-2398)), and Noodle's app has none.
  Done (owner OK'd this session doing it, 5 Dec): in the iPhone app, Share hands an MP4 video to Swift (`shareFile` in
  `NoodleWebApp.swift`), which writes it to the temp folder and opens Apple's own share sheet (it lists Save Video); the app now has the
  permission text "Noodle saves your videos to Photos." (`NSPhotoLibraryAddUsageDescription`). Builds that have this set `NOODLE_SHARE`;
  older builds and the web keep the web share sheet, with the video shared alone (no title or text). When the sheet closes the app says
  whether it was shared and where, as one word from a fixed list (photos, messages, tiktok, instagram, youtube, capcut, files, other...):
  usage event `export` `shared <kind> <where>`. Not compiled here (no Xcode): the owner's next build is the first compile.

## Who works on it (owner, 2 Dec)
- The share-video session (`sessions/sweet-bohr.md`) owns the video's parts inside the app session's `noodle/` (listed there under Owns);
  the app session writes in its own status file before changing them, and the share-video session does the same for anything else in
  `noodle/`. (agreed)
- The architecture-review fixes stay with the app and takes-service sessions; this session stays on the share video. (agreed)

## How it works (for sessions)
- `keepSource(tr)` (after every take, `takes.js` addTake) saves a mic part's recording as `src`+id in the takes store, with `srcAlign` (the
  second in the recording where the part's first step is) and `srcBpm`. Vocals already keep theirs (`vox`+id, `va`). `src` recordings are not
  in song links or `.noodle` backups (nothing new leaves the phone); duplicate and delete carry them.
- `baMix()` builds the audio (before bar + song slice) and `_ba` (cut time, window, type); `baPainter()` draws the frames; `recordVideo()`
  takes a painter. Test: `eval/ba_test.js` (frames in `eval/results/ba_*.png`).

## Action items
- [x] Step 1: before → after video, 1080×1920, watermark, 1.5 s end card, kept hum and beatbox recordings, events, test. (28 Nov)
- [x] Step 1b: default order and More settings → Starts with. (28 Nov)
- [ ] **Owner:** try it on TestFlight with a real hum, a beatbox and a drawn song; send notes (what feels off at the cut, the captions, length).
- [ ] **Owner:** make one song both ways (More settings → Starts with: the hum, then the beatbox) and say which lands better.
- [ ] Step 2: polish rounds with the owner: the hum's pitch line turning into the notes at the cut, caption style and timing, loudness.
- [ ] Step 3: better "before" pictures for parts with no recording: Play Pad presses, the drawn line being drawn.
- [ ] Step 4: post straight to TikTok (Share Kit; needs a TikTok developer app, their review and Photos access) and Instagram Reels (Meta app
      ID, "Go Live"). Both free; **Owner:** create the TikTok developer app and the Meta app when we get there (Claude writes the steps). A source tag on the end card's link to count installs.
- [ ] Later: custom captions; templates; include `src` recordings in `.noodle` backups (owner to decide).

## Open questions
- After TestFlight: hum or beatbox as the default before (the owner wants to hear both)? Does the 2-bar threshold for fast songs feel right?
- Should "Starts with" offer all your recordings together (a voice-memo of everything, then the song)? Owner leaned to one part (28 Nov).

## Research notes (28 Nov)
- The first 1.5–2 s decide whether people keep watching; showing the result early does well (vendor data, not platform data). Many views start
  muted, so the captions must carry it without sound.
- 1080×1920, 9:16; keep text out of the bottom and right edges (each app's buttons).
- TikTok Share Kit (iOS) opens TikTok with the video from Photos (Photos access needed); Instagram's `instagram-reels://share` needs a Meta app ID.
- No common, documented "hum → song" before/after format found on TikTok: open space.
- Sources (read 28 Nov 2026): [TikTok Share Kit iOS](https://developers.tiktok.com/docs/en/share-kit-ios-quickstart-v2),
  [TikTok Video Kit iOS](https://developers.tiktok.com/docs/en/video-kit-ios-video-kit-with-swift),
  [Instagram Sharing to Reels (iOS)](https://developers.facebook.com/docs/ios/sharing-to-reels-instagram/),
  [hook timing (dev.to)](https://dev.to/bulkdl/hook-engineering-the-science-of-the-first-3-seconds-in-short-form-video-2026-2jp9),
  [Opus: 34k-clip hook analysis](https://www.opus.pro/blog/tiktok-hooks-that-go-viral-2026) (vendor data),
  [Shorts specs (vidIQ)](https://vidiq.com/blog/post/youtube-shorts-vertical-video), [Shorts safe zone (Kapwing)](https://www.kapwing.com/video-editor/youtube-shorts/safe-zone).
