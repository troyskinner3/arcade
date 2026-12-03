# Noodle takes service

Stores takes people chose to share (opt-in, 13+) so Noodle can learn from them, song links, invites and crash reports. A Cloudflare Worker,
separate from Fan to See. API and rules are at the top of `src/index.js`. `npm test` runs the tests (no dependencies).

**Where things are kept** (since 29 Nov 2026, from the architecture review, `noodle/ARCHITECTURE_REVIEW.md`):
- **KV namespace `noodle-takes`** (`TAKES_KV`): the small JSON records (take records, song link records, sign-ups, crash reports, reports).
- **R2 bucket `noodle-files`** (`FILES`): take audio, song files and previews. The deploy uses it once R2 is on for the account; until then
  files stay in KV. Files stored in KV earlier are still read from there. R2 has no per-file expiry: the deploy sets lifecycle rules
  (`takes/` deleted after 365 days, `songs/` after 730), counted from each upload.
- **The Ledger** (`src/ledger.js`, a Durable Object, `LEDGER`): everything shared that must count exactly: the daily budgets, each phone's
  takes a day, invite codes and who joined, and the pool of Pro codes. KV can be up to about 60 s behind between locations, so two requests
  at once could both count as first; the Ledger runs one request at a time. `GET /v1/admin/ledger` shows today's counters, the limits in
  use, and whether the Ledger, R2 and the rate limiters are really bound. After the first deploy with the Ledger, run once:
  `POST /v1/admin/ledger-import` (admin key), which copies invites and Pro codes kept in KV before it (running it again changes nothing).
- **Takes are stored under the install id's hash** (`takes/<sha256>/<take>/`). Current builds send the install id in the `X-Owner` header
  (`PUT /v1/takes/:take/meta|audio`, `DELETE /v1/takes/:take`, `DELETE /v1/installs`); older builds' `/v1/takes/:install/:take/...` and
  `DELETE /v1/installs/:install` still work and reach the same takes. Takes shared before 29 Nov were stored under the id itself; deleting
  an install removes those too.

- No accounts. Each install has a random id only that phone knows; it can add, update and delete its own takes.
- A record is stored only if it carries `consent: {v, age13: true}`; audio only after its record. No IP addresses are stored.
- Size limits: 3 MB audio (WAV), 256 KB record, 8 MB song file, 1.5 MB preview.
- **Daily budgets** (for everyone together; the real cap on what a day can cost, since Cloudflare's spending limit doesn't cover storage).
  Each is a Worker variable of the same name (Workers & Pages → noodle-takes → Settings → Variables and Secrets, type Text), so it can be
  changed without a code change. Defaults while files are in KV / once they are on R2 (about 10 times the expected launch day):
  `AUDIO_MB_PER_DAY` 150 / 15,000; `SONG_MB_PER_DAY` 150 / 3,000 (a new link counts its file plus 1.5 MB for the preview);
  `SONGS_PER_DAY` 250 / 2,500; `SIGNUPS_PER_DAY` 400 / 5,000; `ERRORS_PER_DAY` 150 / 500; `TAKES_PER_INSTALL_PER_DAY` 300;
  `REWARDS_PER_DAY` (Pro codes handed out) 25. Worst case on R2 at the defaults: about 18 GB of new files a day, about $0.27 a month each
  day's worth adds in storage (R2 is about $0.015 a GB a month; check https://developers.cloudflare.com/r2/pricing/).
