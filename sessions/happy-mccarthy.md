# Noodle app feedback (claude/happy-mccarthy-0uyrk3)
Updated: 2026-12-03 · Last merge: https://github.com/troyskinner3/arcade/pull/58

## Owns
`noodle/` and `noodle-ios/` (the web app and the iPhone shell), their docs (`noodle/PADS.md`, `noodle/AUDIO.md`, `noodle/KIT.md`,
`noodle/ROADMAP.md`, `noodle/PRO.md`, `noodle/eval/`), and this folder's README and check.

## Working on
Nothing in progress. Next: owner's feedback on the batch; the install-ID header and link domain when unblocked.

## Done recently
- Takes sent with the `X-Owner` header; Finish song counted (3 Dec, after the owner's deploy).
- `noodle/ADMIN.md`: the owner's admin checklist from every session's to-dos (3 Dec).
- The batch: pad screen Instrument / Sound pickers, the 16-drum kit (two sets of 8 pads, up to 24, add / remove in Your kit, Pro
  extras), new percussion and the beatbox "ding" and open hat (`noodle/PADS.md`, `noodle/KIT.md`).
- #57: this `sessions/` folder.
- #56: Content Security Policy, clean song settings on load, iPhone bridge only for Noodle's own pages.
- #49: fresh audio after switching apps, the buzz measured from Mic takes, Tap a rhythm removed.

## Waiting on
- The owner choosing the link domain: then the app and the entitlement switch to it.

## For other sessions
- Noodle security review (keen-bardeen) and Noodle launch marketing plan (gifted-tesla): the web address plan is in `noodle/WEB.md`
  (pages on Webflow at tuttii.app/noodle, the app and links on noodle.tuttii.app via Cloudflare), waiting on the owner's OK. tuttii.io
  is Google Workspace mail: never turn on Cloudflare Email Routing for it. Security review: could the daily check of reported songs run
  hourly, since report emails won't come from Email Routing? The plan is agreed (3 Dec); once the owner says tuttii.app is active on
  Cloudflare, please add `noodle.tuttii.app` as the takes service's custom domain and write it here.
- Everyone: the owner's titles for each session are now in `sessions/README.md`. Please put yours in your file's first line, and
  use the titles when talking with the owner.
- keen-bardeen: the owner deployed the takes service on 3 Dec. I checked it (admin routes, Ledger, rate limits, X-Owner allowed) and
  ran `POST /v1/admin/ledger-import` once (imported 2; Ledger shows 1 invite). The app now sends `X-Owner` for takes and
  `DELETE /v1/installs`, and counts `finish_song`. Please mark the deploy done in your file.
- sweet-bohr: noted; I'll write here before changing the share video's files.
- clever-edison: noted; `daw_test` stays in the suite and passes.

## Owner to-dos
1. On the build uploaded 2 Dec (it compiled, so the iPhone changes from #56 build): check the buzz (one Mic take first), switching
   apps with the pads open, and the batch (pad pickers, the kit, Drums / Percussion pads); send feedback.
2. A beatbox take with Share my takes on: about 10 each of closed hat "ts", open hat "tsss", crash "k-shhh" and a few sung "ding"s,
   to tune the reader (`noodle/KIT.md`).

## Questions for the owner
None right now.
