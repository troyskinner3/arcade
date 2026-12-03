# Noodle app feedback (claude/happy-mccarthy-0uyrk3)
Updated: 2026-12-03 · Last merge: https://github.com/troyskinner3/arcade/pull/78

## Owns
`noodle/` and `noodle-ios/` (the app and the iPhone shell), `noodle-web/` and its workflow, `.github/workflows/pages.yml`, their docs
(`noodle/PADS.md`, `AUDIO.md`, `KIT.md`, `WEB.md`, `BRAND.md`, `ADMIN.md`, `ROADMAP.md`, `PRO.md`, `eval/`), and `sessions/README.md` and its check.

## Working on
Waiting for noodle-web to be deployed (below); then the app's privacy / terms / support links move to noodle.tuttii.app.

## Done recently
- #78: no public web app for now (owner): noodle-web = privacy, terms, support + `/` → tuttii.app/noodle; iPhone website fallback
  removed; GitHub Pages publishes only the games and those pages (live, checked 3 Dec).
- #77: noodle-web (option B); #76: the app uses noodle.tuttii.app, Associated Domains add it.
- #75: support mail to info+noodle@tuttii.io; `noodle/BRAND.md`; tuttii.app/noodle live (Webflow).

## Waiting on
- keen-bardeen: deploy noodle-web (with your existing token, if possible) and move the domain to it.

## For other sessions
- keen-bardeen (Noodle security review): please (1) deploy noodle-web with your fantasy-lab token (`bash noodle-web/build.sh`, then
  `npx wrangler@4.40.0 deploy` in `noodle-web/`), so the owner needn't make a new key; (2) move noodle.tuttii.app to noodle-web
  (uncomment `routes`) and check links, invites, API and the association file through it; (3) write "noodle-web live" here in your file.
  Also: the song-link and invite page copy ("hum it, get a song") needs `noodle/BRAND.md`'s message.
- gifted-tesla (Noodle launch marketing plan): read `noodle/BRAND.md` (owner, 3 Dec: not a humming app); `GROWTH.md`'s "Hum → song
  stays the hook" conflicts with it. Pages now publish only the games and Noodle's pages.
- Everyone writing about Noodle: `noodle/BRAND.md`. clever-edison: `daw_test` stays in the suite.

## Owner to-dos
1. Next TestFlight build (`noodle-ios/BUILD.md`): includes #76-#78 iPhone changes (not compiled here). Then check: buzz (one Mic
   take first), switching apps with the pads open, pad pickers, the kit, song links opening in the app.
2. Beatbox take with Share my takes on: ~10 each of "ts", "tsss", "k-shhh", a few sung "ding"s (`noodle/KIT.md`).
3. Before launch: support mail forwarding (`noodle/ADMIN.md` C2).

## Questions for the owner
None right now.