- **Rate limits** a minute (Cloudflare's rate limiting bindings in `wrangler.toml`, per Cloudflare location, approximate): 300 writes and 1,200
  reads per address, 60 writes per install (the `X-Owner` header, or the install id in an older build's address). Many phones can share one
  address on mobile networks, so the per-install limit is the tight one. Keys are hashed. Without the bindings (local testing, or if
  Cloudflare refuses them at deploy) the same numbers are counted in memory, per Worker instance.
- Takes are kept 1 year at most, counted from when they first arrived (storage expires them on its own; 3 years before 25 Nov 2026).
- Optional email list (`/v1/signups`): address + date + the consent wording agreed to, deduplicated, removable; `SIGNUPS_PER_DAY` new a day.
  Not linked to takes. To be copied into Tuttii's marketing sheet (by hand or a script using the admin endpoints).
- Crash reports (`/v1/errors`): error message, a few stack lines, app build, app or web, screen. No recordings, song content or ID. One record per distinct error per day (`errors/<day>/<hash>.json`), kept 90 days, at most `ERRORS_PER_DAY` new ones a day. Read them with `/v1/admin/list?prefix=errors/`.
- Song links (`/v1/songs/*`, listen page `/s/<id>`): a song someone chose to share by link (song file up to 8 MB + a 30 s WAV preview of 1.5 MB at most; new links share the `SONG_MB_PER_DAY` and `SONGS_PER_DAY` budgets).
  Anyone with the link can read it; only the sharing phone (its install id, stored hashed) can replace or delete it. Kept 2 years;
  The first report hides it until the owner looks (restore puts it back).
  Reports (from the app or the page) carry a reason. `GET /v1/admin/reports` lists every reported song (title, reports, reasons, whether it is
  hidden, first and last report), newest first. Take one down with `DELETE /v1/admin/songs/<id>`, or put back one hidden by mistake with
  `PUT /v1/admin/songs/<id>/restore` (all with the admin key). Reply to anyone who writes to info@tuttii.io.
  **Email on every report (Apple asks for timely responses to reports):** turn on Cloudflare Email Routing for tuttii.io, add your address as a
  verified destination, uncomment the `send_email` block in `wrangler.toml`, and set `REPORT_FROM` (e.g. noodle@tuttii.io) and `REPORT_TO`
  under Workers & Pages → noodle-takes → Settings → Variables. Then deploy. The email names the song, the reasons and the two admin calls.
  One report from anyone hides a song (reports aren't tied to people, by design: nothing identifying is stored), so a false report hides a
  song until the owner looks; the email says so, and `PUT /v1/admin/songs/<id>/restore` puts it back. Review within 2 working days.
  Variables: `APPLE_APP_ID` (for `/.well-known/apple-app-site-association`), `APP_STORE_ID`, `APP_STORE_URL` (listen page).
- Invites (`/v1/invites/*`, page `/i/<code>`): a 6-letter code per phone; friends' phones count once (hashed ids). 3 friends earn a Noodle Pro
  offer code from a pool: App Store Connect → Noodle → Monetization → In-App Purchases → Noodle Pro → Offer Codes → create one-time-use
  codes, download them, then `curl -X PUT -H "Authorization: Bearer $ADMIN_KEY" --data '["CODE1","CODE2"]' https://noodle-takes.cracked.workers.dev/v1/admin/codes`.
  At most `REWARDS_PER_DAY` handed out a day. The pool lives in the Ledger, so two people earning at once get different codes.
- **DeviceCheck (stops fake friends):** developer.apple.com → Certificates, IDs & Profiles → **Keys** → **+** → name `Noodle DeviceCheck`, tick
  **DeviceCheck** → Continue → Register → **Download** the `.p8` (only once) and note its **Key ID**. Cloudflare → noodle-takes → Settings →
  Variables and Secrets: add **Secret** `DC_KEY` = the whole `.p8` file's text, **Secret** `DC_KEY_ID` = the Key ID. While testing with builds run
  from Xcode, also add Text `DC_ENV` = `development`; delete it before the App Store release (TestFlight and App Store use production).
  From then on a join needs a real iPhone running Noodle, and each iPhone can join only once, ever. Without `DC_KEY`, joins are refused with 503 (the app keeps the
  code and tries later), because install ids are free to make up and anyone could collect Pro codes. `INVITES_WITHOUT_DEVICECHECK` = `1`
  turns that off; it is for local testing only (`dev/local-server.mjs` sets it).
- Owner access (`/v1/admin/*`) needs the `ADMIN_KEY` secret (compared as hashes, so timing doesn't leak it). `GET /v1/admin/usage` shows how
  much is stored, by kind: `mb` is KV (1 GB included), `files` is R2 once it is used (it reads every key's size, so use it now and then).
  `GET /v1/admin/list?prefix=` lists KV; add `&files=1` for the files store.
- **Address: `noodle.tuttii.app`** (owner, 3 Dec: `noodle/WEB.md`). The custom domain belongs to the Worker **noodle-web** (`noodle-web/`):
  it serves Noodle's privacy, terms and support pages, redirects `/` to tuttii.app/noodle, and passes `/v1/*`, `/s/*`, `/i/*` and
  `/.well-known/*` to this Worker through a service binding. This Worker has no route of its own; `LINK_ORIGIN =
  "https://noodle.tuttii.app"` makes new song and invite links use it. `workers_dev = true` stays, so links already shared on
  `noodle-takes.cracked.workers.dev` keep working, straight to this Worker. The apple-app-site-association (app id from `APPLE_APP_ID`)
  answers on both addresses. noodle-web deploys from fantasy-lab's **"Noodle web pages"** workflow (same token; its first run moved the
  domain over in one API call and checks every path). tuttii.io (Google mail) is never touched.
- Hardening: audio must be exactly the WAV the app writes (44-byte header, 16-bit mono PCM, matching sizes); every reply carries
  `X-Content-Type-Options: nosniff`. A song's first report emails the owner (at most 30 emails a day); reports stop being stored after 10.
  A Pro code handed out is marked in the Ledger, so it is never handed out twice or put back in the pool.

## Cost
- **Free plan (no card):** when a limit is reached Cloudflare refuses the request instead of charging (the app keeps the take on the phone).
  Free limits: KV 1 GB stored and 1,000 writes a day (each shared take writes its record to KV: about 1,000 takes a day; files are on R2
  only once R2 is on), 100,000 Worker requests a day; the Ledger 100,000 requests and 100,000 rows written a day. Nothing is billed.
- **Paid plan ($5 a month, agreed before marketing; ROADMAP section 7):** overuse is billed. The owner's ceiling is about $50 a month: set a
  Workers spending limit and a budget alert in Cloudflare (Manage Account → Billing). The spending limit covers Workers requests and CPU
  only, not KV, R2 or the Ledger's storage, so **the daily budgets above are the real cap**. Expected at about 1,000 users a day: $5–15 a
  month (capacity plan in `noodle/ARCHITECTURE_REVIEW.md`).

## How it deploys (read this first: it is unusual)
**The code lives here, but it is deployed from a different repository.** The Fan to See repo (`Persnickety-Games/fantasy-lab`) already holds the
Cloudflare token as its `CLOUDFLARE_API_TOKEN` secret, so its workflow `.github/workflows/noodle-takes.yml` checks out **this** repo's `main`
branch and deploys `noodle-api/` with that token. Chosen so the owner had no new token to create; the two projects are otherwise separate.

- To release a change: push it to `main` here, then run **"Noodle takes service"** in the fantasy-lab repo's Actions tab (Run workflow).
  It is never triggered by pushes to either repo and is not part of the Fan to See site deploy.
- The Worker is `noodle-takes` and its KV namespace is `noodle-takes`, on the same Cloudflare account as Fan to See, sharing nothing with it.
- If that token is ever rotated or removed in fantasy-lab, this deploy stops working until it is replaced there.
- The deploy also creates the R2 bucket `noodle-files` if it can (R2 on for the account, and the token allowed **Workers R2 Storage: Edit**),
  adds it as `FILES` and sets its lifecycle rules; otherwise it says so and files stay in KV. If Cloudflare refuses the rate limiting
  bindings, it deploys again without them and says so. The token needs: Workers Scripts: Edit, Workers KV Storage: Edit, Workers R2
  Storage: Edit (Durable Objects and rate limits come with Workers Scripts).
- To move the deploy into this repo later: add a `CLOUDFLARE_API_TOKEN` secret here (the permissions above),
  copy the deploy steps from fantasy-lab's `noodle-takes.yml` into `.github/workflows/noodle-api.yml`, and delete the workflow there.
- Owner step after the first deploy: Cloudflare → Workers → noodle-takes → Settings → Variables and Secrets → add secret `ADMIN_KEY`
  (any long random text; keep it private). Without it, the owner-only read endpoints refuse everyone.

Local testing: `node dev/local-server.mjs` runs the service on localhost:8787 with in-memory storage, an in-memory Ledger and in-memory
rate limits (admin key `local`).

## Usage stats (`POST /v1/events`)
Anonymous counts from the app go to Workers Analytics Engine (binding `EVENTS`, dataset `noodle_events`, in `wrangler.toml`), not to KV.
The dataset is created on the first write. Free plan: 100,000 data points written and 10,000 read queries a day; data is kept 3 months.
Each point: index and blob 1 = the event name, blob 2 = a short label, blob 3 = ios/web, blob 4 = build, blob 5 = free/pro,
blob 6 = the phone's random usage-stats ID (made in the app only for stats, deleted when stats are turned off; empty from older builds);
double 1 = a number (e.g. parts in a song), double 2 = days since that phone first opened Noodle. Allowed names: `EVENTS` in `src/index.js`.
Reading them needs the SQL API (`https://api.cloudflare.com/client/v4/accounts/<account_id>/analytics_engine/sql`) and a token with
Account → Account Analytics → Read, e.g. `SELECT blob1 AS e, SUM(_sample_interval) AS n FROM noodle_events GROUP BY e`.
The owner's dashboard reads them through `GET /v1/admin/stats?days=30` (Authorization: Bearer ADMIN_KEY), which runs the SQL queries with the
`ANALYTICS_TOKEN` secret (set in the dashboard: Workers & Pages → noodle-takes → Settings → Variables and Secrets) and `CF_ACCOUNT_ID` from `wrangler.toml`.

## Refreshing the Noodle Usage dashboard
The owner's dashboard is a private claude.ai artifact, "Noodle Usage" (https://claude.ai/artifact/CXDKybVBgjdcEJ4smrxRxZ). Its four datasets
(`events`, `daily`, `opens`, `split`, `phones`) are JSON files made by `dev/stats-files.mjs`. A scheduled task ("Noodle Usage dashboard refresh",
04:13 UTC daily) refreshes them; the owner can also ask Claude for a refresh at any time. In a Claude Code cloud session (which adds the
admin key to requests to the takes service):
1. `NODE_USE_ENV_PROXY=1 node noodle-api/dev/stats-files.mjs <scratch>/stats 30`
2. Upload the five files to the artifact as assets (Artifact tool: publish, `asset: true`).
3. Read `datasets/<id>` for each and, in one ArtifactData batch pinned to those versions, update `source.url` to the new `/_blob/...`
   and `updated: {at, by}`. Change nothing else.
4. Delete the five old assets (the id after `/_blob/` in each old `source.url`).

The owner's own phones are left out of every number: `PUT /v1/admin/stats-exclude` with a JSON list of usage-stats IDs (replaces the
list; `GET` shows it). To find a phone's ID: it is the `id` of its rows in `GET /v1/admin/stats` (`phones`), e.g. the only `ios` phone
while TestFlight has one tester.
