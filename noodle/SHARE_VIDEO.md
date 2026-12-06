# Noodle: before → after share video

The share video that sells Noodle by itself, and the faceless videos we post on TikTok, Reels and Shorts. Started 28 Nov 2026 from
`briefs/share-video.md`. Future sessions: read this before touching the share videos (`js/beforeafter.js`, `js/export.js`); log each
round's decisions here and tick action items off. **agreed** = owner confirmed; **proposed** = waiting on the owner.

## What it is (v1, built 28 Nov)
- **Before:** one bar of the first part recorded with the mic (hum, beatbox, singing), exactly as recorded: light clean-up (no rumble), turned
  up to sit just under the song, never sped up or tuned. Caption **"From this"** (owner, 5 Dec; was "So I went like this…"), the recording drawn as a waveform while it plays,
  the beats of the bar as dots. (agreed)
- **The cut:** a hard cut on the next downbeat; the song picks up at the **next bar**, so it flows straight on from the recording. A short
  white flash on the cut. Caption **"To this"** (owner, 5 Dec; was "To make this."). Custom captions are an idea for later. (agreed)
- **After:** the song from that bar, up to about 15 s in all (2–8 bars), ending on a bar line with the last notes ringing out. Near the
  song's end it carries on from bar 1. (agreed: start of the song)
