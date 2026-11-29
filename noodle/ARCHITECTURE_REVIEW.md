# Noodle architecture review (29 Nov 2026)

The owner asked: is Noodle's architecture set up well, is it secure and scalable, and is the code clean and well documented?
Reviewed by Claude on 29 Nov 2026 at commit `3330529`. **Scope:** all of `noodle-api/src/index.js`, the README and `wrangler.toml`. The web
app (`noodle/js/`, about 700 KB) was sampled for structure, for how HTML gets written into the page, and for the Pro checks; it was not read
line by line. The iPhone Swift code (`noodle-ios/`) was not reviewed. All findings and recommendations below are **proposed**: none is agreed yet.

## Short answer
- **Architecture:** right for a one-person, zero-cost launch: a static web app, a thin iPhone wrapper and one Cloudflare Worker. Very
  little runs on a server, so there is very little to attack, and the privacy design is better than most apps this size (no accounts, IDs
  stored hashed, consent checked on the server, no IP addresses stored).
- **Security:** fine for a beta. Four things are worth fixing before a public launch (below). Nothing here exposes people's data.
- **Scalability:** the web app scales without limit (it is static files). The takes service does not: the free storage plan allows about
  1,000 writes a day, so one good Reddit post could use up the day's sharing for everyone. That is a known, deliberate trade-off (no
  payment card), but it is the main ceiling.
- **Code:** well tested and carefully commented, but very hard to read. Code is packed into extremely long lines, the app's 15 scripts
  share global variables, and the Worker is one long function. It works, but it slows down every change and every review.
- **Docs:** the product docs are excellent (README, PRO, ROADMAP, STYLE, the eval log). What's missing is one page explaining how the code
  fits together.

## Security findings (most important first)
1. **Rate limits are only counted in memory** (`tooFast` in `noodle-api/src/index.js`). Each Cloudflare instance counts separately, so the
   limits barely slow anyone down. The real limits are the daily budgets (150 MB of audio, 250 song links, 400 sign-ups), and those are
   shared by everyone. So one person with a script can use up a whole day's budget and block sharing for all real users until midnight UTC.
   *Fix:* Cloudflare's Workers Rate Limiting binding (it works on the free plan), counted per install ID as well as per address.
2. **One report hides any song** (`REPORTS_TO_HIDE = 1`). Anyone with a link can take a song down until the owner restores it. This was a
   deliberate choice (Apple wants reports acted on quickly), and it's fine at small scale. At larger scale it becomes a way to harass people.
   *Later:* hide only after two or more reports from different devices, or when one comes from DeviceCheck.
3. **The install ID is the only key to a person's takes, and it goes in the web address** (`/v1/takes/:install/...`,
   `DELETE /v1/installs/:install`). Song links already send it in a header (`X-Owner`) and store it hashed. Web addresses end up in logs
   and analytics more often than headers do. *Fix:* send it as `X-Owner` and store takes under its hash, the same way song links do.
4. **Email sign-ups have no confirmation step.** Anyone can add anyone else's address, and anyone who knows an address can remove it.
   That's a legal risk for a marketing list (GDPR/CAN-SPAM expect proof of opt-in). Already an open item in ROADMAP section 7.
5. **Storage changes aren't atomic.** Counters, the invite `joined` list and the Pro code pool are read, changed and written back as
   separate steps. Cloudflare KV can take up to about 60 s to show a change in other locations, so two requests at once can both count as
   "first", or (rarely) be handed the same Pro code. The code already works around some of this. *Fix when it matters:* move counters,
   invites and rewards into a Durable Object or D1 (both have free tiers).
6. **The web app has no Content Security Policy.** The app writes a lot of HTML strings into the page with `innerHTML`. The places checked
   do escape user text with `nxEsc` (song titles, reward codes), but one missed spot, for example in an imported song file, would let code
   run. A CSP (`script-src 'self'`) is a cheap safety net. Also check `data-id="${p.id}"` in `core.js` (project list), which isn't escaped:
   it's safe only if project IDs can never come from an imported file.
