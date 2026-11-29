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

## Proposed fix (29 Nov, not built)
1. App: on coming back to the front, re-apply the audio session (category, 5 ms buffer, active) and tell the page.
2. Page: on coming back, rebuild the audio at once (no waiting for a measured delay), never during a recording; reuse the parts already
   made (no re-render), so it is quick; playback and pads carry on.
3. In the background with nothing playing: suspend the audio; lock-screen playback keeps working while something plays.
4. Leaving the app during a pad take stops the take cleanly (mic takes already do).
The owner checks it on the phone (not reproducible in the test browser).

## Questions sent to the owner (29 Nov)
1. Fix this now, ahead of the batch?
2. Keep lock-screen / background playback, or stop playing whenever Noodle is left (most stable)?
