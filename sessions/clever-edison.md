# claude/clever-edison-wsfy1j (Noodle DAW integration)
Updated: 2026-12-06 · Last merge: [#101](https://github.com/troyskinner3/arcade/pull/101)

## Owns
`noodle/DAW.md` (phone as a MIDI controller for a DAW, plugin options), `noodle/eval/daw_test.js`, this file, and the Send to computer
code in Noodle app feedback's files (owner agreed 3 Dec): `noodle/js/beats.js` (the `daw…` functions and the row in `tapOpen`) and
`noodle-ios/NoodleWeb/NoodleWebApp.swift` (`MidiOut`, the `midi…` bridge messages). Before changing those two, I say so under Working on.

## Working on
Nothing in code. 6 Dec: the delay was Ableton's output to AirPods (171 ms); off AirPods it's "incredibly responsive". Phone's own delay
10 ms typical, 40 ms worst. Waiting on the owner's answers about the Controller tab before building.

## Done recently
- #41: Send to computer prototype. #71: plugin options. 6 Dec: test findings and the Controller tab plan in `noodle/DAW.md`.

## Waiting on
- Owner: answers below. Noodle app feedback: agreement on the bottom bar change (their `noodle/index.html`) once the owner says yes.

## For other sessions
- Noodle app feedback (happy-mccarthy): heads-up, the owner wants a new bottom-bar tab for the MIDI controller (+ moved to the far left,
  tabs to its right; `noodle/DAW.md` → Controller tab). Nothing built yet; I'll ask here before touching `nxNav`. Also still open:
  the Send to computer line in `noodle/PRO.md` → free (owner confirmed 3 Dec).

## Owner to-dos
None right now.

## Questions for the owner
1. Build the new tab's controllers natively in Swift (removes the 40 ms worst cases; iPhone app only), starting with the Play pad?
2. Tab name: "Controller", "MIDI", "DAW" or something else?
3. Bottom bar: + on the far left, Songs, the new tab and More to its right? OK to agree it with Noodle app feedback?
4. Once the tab exists, take Send to computer out of the Studio's pad screens completely?
5. Plugins: Mac first and Windows later (Claude's pick), or both?
6. Plugin framework: JUCE (Claude's pick) or iPlug2?
7. Pro on a computer: a link code from the phone (Claude's pick), or Mac App Store universal purchase (Mac only)?
8. Plugins after launch (Claude's pick), or aim for launch?