7. **Minor:** the admin key is compared with `!==` (not constant-time; low risk over the network). It's also one key with full power,
   held in the dashboard and in Claude sessions. Rotate it if it is ever pasted anywhere.
8. **Deploy coupling:** the takes service deploys with Fan to See's Cloudflare token, from the fantasy-lab repo. Anyone who can run
   workflows there can deploy Noodle's server, and rotating that token breaks both. That's acceptable for now; move it into this repo
   eventually (the README already explains how).
9. **Pro on the web is checked only in the browser** (`isPro()` in `engine.js`). That's expected, since purchases happen on iPhone through
   StoreKit. Not checked here: whether the iPhone app verifies purchases (StoreKit 2 transaction verification).

## Scalability
- **Web app:** static files on GitHub Pages, so traffic isn't a problem. Load time could be: about 700 KB of unminified JavaScript in 15
  separate files. Minifying would roughly halve it, and the service worker caches it after the first visit.
- **Takes service ceilings (free plan):** about 1,000 KV writes a day (about 250–300 takes), 1 GB stored, 100,000 requests a day. Usage
  stats go to Analytics Engine, so they don't count against these. The README describes the R2 switch, and the code already supports it.
- **Signals that it's time to upgrade:** daily-limit (429) replies showing in the usage dashboard, or storage above about 70% of 1 GB.
  Upgrading means the $5 a month Workers plan. That needs a payment card, which the owner has so far chosen not to add.

## Code quality
- **Very dense formatting** is the biggest problem. For example, `studio.js` is 142 KB in 843 lines, and the app's JS has 230 lines over
  300 characters long. Many functions are a single line with ten or more statements. Diffs and reviews get hard to read, and so do merge
  conflicts between the two Claude sessions. *Fix (no behaviour change):* run a formatter (Prettier) once, in a commit that changes
  nothing else.
- **Global scripts:** 15 classic `<script>` files share state through globals (`S`, `$`, `s2`, `PRO`, …). They must load in a set order,
  and any file can change any other file's state. *Gradual fix:* ES modules, one file at a time, starting with leaf files such as `dsp.js`
  and `key.js`.
- **Leftover markup:** `studio.js` notes that the page's older markup "remains only because the engine still reads and writes some of its
  elements". Hidden DOM used as engine state is fragile and worth removing.
- **Worker:** `handle()` is a single chain of `if`s about 220 lines long. Splitting it into one function per area (takes, songs, invites,
  admin, signups, events, errors) would make each part easy to review and test.
- **Tests:** a real strength. The eval suite and the API tests catch a lot. But `noodle/eval/` holds about 250 files that mix the test
  suite with research and model-training scripts (Python). Moving research into `noodle/research/` would make it clear what `run.sh`
  actually depends on.
- **Docs:** comments are plain and explain why, not just what. Missing: an `ARCHITECTURE.md` covering what each script does, the song
  data model, how state flows, the iPhone bridge (`window.noodle*` calls) and the server API.

## Proposed order of work
1. Before public launch: findings 1, 3, 4 and 6 (rate limiting, install ID in a header, email confirmation, CSP).
2. A formatting-only commit (Prettier) and `ARCHITECTURE.md`. Agree it with both sessions first, because it touches every file.
3. When usage grows: Durable Objects or D1 for counters, invites and rewards; R2 for audio; a decision on the paid plan.
4. Ongoing: ES modules file by file, split the Worker router, separate research scripts from tests.

## Owner's answers (29 Nov 2026)
1. **Agreed:** the four pre-launch fixes (rate limiting, install ID in a header, email confirmation, CSP) are launch blockers. They're on
   ROADMAP section 7, under "Launch blockers from the architecture review".
2. **Agreed:** a one-time formatting commit is OK. It changes only how the code is laid out in the files (line breaks, indentation).
   Users see nothing: the app's screens and behaviour stay exactly the same, and the eval suite must still end ALL PASS. *Timing:* it
   touches every file, so it waits until no other Claude session has Noodle work in progress (another session pushed 34 minutes before
   this was written). See open question 1.
