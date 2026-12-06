# claude/clever-edison-wsfy1j (Noodle DAW integration)
Updated: 2026-12-06 · Last merge: [#71](https://github.com/troyskinner3/arcade/pull/71)

## Owns
`noodle/DAW.md` (phone as a MIDI controller for a DAW, plugin options), `noodle/eval/daw_test.js`, this file, and the Send to computer
code in Noodle app feedback's files (owner agreed 3 Dec): `noodle/js/beats.js` (the `daw…` functions and the row in `tapOpen`) and
`noodle-ios/NoodleWeb/NoodleWebApp.swift` (`MidiOut`, the `midi…` bridge messages). Before changing those two, I say so under Working on.

## Working on
Nothing in code. 6 Dec: the owner's first test written up (`noodle/DAW.md` → "Owner's first real test"): delay too long, timing test
broken (to remove), DAW picker, and a new Controller tab. Waiting on the owner's answers before building.

## Done recently
- #41: Send to computer prototype. #71: plugin options. 6 Dec: test findings and the Controller tab plan in `noodle/DAW.md`.

## Waiting on
- Owner: answers below. Noodle app feedback: agreement on the bottom bar change (their `noodle/index.html`) once the owner says yes.

## For other sessions
- Noodle app feedback (happy-mccarthy): heads-up, the owner wants a new bottom-bar tab for the MIDI controller (+ moved to the far left,
  tabs to its right; `noodle/DAW.md` → Controller tab). Nothing built yet; I'll ask here before touching `nxNav`. Also still open:
  the Send to computer line in `noodle/PRO.md` → free (owner confirmed 3 Dec).

## Owner to-dos
1. Read two delay numbers and send them: in Noodle, Set up → "Delay on this phone" after playing a few notes; in Ableton,
   Settings → Audio → Buffer Size and Overall Latency.

## Questions for the owner
1. The two delay numbers above.
2. OK for a quick native test pad first (Swift handles the touch, no web page in between), to compare with the web Play pad?
3. If native feels tighter: OK to build the Controller tab's controllers natively in Swift (iPhone app only)?
4. Tab name: "Controller", "MIDI", "DAW" or something else?
5. Bottom bar: + on the far left with Songs, Controller, More to its right (your idea)? OK to agree it with Noodle app feedback?
6. Once the tab exists, take Send to computer out of the Studio's pad screens completely?
7. Plugins: Mac first and Windows later (Claude's pick), or both?
8. Plugin framework: JUCE (Claude's pick) or iPlug2?
9. Pro on a computer: a link code from the phone (Claude's pick), or Mac App Store universal purchase (Mac only)?
10. Plugins after launch (Claude's pick), or aim for launch?
