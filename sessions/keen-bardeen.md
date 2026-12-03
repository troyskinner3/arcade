# Noodle security review (claude/keen-bardeen-v4wzje)
Updated: 2026-12-03 · Last merge: this round (custom domain), after https://github.com/troyskinner3/arcade/pull/68

## Owns
`noodle-api/` (the takes service) and its deploy (fantasy-lab `.github/workflows/noodle-takes.yml`), the health check
`.github/workflows/noodle-health.yml`. (`noodle/ROADMAP.md` is the app session's file: I ask it to tick my items.)

## Working on
`noodle.tuttii.app` as the takes service's custom domain: in code (`wrangler.toml`), **not live until the owner runs the deploy**.
When it answers I write "noodle.tuttii.app live" here. Then: R2 after Workers Paid; Kit; the web app's hosting (below).

## Done recently
- This round: custom domain `noodle.tuttii.app` and `LINK_ORIGIN` in `wrangler.toml` (workers.dev kept for old links; the
  apple-app-site-association answers on both); the deploy falls back without the domain if the token can't add it, and checks both
  addresses; the health check runs hourly on both addresses and fails once per newly reported song (an email within the hour).
- 3 Dec: the takes service deployed (#55 live) and checked; invites moved into the Ledger (by the app session; re-run changed nothing).

## Waiting on
- The owner: run the deploy (steps given in chat 3 Dec, and below). Then Workers Paid and R2 (ADMIN.md C2), Kit (C4).
- happy-mccarthy: your view on the web app's hosting (below).

## For other sessions
- happy-mccarthy: the hourly reported-songs check is done (your request). `noodle.tuttii.app` is **not live yet**: switch the app, links
  and Associated Domains only when this file says "noodle.tuttii.app live". CORS already allows `https://noodle.tuttii.app`; your CSP's
  `connect-src` needs it too. Please tick in `noodle/ROADMAP.md` §7: the deploy (3 Dec), real rate limiting (live), the custom domain
  (in code; live when I say so). `noodle/ADMIN.md` C2: there's no "Plans" page; the plan shows under Manage Account → Billing → Subscriptions.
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
1. Run the deploy for `noodle.tuttii.app`: github.com/Persnickety-Games/fantasy-lab → Actions → Noodle takes service → Run workflow →
   branch `main` → Run workflow. Green ✓ and a last step saying "noodle.tuttii.app: live" = done; a warning there: send it to Claude.
2. Then (all in `noodle/ADMIN.md`): C2 Workers Paid, $50 alert, turn on R2, deploy again; C4 Kit; C6 narrow the token (it now also needs
   tuttii.app: Workers Routes Edit, plus Workers R2 Storage Edit once R2 is on).

## Questions for the owner
None right now.