3. **Agreed:** before any marketing, move the takes service to Cloudflare's paid plan with a spending cap. The target is **at least
   1,000 users on day 1, and the server must not throttle growth.** Plan below, and on ROADMAP section 7.
4. **Agreed:** review the iPhone code. Done below.

## iPhone code review (29 Nov 2026)
Reviewed: `noodle-ios/NoodleWeb/NoodleWebApp.swift` (the shell: purchases, the native bridge, the microphone, links, downloads),
`Noodle.entitlements` and `Noodle-Info.plist`. `NoodleApp/` and `NoodleKit/` are a prototype that isn't in the shipped app; they were
only skimmed.

**Done well:**
- Purchases use StoreKit 2 the right way. Only App Store–verified transactions count, refunds (revocations) remove Pro, ownership is
  rechecked on every launch and whenever a transaction arrives, and transactions are finished. A one-time purchase needs no server check.
- The bundled web app is served only from inside its own folder. The microphone is granted without asking only to Noodle's own pages.
- Text sent from Swift into the page is made safe first: song links are filtered to URL characters, prices go through JSON, and
  DeviceCheck tokens are base64.
- Links to other apps and new windows open outside Noodle, not inside it.
- Debug-only features (the Free/Pro test switch, Safari inspection) are compiled out of release builds.

**Findings (proposed fixes):**
1. **Any page shown in the app can use the native bridge** (medium). `noodlePro` and `noodleNative` are added for every page the web view
   shows, and the handlers don't check which page sent the message. Ordinary links inside the app's own frame are allowed to load. So if
   some other web page ever ended up in the main web view, it could start a purchase sheet, ask for a DeviceCheck token, send MIDI or open
   Settings. *Fix:* in both `userContentController` handlers, ignore messages unless `m.frameInfo.isMainFrame` is true and the sender
   (`m.frameInfo.securityOrigin`) is `noodle://` or the live Noodle site. Also send ordinary http(s) links that leave Noodle's own pages
   to Safari, the way new-window links already are.
2. **The live-site fallback runs code from GitHub Pages inside the app** (low–medium). If the bundled page can't use the microphone, the
   app loads `troyskinner3.github.io/arcade/noodle/`, which gets the bridge and the microphone. Then the app's code is whatever is on
   `main` at that moment, not the reviewed build, and anyone who gets into the GitHub account gets code running inside the app. *Fix:*
   check analytics for how often the fallback happens. If it's never, remove it. If not, keep it but apply finding 1.
3. **Song and invite links are tied to `noodle-takes.cracked.workers.dev`** (scaling and brand). The universal link (associated domains)
   and every shared link use the `workers.dev` address. Links people share are meant to work for 2 years, so moving later would break all
   the old ones (or mean running both addresses forever). *Fix, before marketing:* a custom domain (e.g. `noodle.tuttii.io` or
   `links.tuttii.io`) on the Worker, used by the app and in the entitlement, with the `workers.dev` address kept working for links
   already shared.
4. **Small:** the bundle folder check uses `hasPrefix(root.path)` without a trailing `/`, so a sibling folder such as `web2` would also
   pass. There's nothing like that in the bundle today; add the `/` anyway. Downloads use the page's suggested file name directly in the
   temp folder; take only the last part of the name (`lastPathComponent`).
5. **Code layout:** the shell is one 29 KB file holding six types (scheme handler, Pro store, bridge, MIDI, app, web view). Splitting it
   into one file per type would make review easier. No behaviour change.

## Capacity plan: 1,000 users on day 1, no throttling (29 Nov 2026)
**Sources (checked 29 Nov 2026):** Cloudflare spend management, https://developers.cloudflare.com/workers/platform/spend-management/ ;
budget alerts, https://developers.cloudflare.com/billing/manage/budget-alerts/ ; KV pricing,
https://developers.cloudflare.com/kv/platform/pricing/ ; Workers pricing, https://developers.cloudflare.com/workers/platform/pricing/ ;
R2 rates, https://www.cloudflare.com/rates/ . Prices change often: confirm them on those pages before you subscribe.

