# claude/clever-edison-wsfy1j (the DAW session)
Updated: 2026-12-02 · Last merge: [#45](https://github.com/troyskinner3/arcade/pull/45)

## Owns
`noodle/DAW.md` (the plan for using the phone as a MIDI controller for a DAW), `noodle/eval/daw_test.js`, and this file.
The Send to computer code sits in the app session's files (`noodle/js/beats.js`: the `daw…` functions and the row in `tapOpen`;
`noodle-ios/NoodleWeb/NoodleWebApp.swift`: `MidiOut` and the `midi…` bridge messages). I ask the owner before changing them again.

## Working on
Nothing in progress. Next: the owner's prototype test results (see `noodle/DAW.md` → Prototype), then v1.

## Done recently
- #41: Send to computer prototype (pads send MIDI by cable or Bluetooth, setup sheet, timing test, delay readout, `daw` usage event).
- #43, #45: the "document everything" rule in CLAUDE.md (merged with the other session's copy into one).
- 2 Dec: checked after the reformat and the app session's batch (#56, pad pickers, kit): `daw_test` still passes.

## Waiting on
- Owner: a TestFlight build and the cable and Bluetooth test with Ableton.
- keen-bardeen (takes service): a deploy that includes `daw` in `EVENTS`, so the usage events count.

## For other sessions
- happy-mccarthy (app): Send to computer lives in your files (see Owns). Please keep `daw_test.js` passing when you change the pad
  screen or the iPhone bridge, and note it here or tell the owner if a change of yours affects it.

## Owner to-dos
1. Next TestFlight build (steps: `noodle-ios/BUILD.md`), then the Send to computer test: cable first, then Bluetooth
   (steps: `noodle/DAW.md` → Prototype). If Xcode shows errors, paste them to Claude.
2. Deploy the takes service (`noodle-api/README.md`) so the `daw` usage event is counted.

## Questions for the owner
1. After testing: did Ableton see Noodle by cable, and by Bluetooth? How did playing feel? What delay numbers did Set up show?
   A zoomed-in screenshot of the recorded 16ths. Optional: over the cable, does the iPhone also show up as an audio input in Ableton?
2. Send to computer: Pro with the usual Pro try (Claude's suggestion), or free? It's open to everyone until you decide.
3. Further DAW changes in `beats.js` and the Swift file: should I keep making them myself (telling you first), or hand them to the
   app session?
