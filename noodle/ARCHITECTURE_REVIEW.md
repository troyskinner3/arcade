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

## Open questions for the owner
1. Should the four pre-launch fixes (rate limiting, install ID in a header, email confirmation, CSP) go on the ROADMAP as launch blockers?
2. Is a one-time formatting commit (layout only, no behaviour change) OK, given that both sessions would need to merge it at a quiet moment?
3. What is the launch target, roughly (users a day, takes a day)? That decides whether the free plan is enough.
4. Should the iPhone code (StoreKit purchase checks, the web-view bridge, the microphone grant) get the same review?
