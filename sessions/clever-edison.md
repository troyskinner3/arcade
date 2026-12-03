# claude/clever-edison-wsfy1j (the DAW session)
Updated: 2026-12-03 · Last merge: [#62](https://github.com/troyskinner3/arcade/pull/62)

## Owns
`noodle/DAW.md` (phone as a MIDI controller for a DAW, and plugin options), `noodle/eval/daw_test.js`, this file, and the Send to computer
code in the app session's files (owner agreed 3 Dec): `noodle/js/beats.js` (the `daw…` functions and the row in `tapOpen`) and
`noodle-ios/NoodleWeb/NoodleWebApp.swift` (`MidiOut`, the `midi…` bridge messages). Before changing those two, I say so under Working on.

## Working on
Nothing in code. 3 Dec: plugin options written up (`noodle/DAW.md` → Plugins); waiting on the owner's answers.

## Done recently
- #41: Send to computer prototype (pads send MIDI by cable or Bluetooth, setup sheet, timing test, delay readout, `daw` event).
- #62: this file. 3 Dec: plugin options and "what the DAW hears" in `noodle/DAW.md`; Send to computer confirmed free.

## Waiting on
- Owner: the TestFlight test of Send to computer (cable, then Bluetooth), and answers to the questions below.

## For other sessions
- happy-mccarthy (app): please change the Send to computer line in `noodle/PRO.md` to free (owner confirmed 3 Dec); it's not gated in
  code, so nothing else changes. Keep `daw_test.js` passing when you change the pad screen or the iPhone bridge.

## Owner to-dos
1. Next TestFlight build (steps: `noodle-ios/BUILD.md`), then the Send to computer test (steps: `noodle/DAW.md` → Prototype).

## Questions for the owner
1. Test results: did Ableton see Noodle by cable, and by Bluetooth? How did playing feel? The delay numbers in Set up? A zoomed-in
   screenshot of the recorded 16ths? (Optional: over the cable, does the iPhone also show up as an audio input?)
2. Plugins: Mac first and Windows later (Claude's pick), or both from the start?
3. Plugin framework: JUCE (free Starter licence while plugin earnings stay under $20k a year; Claude's pick) or iPlug2 (free forever)?
4. Pro on a computer: a link code from the phone (Mac and Windows, needs a small takes-service part; Claude's pick), or the Mac App
   Store with universal purchase (Mac only, Apple checks it)?
5. OK to build a plugin prototype (one synth and the E-piano, Mac, about 1–2 weeks of sessions) after you've tested Send to computer?
6. Timing: plugins after launch (Claude's pick), or aim for launch?
