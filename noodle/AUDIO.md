# Audio stability on the phone

How Noodle keeps its sound immediate and steady on iPhone: the audio session (`NoodleWebApp.swift`: play and record, speaker, Bluetooth,
5 ms buffer), the delay check and restart (`audioLagCheck`, `audioRestart` in `js/engine.js`), the watchdog (`audioWatch`).

## History
- 26 Nov: sound late by ~1/8 note after switching apps until a hard quit. The audio restarts when the reported delay has grown.
- 28 Nov: on the Play pad, nearly a second late after switching apps until the pad was closed: the check only ran while nothing played.
  Now every 2 s and on return, on every screen, never during a recording (`lagfix_test`).
- 29 Nov (owner, new build, Drum pads open, switching between Noodle and Chrome): glitchy and late: the start of a drum sample repeated a
  few times, then full sounds with a big lag. Likely the audio running out of data (iOS changes the session while the app is away; this
  build also has background audio on, so the audio keeps running while starved), which iOS doesn't report as a delay, so the restart
  never fired.
- 4 Dec (owner, new build): about half a second late again, without leaving the app (moving between the pads and the timeline,
  changing the track's settings); the metronome and its buzz drifted off the beat too. Opening the terms / privacy links from More
  put it right (that left the app and came back, so the audio was made fresh). iOS doesn't report this hidden delay, so the delay check
  can't see it. Fix: the audio is made fresh (`audioFresh` in `engine.js`, the same restart as on return, parts kept, takes a moment)
  at quiet moments before you play: opening a pad, pressing Record (pads and Mic) and pressing Play, only if it has run 20 s since the
  last one, never during playback, a count-in or a take. Usage: `session` / `audio made fresh` (how many times per session). Privacy page
  updated. **Owner:** say if the delay comes back, and what you did just before.
- 4 Dec (owner, the build with fresh audio, Bluetooth speakers): "Playback hit a problem (null is not an object, chain.input)" and later
  the Note pads went silent. The phone's crash reports showed why: when the audio was made fresh (pressing Play, coming back to the
  app) the new audio ran at another sound rate (Bluetooth: 44.1 vs 48 kHz), the reverb kept from before didn't fit ("Buffer sample rate
  does not match the context's sample rate"), so the main output was never built and everything after it failed. Fix: the reverb is
  remade for the rate (`makeIR`), and if building the output ever fails it's built again from scratch and a crash report says so.
  Test `btrate_test`. Fresh audio made this common; before it, only coming back to the app could hit it.

