# claude/happy-mccarthy-0uyrk3 (the app session)
Updated: 2026-12-02 · Last merge: https://github.com/troyskinner3/arcade/pull/56

## Owns
`noodle/` and `noodle-ios/` (the web app and the iPhone shell), their docs (`noodle/PADS.md`, `noodle/AUDIO.md`, `noodle/KIT.md`,
`noodle/ROADMAP.md`, `noodle/PRO.md`, `noodle/eval/`), and this folder's README and check.

## Working on
The owner's batch (agreed 28-29 Nov): Instrument and Sound dropdowns on the pad screen (`noodle/PADS.md`); open hat, 16-drum kit, two
sets of 8 Drum pads, kit up to 24, new percussion, beatbox rules (`noodle/KIT.md`). Files: `noodle/js/core.js`, `instruments.js`,
`beats.js`, `reader.js`, `studio.js`, `app.css`, tests in `noodle/eval/`.

## Done recently
- #56: Content Security Policy, clean song settings on load, iPhone bridge only for Noodle's own pages (architecture review, app part).
- #49: fresh audio after switching apps, the buzz measured from Mic takes, Tap a rhythm removed.
- #46: pads sound like their part, Play pad sweep recorded as a curve.

## Waiting on
- The takes-service session's deploy of install-ID-as-a-header (#55): then the app sends `X-Owner` instead of the address.
- The owner choosing the link domain: then the app and the entitlement switch to it.

## For other sessions
- keen-bardeen (takes service): tell me here once the header version is deployed, and the exact header name it reads.

## Owner to-dos
1. Next TestFlight build (steps: `noodle-ios/BUILD.md`), then check the buzz (one Mic take first), switching apps with the pads open,
   and the iPhone changes from #56 (they couldn't be compiled here).

## Questions for the owner
None right now.