**What a "cap" can and can't do on Cloudflare:**
- Workers Paid is $5 a month. It includes 10 million requests a month, and for KV, 10 million reads and 1 million writes a month
  (then $5 per million writes) plus 1 GB stored ($0.50 per GB-month after that).
- **Spending limit:** blocks Workers requests and CPU time once spending passes the amount you set. It **does not cover KV, R2 or
  Durable Objects**, and it isn't exact (usage keeps counting for a short while after the limit is reached).
- **Budget alerts** only send email. They never stop anything.
- So the real cap on storage costs has to be **the service's own daily budgets** (`AUDIO_BYTES_PER_DAY`, `SONG_BYTES_PER_DAY`,
  `MAX_SONGS_PER_DAY`, and so on), sized so the worst possible day costs a known amount. Cloudflare's spending limit and alerts are the
  backstop.

**Load estimate for a 1,000-user launch day (proposed assumptions; check them against the first TestFlight numbers):**
- Sharing takes is opt-in. Assume half of users share, about 5 takes each: about 2,500 takes a day. Each shared take costs about 4 KV
  writes today (daily-cap list, record, audio budget, audio), so about 10,000 writes a day. **That is 10 times the free plan's 1,000.**
- Take audio is 16 kHz mono, about 32 KB a second, so a 15 s take is about 0.5 MB. 2,500 takes come to about 1.2 GB a day, which is
  **8 times today's 150 MB daily audio budget**. That budget would cut sharing off at about 300 takes. A year of this would be about
  450 GB: about $225 a month on KV storage, but about $7 a month on R2.
- Song links: 250 a day and 150 MB a day today. A launch with sharing as the main growth loop will need more.
- Requests and usage events fit easily in the paid plan's included amounts.
- **Estimated cost at this level, with audio and song files on R2:** about $5–15 a month. Cap the worst case by setting the daily
  budgets to about 10 times the expected day.

**What must change in the code before marketing (proposed):**
1. Store take audio, song files and previews in **R2** (the `TAKES` binding is already supported). Keep the small JSON records in KV or D1.
2. **Move the shared daily counters out of KV.** Every take and every song link writes the same key (`quota/audio/<day>.json`,
   `quota/songs/<day>.json`). KV allows about one write a second to the same key, so a burst of activity would fail. And because KV can
   take up to about 60 s to show a change in other locations, the budgets aren't actually enforced under load. Use one Durable Object (or
   D1) for counters, invites and the Pro code pool. That also fixes finding 5 in the security section.
3. **Raise the daily budgets** to match the plan, and set them from Worker variables so the owner can change them without a code change:
   audio about 15 GB a day, song links about 2,500 and 3 GB a day, sign-ups about 5,000, Pro rewards as the owner wants.
4. **Rate-limit per install as well as per address.** Many phones on mobile networks share one IP address (carrier NAT). Today's
   40 writes a minute per address could block real users at a launch party or school, even with Cloudflare's rate limiting binding.
5. **Custom domain** for links (iPhone finding 3).
6. Update `noodle-health.yml` and the usage meter for the new storage (R2 size, not 1 GB of KV), and update `noodle-api/README.md`
   ("Cost: none, by design" stops being true).

## Owner's answers, second round (29 Nov 2026)
- **Spending ceiling: agreed at about $50 a month** (spending limit and budget alert). If it is ever reached, the owner decides from actual
  sales whether to keep going.
- **Link domain: still to be decided.** Probably `Tuttii.app` or a variant. `tuttii.io` isn't on Cloudflare. Whichever domain is chosen
  has to be added to the Cloudflare account (moved there, or bought through Cloudflare Registrar) before the Worker can use it.
- **Formatting commit and who does the server work:** the owner asked Claude to propose, then agreed to both (29 Nov; see "Done" below).