## Fix (29 Nov, built; owner: fix now, ahead of the batch; the most stable option, no lock-screen playback)
- Leaving Noodle stops everything (it already stopped playback and paused the audio; now the pads too: a pad take is dropped cleanly,
  a take's loop stops). No background audio: `UIBackgroundModes` removed from `Noodle-Info.plist`, so iOS pauses Noodle while it's away.
- Coming back: the app re-applies its audio session (`NoodleWebApp.audioSession`, on becoming active and when an interruption ends) and
  calls `window.noodleForeground`; the page makes a fresh audio context at once (`audioReturn`), never during a recording, and keeps the
  parts already made (no re-render unless the phone's sound rate changed), so it's immediate.
- Usage: `session` / `sound fell behind` with how many times the delay check still had to restart the audio in a session (should be
  rare now). Privacy page updated.
- Tests: `lagfix_test` (leaving stops everything and drops a pad take; coming back is a fresh context with the parts kept; Play starts at
  once; the pads sound). The Swift change can't be compiled here: the Xcode archive is its check. **Owner:** try the same back-and-forth
  with the Drum pads open on the next build.

## Decisions (owner, 29 Nov)
1. Fix now, ahead of the batch. 2. Nothing plays when Noodle isn't in front (no lock-screen playback): the most stable.

## Felt metronome (buzz) timing: a permanent fix (proposed 29 Nov)
Owner (29 Nov, 28 Nov build, Tap a rhythm on a lead): the buzz feels off again; wants a long-term fix. History: late by a beat (engine
start not counted), late by the message trip (sentMs), default −15 ms, then +50 ms (27 Nov) — each a fixed number tuned by ear.
How it works now: at the count-in the page works out when the first click is heard (`metroAt`: getOutputTimestamp, plus Buzz timing,
default `BUZZ_MS` +50) and sends the whole take's buzzes once; the Taptic Engine plays them on its own clock (`metro` in NoodleWebApp.swift).
Why it drifts: (1) the +50 covers whatever the reported delay misses, and changes when that does (restart, output, iOS state); (2) one
schedule for up to 16 bars, so a small clock difference grows; (3) pad takes still give an extra 'medium' tap at the start of the
count-in (`tapRec` in beats.js; removed from Mic takes on 25 Nov).
Proposal:
1. Automatic buzz check: play clicks with buzzes between them, listen with the mic (the motor's thump is loud to the phone's own mic), and
   set the offset from the measured gap; per output (speaker, wired, each Bluetooth device); redone when the output changes; about 5 s,
   like Fix late notes. Buzz timing stays as an override.
2. Re-sync every bar against the audio clock instead of one schedule for the take.
3. Remove the extra start tap on the pads.
4. Keep each take's measured delay and buzz offset (and a usage stat of the offset) to diagnose instead of re-guessing.

### Owner's answers (29 Nov)
1. Build now. 2. Early, about half a beat. 3. Steadily half a beat off from the count-in on. 4. Speaker; had switched to Chrome and
back ("this app switching thing REALLY needs to not cause issues"). 5. Also off with the Mic, less, still unusable. 6. Remove Tap a
rhythm now; a different input to come.
Owner asked: why aren't the sound and the buzz triggered by the same thing? Answer: the sound is made by the web page's audio engine and
the buzz by iOS's vibration motor (Core Haptics), and the page can't fire the motor from inside its audio (nor can the motor follow the
audio). The only link is a clock: the page works out when you'll hear each beat and asks iOS to buzz then. Steadily half a beat early
after switching apps = the sound itself running about half a beat late (the stale audio after app switching, fixed above), which the
phone didn't report, so the buzz (on time by the clock) felt early. Making the buzz follow what's actually heard is the fix:

### Built (29 Nov)
- Measured, not guessed (`buzzLearn`): during each Mic take's count-in the phone's own mic hears the click (1.5-2 kHz) and the motor (a
  low thump); the k-th thump is paired with the k-th click (nothing buzzes before the first, so even half a beat off pairs right); at
  least 3 of 4 agreeing within 40 ms; the result (`S.buzzAuto`) sets the buzz for every take, pads included, and keeps learning (averaged,
  a big change replaces it). Not measured with a pre-roll or a guided take's arpeggio. Buzz timing is now a nudge from that (0 = none).
- One bar at a time (`metroSchedule`): each bar's buzzes are re-timed against the sound half a beat before the bar.
- No extra tap at the start of a pad take with the felt metronome.
- Tap a rhythm removed as a way to record (a track set to it asks again).
- Fresh audio on coming back to the app (above), so the sound itself isn't late after switching apps.
- Usage: `session` / `buzz measured` (ms, the gap found). Privacy page updated.
- Tests: `buzz_test.js` (new): made-up count-ins (buzz 250 ms early, ~half a beat early, 150 ms late, on time; no thumps; thumps that
  disagree; arpeggio; pre-roll), the offset and nudge, pads' bar-by-bar buzz and no start tap; `haptic_test` (bar by bar); `tapin_test`.
- Not verifiable here: whether the iPhone's mic hears the motor clearly enough. **Owner:** on the next build, do one Mic take with the
  Silent metronome on (phone on a table or in hand), then check the buzz on a pad take. If it's still off, the hidden readout (hold the
  bar counter) and the usage stats show what was measured.
