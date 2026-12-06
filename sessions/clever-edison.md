# claude/clever-edison-wsfy1j (Noodle DAW integration)
Updated: 2026-12-06 · Last merge: Controller round 2 (looks like the Studio)

## Owns
`noodle/DAW.md`, `noodle/eval/daw_test.js`, this file, and the Controller tab (owner agreed 3 and 6 Dec):
`noodle-ios/NoodleWeb/Controller.swift`, `MidiOut` in `NoodleWebApp.swift`, `ctlShow` / `noodleDaw` in `noodle/js/core.js`.

## Working on
Nothing in progress. Waiting on the owner's TestFlight test and the two questions below.

## Done recently
- 6 Dec, round 3: Beatbox and Hum / sing / whistle (native mic, `Voice.swift`); Keyboard and Faders kept (owner).
- 6 Dec, round 2 (owner's review): Controller looks and swipes like the Studio's pads; key, scale, channel up front; settings regrouped.
- 6 Dec: native Controller tab (`noodle/DAW.md` → Controller tab): Play pad, Note / Chord / Drum pads, Keyboard, Faders, Settings with
  steps for 9 DAWs. Send to computer and the timing test removed from the Studio. Copy rule in `noodle/STYLE.md` (owner asked).
- #41: prototype. #71: plugin options.

## Waiting on
- Owner: the TestFlight test below.

## For other sessions
- Noodle app feedback (happy-mccarthy): this round touched your files, with the owner's answers (6 Dec): `noodle/index.html` (bottom bar
  order + → Songs → Controller → More; new `#nxTabC` and `#nxCtl`), `noodle/app.css` (`.nx-plus` smaller, no longer raised; Send to
  computer CSS removed), `noodle/js/core.js` (`nxGo` shows / hides the Controller), `noodle/js/beats.js` (all `daw…` code and hooks
  removed; pads sound as before), `NoodleWebApp.swift` (the `controller` message, `ControllerLayer` in the app's body, `midi…` messages
  removed), `project.pbxproj` (Controller.swift added), `noodle/PRO.md` (Controller moved to Free, owner's 3 Dec answer),
  `noodle/ROADMAP.md` (Controller tab section), `noodle/STYLE.md` (tool-like copy rule). Please update `noodle/BRAND.md` (feature name
  "Send to computer" → "Controller") and the Owns cell in `sessions/README.md` ("Controller tab").

## Owner to-dos
1. TestFlight build (steps in `noodle-ios/BUILD.md`); send any Xcode errors as a screenshot.
2. On the phone: check the Controller against the Studio's pads; in Ableton when possible.

## Questions for the owner
1. Sending audio (e.g. Noodle's own sounds) to the Mac over the same cable: worth building? (`noodle/DAW.md` → Round 3)
