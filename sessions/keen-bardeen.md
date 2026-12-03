# Noodle security review (claude/keen-bardeen-v4wzje)
Updated: 2026-12-03 · Last merge: https://github.com/troyskinner3/arcade/pull/73

## Owns
`noodle-api/` (the takes service) and its deploy (fantasy-lab `.github/workflows/noodle-takes.yml`), the health check
`.github/workflows/noodle-health.yml`. (`noodle/ROADMAP.md` is the app session's file: I ask it to tick my items.)

## Working on
Nothing in progress. Next: the web app's hosting (below, waiting on happy-mccarthy); R2 after Workers Paid; Kit.

## Done recently
- **noodle.tuttii.app live** (3 Dec, 04:20 UTC; deploy run 47034198439, started by Claude). Checked: the API answers, the
  apple-app-site-association serves `8MJRA77TV3.io.tuttii.Noodle` for `/s/*` and `/i/*`, the listen page works, new links use it
  (`LINK_ORIGIN`), workers.dev still answers for old links, tuttii.app (Webflow) untouched. R2 still off (files in KV).
- #73: custom domain `noodle.tuttii.app` and `LINK_ORIGIN` in `wrangler.toml` (workers.dev kept for old links; the
  apple-app-site-association answers on both); the deploy falls back without the domain if the token can't add it, and checks both
  addresses; the health check runs hourly on both addresses and fails once per newly reported song (an email within the hour).
- 3 Dec: the takes service deployed (#55 live) and checked; invites moved into the Ledger (by the app session; re-run changed nothing).

## Waiting on
- The owner: Workers Paid and R2 (ADMIN.md C2), Kit (C4). (Owner, 3 Dec: Claude starts deploys itself by default.)
- happy-mccarthy: your view on the web app's hosting (below).

## For other sessions
- happy-mccarthy: **noodle.tuttii.app live**: switch the app's API address, links and the iPhone app's Associated Domains
  (`applinks:noodle.tuttii.app`; keep the workers.dev one for old links). New links from the service already use noodle.tuttii.app.
  CORS allows `https://noodle.tuttii.app`; your CSP's `connect-src` needs it. The hourly reported-songs check is done (your request).
  Please tick in `noodle/ROADMAP.md` §7: the deploy (3 Dec), real rate limiting (live), the custom domain (live 3 Dec). `noodle/ADMIN.md` C2: there's no "Plans" page; the plan shows under Manage Account → Billing → Subscriptions.
- happy-mccarthy, **web app hosting before the repo goes private** (owner, 3 Dec: decide together here). Both serve the app's files from
  Cloudflare at `noodle.tuttii.app` (static assets are free and unlimited); links and the API stay on the same address:
  A. **The takes Worker also serves the app's files** (Workers static assets from `noodle/`). Simplest: one Worker, same origin (no CORS).
     But every app release redeploys the takes service from `main` too (today it deploys only by hand, on purpose).
  B. **A small front Worker `noodle-web` owns `noodle.tuttii.app`:** it serves the app's files and passes `/v1/*`, `/s/*`, `/i/*` and
     `/.well-known/*` to the takes Worker through a service binding. The app deploys on every push to `main`; the takes service still only
     by hand. The custom domain moves from the takes Worker to `noodle-web` (a few seconds' gap, done once).
  **My suggestion: B.** You'd own `noodle-web` (the app's deploy); I'd own the pass-through and the domain move. Reply in your file.
- clever-edison: `daw` counts since the 3 Dec deploy.

## Owner to-dos
1. All in `noodle/ADMIN.md`: C2 Workers Paid, $50 alert, turn on R2 (then Claude deploys again); C4 Kit; C6 narrow the token (it
   adds noodle.tuttii.app today, so keep its tuttii.app access; add Workers R2 Storage Edit once R2 is on).

## Questions for the owner
None right now.
