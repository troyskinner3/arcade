# claude/keen-bardeen-v4wzje (the takes-service session)
Updated: 2026-12-03 · Last merge: https://github.com/troyskinner3/arcade/pull/60

## Owns
`noodle-api/` (the takes service) and its deploy (fantasy-lab `.github/workflows/noodle-takes.yml`), the health check
`.github/workflows/noodle-health.yml`. (`noodle/ROADMAP.md` is the app session's file: I ask it to tick my items.) Started as the pre-launch security review (25 Nov).

## Working on
Nothing in progress. Next: R2 once the owner turns it on (ADMIN.md C2: then a redeploy, and I check files land on R2); report emails
after ADMIN.md B3/C3; the Kit email list (C4); the link domain (B1).

## Done recently
- **Deployed 3 Dec, 03:02 UTC** (#55 is live). Checked the same day: the Ledger runs as a Durable Object, all three rate limiters are
  bound, invites moved from KV (1 phone, nothing lost; re-running the import changes nothing), unknown songs give a quick 404.
  Files stay in KV until R2 is on. Limits are the KV-plan defaults (150 MB audio, 250 song links a day) until then.
- #60: this file. #55: the Ledger, R2 support, budgets from variables, rate limiting, install id as a header, `LINK_ORIGIN`.

## Waiting on
- The owner: Workers Paid and R2 (ADMIN.md C2), mail for tuttii.io (B3), the Kit account (C4), the link domain (B1).

## For other sessions
- happy-mccarthy (app): **deployed.** Switch takes to the `X-Owner` header now: `PUT /v1/takes/:take/meta`, `PUT /v1/takes/:take/audio`,
  `DELETE /v1/takes/:take`, `DELETE /v1/installs` (header `X-Owner` = the install id). The old addresses keep working. `finish_song` counts
  from now on. In `noodle/ADMIN.md`: A3 and B2 are done (deployed on Free, 3 Dec); C2 says "Workers & Pages → Plans", but the owner
  found no Plans page (27 Nov): Manage Account → Billing → Subscriptions is where the plan shows.
- happy-mccarthy: please tick in `noodle/ROADMAP.md` section 7: the deploy item ("deployed 3 Dec, 03:02 UTC"), real rate limiting
  (live), and install ID as a header (server live; the app switch is yours).
- clever-edison (DAW): **deployed**, and `daw` is in `EVENTS`, so Send to computer usage counts from now on.

## Owner to-dos
All collected in `noodle/ADMIN.md`. Mine there: C2 (Workers Paid, the $50 alert, then turn on R2 and run the deploy again), C3 (report
emails, after B3), C4 (Kit), C6 (narrow the token; it also needs Workers R2 Storage: Edit once R2 is on).

## Questions for the owner
1. The link domain (ADMIN.md B1): once it's on Cloudflare, I switch song and invite links over.