- **The picture of the song** (owner, 5 Dec; both videos): drawn like the project's timeline. One row per track (not per part: the first
  version drew a row per part, about 18 on the owner's song, with names over the notes), the track's name and colour on the left, each part
  a box in the track's colour with its notes, hits or waveform inside, bar numbers and section names on top, about **8 bars on screen**. The
  playhead moves to the middle, stays there while the song scrolls, then moves to the end (16 bars: bars 1–4 it moves, 5–12 the song
  scrolls, the last 4 it moves). Notes light up white as they play. Effect tracks (Mix effects) are left out. (agreed: the owner's design)
- **Fast songs:** when a bar is shorter than 2 s (above 120 BPM) the before is 2 bars, so there is time to hear it. (agreed for now; the owner
  may move the threshold after testing)
- **Which part comes first** (agreed 28 Nov): parts recorded with the mic first, hummed, then sung, then beatboxed (earliest first within
  each). With no mic recording (drawn, Play Pad, typed): that part on its own, Lead, then Keys and other tune parts, then Bass, then drums,
  then the whole song comes in. Every song can make the video.
- **Choosing it** (5 Dec, second round): tapping Before and after, when there are 2+ choices, first shows **Starts with**: one row per
  track, named as on screen with how it was recorded and where it starts ("Bell (hummed) · Bar 1", "Punchy kit (beatboxed) · Bar 3"), the
  best one ticked. Tapping a row picks it and plays its bar; **Make video** makes it. To change it, tap Before and after again. Each
  track gives its first part with sound (with the mic: its first recorded part). The choice is kept with the song (`S.baPart`, a part's id;
  if that part has gone, the same track still counts).
  - Why (owner, 5 Dec, after TestFlight): the list showed every part, so names repeated (Bell ×3, Piano ×4, Pluck ×4); and it showed after
    the video was made, then made it again. The owner offered: A) bar info in the names, B) one choice per track, first part with sound,
    C) other ideas; and asked whether to choose before making it or remake after. Chosen (Claude's recommendation): B with the bar shown
    beside it, chosen before making it (making a 15 s video takes a while on a phone, so asking first means it's made once). (agreed,
    owner 5 Dec: "good for now", likes the preview)
  - History: 28 Nov a More settings group (looked out of place); 5 Dec a Starts with row above Share after the video (duplicate names,
    remade the video).
- **Size:** 1080×1920 when the phone can encode it, else 720×1280. (agreed)
- **Free vs Pro:** the video is free. Free videos carry a small see-through Noodle mark (top left, clear of the apps' buttons) and end on a
  1.5 s card ("Free on the App Store"); Pro has neither. No audio tag ever. (agreed 28 Nov; in `PRO.md` as proposed until confirmed there)
- **Share sheet:** "Before and after" and "Song video" (the whole song, as before) are both rows. (agreed)
- **Usage events:** `export` with `video ba <hum|beatbox|sing|part>` and the length in seconds; `export` `video ba pick <type>` when Starts
  with is changed; `export` `video ba start <type>` when Make video is tapped on Starts with (what it started with); `export` `shared <kind>` when the share sheet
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

## Round 3: energy at the cut, the drop, Transitions, end card (owner, 5 Dec, after a TestFlight video with sound)
- **Owner:** the before (a drawn Bell) played without the track's effects, then the after came in low-passed: the cut felt like a let-down.
  Fix asked: apply all the effects from that stretch of the track to the before.
  **Done:** a before from a part made without the mic (drawn, Play Pad, typed) is now the track on its own through everything the song does
  to it in those bars: its sound, track effects, volume and pan, reverb send, Mix effects and the master (`renderMix(K, false, {only,
  until})`, `baBefore`). A before recorded with the mic stays as recorded (it's the "from this"); see question 1 below.
- **Owner:** best case, the before is the lead as it approaches the chorus, and the after hits right as the chorus drops; asked for ideas.
  **Built (rule 1 below):** the cut lands on the drop. Ideas, best first:
  1. (built) **Cut on the drop:** the first Chorus or Drop section that isn't at the very start; with no sections, the bar where 2+ tracks
     come in at once; with neither, as before (the part's first bar). The before is the chosen track in the bar(s) right before the drop.
     Tracks that play into the drop come first in Starts with, and the after ends with the song instead of going back to bar 1.
  2. (idea) **Riser under the before:** when the Transitions track has a riser or sweep ending on the drop, play it under the before, so
     the tension builds into the cut.
  3. (idea) **Seamless loop:** end the after where it flows back into the before, so the video loops cleanly (platforms count replays).
  4. (idea) **A hit on the drop:** besides the white flash, a quick zoom or bounce of the timeline on the cut and a pulse on each beat of
     the chorus.
  5. (idea) **With no drop, the catchiest bars:** the bar where the part is busiest or repeats most, not just its first bar.
- **Owner:** the Transitions track's boxes were empty. **Done:** they show the same shapes as in the project (risers, sweeps, impacts),
  lit white while they play, like the notes (the owner liked the white notes).
- **Owner:** the end card said "Hum it. Get a song." Noodle is not a humming app (`BRAND.md`). **Done:** "Make the song in your head."
  (BRAND.md's draft promise). The Share row's ⓘ now reads "One part on its own, then the whole song comes in on the drop."
- Owner's answers: (1) hum or beatbox: later, after the basics; (2) one part only (agreed); (3) see above; (4) Starts with per track, asked
  first, with the preview: good (agreed).
- Usage event: `export` `video ba cut <section|jump|none>` (where the cut went), with the video's other events.

## Saved / shared notice (owner, 6 Dec; built, held until the owner says to merge)
- **Owner:** after Save Video the share sheet just closes, so it isn't clear the video went to Photos. Asked for a pop-up like Noodle's
  others ("Video saved to Photos app"), shown only when the save really happened, and a flag when it didn't.
- **How it knows:** Apple's share sheet reports back when it closes: whether the action finished, and an error if it failed
  (`completionWithItemsHandler`: completed + activityError; [Apple docs](https://developer.apple.com/documentation/uikit/uiactivityviewcontroller/completionwithitemshandler),
  read 6 Dec 2026). For Save Video, "finished" is Apple confirming the video was written to Photos. Checking Photos ourselves would need
  full Photos access, which Noodle doesn't ask for (it can only add).
- **Built:** finished → a short toast: "Video saved to Photos", "Saved to Files", "Copied", "Sent with AirDrop", "Sent in Messages",
  "Sent to TikTok"... ("Shared" when the place isn't known, as on the web). Cancelled → nothing. Failed (an error, or the app couldn't
  open the sheet) → "The video didn't save to Photos. Check that Noodle can add to Photos in Settings, then try again." (other places:
  "That didn't go through. Try again."). Usage event `export` `share failed <kind> <where>`; the privacy texts say "whether it went
  through". Swift: `shareFile` passes `failed` to `window.noodleShared(done, to, failed)`; not compiled here.

## Silent videos on iPhone (found and fixed 5 Dec)
- **Owner, 5 Dec:** the first video saved to Photos from TestFlight had no sound.
- **Finding** (Claude, from the owner's file `Example song before and after.mp4`, 5 Dec, with ffprobe): the MP4 has an audio track with all
  of the sound in it (AAC, 48 kHz, 15 s, normal loudness), but its settings header (the AudioSpecificConfig inside the `esds` box) is wrong:
  players read "AAC, object type 0, 0 channels" and play nothing. Cause: iPhone Safari's AudioEncoder hands over its settings
  (`decoderConfig.description`) already wrapped as a whole MP4 ES descriptor (`03 … 04 … 05 02 11 90 …`), and mp4-muxer wraps them a
  second time. Rewriting the two bytes the player reads first to the real settings (`11 90`: AAC-LC, 48 kHz, stereo) made the same file
  play with sound (ffmpeg decoded 1,452,032 samples, mean −14.7 dB).
- **Fix:** `aacConfig()` in `export.js` passes the muxer only the real settings: it unwraps Safari's descriptor, or builds them from the
  sample rate when there are none. Tested in `eval/ba_test.js` with the bytes from the owner's file. Desktop Chrome already gave the bare
  settings, which is why the tests here never heard silence.
- WebCodecs says `description` for AAC is the AudioSpecificConfig ([AAC codec registration](https://www.w3.org/TR/webcodecs-aac-codec-registration/),
  read 5 Dec 2026); Safari giving the whole descriptor is a Safari quirk, so the unwrap stays even if a later iOS fixes it.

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
- [x] 5 Dec: silent videos on iPhone fixed; Starts with one row per track, asked before the video is made; timeline picture (one row per
      track, 8 bars, scrolling playhead) in both videos; captions "From this" / "To this".
- [x] Owner checked: videos saved to Photos have sound (5 Dec).
- [x] 5 Dec round 3: before through the track's effects, cut on the drop, Transitions shapes, end card from BRAND.md.
- [ ] **Owner:** on the next TestFlight build, make the example song's Before and after again: does the cut now land on the chorus with
      no drop in energy?
- [ ] **Owner:** try it with a real hum, a beatbox and a drawn song; send notes (what feels off at the cut, the captions, length).
- [ ] **Owner:** make one song both ways (Before and after → Starts with: the hum, then the beatbox) and say which lands better.
- [ ] Step 2: polish rounds with the owner: the hum's pitch line turning into the notes at the cut, caption style and timing, loudness.
- [ ] Step 3: better "before" pictures for parts with no recording: Play Pad presses, the drawn line being drawn.
- [ ] Step 4: post straight to TikTok (Share Kit; needs a TikTok developer app, their review and Photos access) and Instagram Reels (Meta app
      ID, "Go Live"). Both free; **Owner:** create the TikTok developer app and the Meta app when we get there (Claude writes the steps). A source tag on the end card's link to count installs.
- [ ] Later: custom captions; templates; include `src` recordings in `.noodle` backups (owner to decide).

## Open questions
- After TestFlight: hum or beatbox as the default before (the owner wants to hear both, after the basics)? Does the 2-bar threshold for
  fast songs feel right?
- A before recorded with the mic plays as recorded, without the track's effects: keep it raw, or put the track's effects on the voice too?
- Which of ideas 2–5 (riser under the before, seamless loop, a hit on the drop, catchiest bars) to build next?
- (settled 5 Dec) "Starts with" offers one part, not all recordings together (owner).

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
