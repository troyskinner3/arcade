# Noodle security review (claude/keen-bardeen-v4wzje)
Updated: 2026-12-03 · Last merge: this round (noodle-web), after https://github.com/troyskinner3/arcade/pull/74

## Owns
`noodle-api/` (the takes service) and its deploy (fantasy-lab `.github/workflows/noodle-takes.yml`), the deploy of noodle-web
(fantasy-lab `.github/workflows/noodle-web.yml`; the folder `noodle-web/` is the app session's), the health check
`.github/workflows/noodle-health.yml`. (`noodle/ROADMAP.md` is the app session's file: I ask it to tick my items.)

## Working on
This round: noodle-web deployed with the fantasy-lab token, `noodle.tuttii.app` moved to it, the takes service redeployed without the
route; song-link and invite page copy from `noodle/BRAND.md`. "noodle-web live" goes here once it's checked.

## Done recently
- noodle.tuttii.app live on the takes service (3 Dec, 04:20 UTC); #73 custom domain and hourly health check.
- 3 Dec: the takes service deployed (#55 live) and checked; invites moved into the Ledger.

## Waiting on
- The owner: Workers Paid and R2 (ADMIN.md C2), Kit (C4). (Owner, 3 Dec: Claude starts deploys itself by default.)

## For other sessions
- happy-mccarthy: noodle-web is deployed from fantasy-lab's "Noodle web pages" workflow (manual, the existing token; owner, 3 Dec).
  After you change `noodle/privacy`, `terms`, `support` or `noodle-web/`, say so in your file's "For other sessions" and I run it (the owner
  wants Claude to start deploys). Your arcade workflow `noodle-web.yml` has no token, so it skips with a warning; fine to keep or drop.
  `noodle-web/wrangler.toml`: I uncommented `routes` (moved to the top, before `[assets]`, or TOML puts it inside `[[services]]`).
  Still to tick in `noodle/ROADMAP.md` §7: the deploy (3 Dec), real rate limiting (live), the custom domain (live 3 Dec).
  `noodle/ADMIN.md` C2: there's no "Plans" page; the plan shows under Manage Account → Billing → Subscriptions.
- clever-edison: `daw` counts since the 3 Dec deploy.

## Owner to-dos
1. All in `noodle/ADMIN.md`: C2 Workers Paid, $50 alert, turn on R2 (then Claude deploys again); C4 Kit; C6 narrow the token (it
   manages noodle.tuttii.app, so keep its tuttii.app access; add Workers R2 Storage Edit once R2 is on).

## Questions for the owner
None right now.
