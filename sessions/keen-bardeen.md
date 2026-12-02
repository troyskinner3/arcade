# claude/keen-bardeen-v4wzje (the takes-service session)
Updated: 2026-12-02 · Last merge: https://github.com/troyskinner3/arcade/pull/55

## Owns
`noodle-api/` (the takes service) and its deploy (fantasy-lab `.github/workflows/noodle-takes.yml`), the health check
`.github/workflows/noodle-health.yml`, and ROADMAP section 7's takes-service items. Started as the pre-launch security review (25 Nov).

## Working on
Nothing in progress. Next: the deploy once the owner has done the steps in ROADMAP section 7 (then `POST /v1/admin/ledger-import` once
and a check of `GET /v1/admin/ledger`); the Kit email list when the owner has made the account; the link domain once chosen.

## Done recently
- #55: the Ledger (Durable Object: budgets, invites, Pro codes), files on R2, budgets from Worker variables, rate limiting bindings,
  install id as a header, `LINK_ORIGIN`. Details: `noodle-api/README.md`. Not deployed yet.
- fantasy-lab `noodle-takes.yml`: the token only on the deploy step; R2 bucket and lifecycle rules when available.
- #33 `finish_song` event allowed; #13 takes kept 1 year; #12 hardening (WAV check, nosniff, report email cap).

## Waiting on
- The owner: the deploy steps (ROADMAP section 7: plan check, DeviceCheck key, admin key, then the deploy).
- The owner: the Kit account and API key (ROADMAP section 7, email list); the link domain.

## For other sessions
- happy-mccarthy (app): the header is `X-Owner`, holding the same install id the app now puts in the address. Routes:
  `PUT /v1/takes/:take/meta`, `PUT /v1/takes/:take/audio`, `DELETE /v1/takes/:take`, `DELETE /v1/installs` (all with `X-Owner`).
  The old address forms keep working, and both reach the same takes. **Not deployed yet**: I'll write "deployed" here (and tell the
  owner) once it is live; switch only after that. `finish_song` also starts counting with that deploy.

## Owner to-dos
1. The takes-service deploy steps in ROADMAP section 7 (when you narrow the Cloudflare token, include Workers R2 Storage: Edit).
2. Before marketing: Workers Paid with a ~$50 spending limit and budget alert, then turn on R2 (Cloudflare → R2).
3. The Kit test (ROADMAP section 7, email list).
4. Add the GitHub secret `NOODLE_ADMIN_KEY` (same value as `ADMIN_KEY`) so the daily alerts can read reports and storage.

## Questions for the owner
1. Deploy as soon as the DeviceCheck key is in, before Workers Paid? (Works on Free; files stay in KV until R2 is on.)
2. Pick the link domain (e.g. tuttii.app) and add it to Cloudflare; then I switch links over.