## Proposed: the formatting commit
- **When:** in a short window when no Noodle work is in progress anywhere. All the other Noodle branches were already merged into
  `main` on 29 Nov, apart from one stale branch from a week earlier. Steps:
  1. The owner tells the other sessions: "finish and merge your current round, then stop until I say".
  2. This session formats, runs `bash noodle/eval/run.sh` (must be ALL PASS), runs `noodle-ios/sync-web.sh`, and merges to `main`.
     About an hour.
  3. The owner tells the other sessions to update from `main` before continuing.
- **What:** `noodle/js/`, `noodle/app.css`, `noodle/index.html`, `noodle/sw.js` and `noodle-api/src/`, with Prettier (run once with
  `npx`; no new dependency kept in the repo). Not touched: `noodle/vendor/`, data files, `noodle/eval/` and the bundled copy, which
  `sync-web.sh` regenerates. The commit is listed in `.git-blame-ignore-revs`, so "who changed this line" history still points at the
  real changes.
- **Check:** besides the eval suite, a script confirms that the formatted code has the same structure as before (same syntax tree,
  ignoring layout). That proves nothing but spacing changed.

## Proposed: who does what
Keep the folder split that's already in place (two sessions, from 25 Nov), so no two sessions edit the same files:
- **The takes-service session** (owns `noodle-api/` and the deploy): R2 storage, moving the shared counters, invites and the Pro code
  pool into a Durable Object or D1, daily budgets set from variables, the rate limiting binding, accepting the install ID as a header,
  custom domain support, and the health check and README updates.
- **The app session** (owns `noodle/` and `noodle-ios/`): the CSP and the `data-id` check, the iPhone bridge fix (main frame and
  Noodle's own pages only, other links to Safari), the small iPhone path fixes, sending the install ID as a header, and switching to
  the new link domain.
- **This session:** the formatting commit (one cross-cutting job, done in the window above), then nothing else in those folders
  unless the owner says so.
- **Order for the one change both sides touch (install ID as a header):** the server accepts both the header and the old web address
  first and is deployed, then the app switches. Older builds keep working.

## Done: the formatting commit (29 Nov 2026)
- **Owner, 29 Nov:** OK to reformat as proposed, and the who-does-what split is agreed. The owner sent all the other Noodle sessions a pause
  message (finish and merge, then stop until told). They all replied that they had stopped with everything merged. **Owner action:**
  tell them the reformat is done, and send them the who-does-what split (Claude reminds the owner once it's done).
- **Formatted** with Prettier 3.3.3 (`.prettierrc.json`: 140 columns, single quotes, `quoteProps: preserve`, no formatting inside
  template strings): the 16 files in `noodle/js/`, `noodle/app.css`, `noodle/sw.js` and `noodle-api/src/index.js`. `studio.js` went
  from 843 to 4,497 lines. A few lines stay long because they are single long strings, which Prettier never splits.
- **Not formatted: `noodle/index.html`.** The app reads some elements' children by position (e.g. `lastChild.textContent='Edit'`
  in `studio.js`), and reformatting HTML adds whitespace nodes, which could change behaviour. It's short and mostly markup.
- **Proof that only layout changed:** a check parsed every file before and after (JavaScript with acorn: the syntax tree without
  positions, plus every comment's text; CSS: lightningcss's minified output). **All 19 files are identical.** The first run, with
  Prettier's default of removing quotes from object keys (`{"Pop": …}` → `{Pop: …}`), differed in 4 files. That means the same thing,
  but the keys' quotes were kept so the check could be exact.
- **Tests:** `noodle-api` `npm test` 27 of 27 pass; `bash noodle/eval/run.sh`: ALL PASS (102 scripts; the takes replay was skipped because the owner's takes aren't in this checkout). `noodle-ios/sync-web.sh` re-stamped the
  scripts and copied them into the iPhone app.
- The commit is listed in `.git-blame-ignore-revs`. GitHub's blame view uses it automatically; locally, run
  `git config blame.ignoreRevsFile .git-blame-ignore-revs` once.

## Open questions for the owner
1. Link domain: still to be decided. Tell Claude once it's chosen and on Cloudflare.
