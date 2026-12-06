# Noodle: launch roadmap

The running list of what has to happen before Noodle launches on the App Store. Tick items off as they land, add new ones as they
come up, and keep one line of status per item. `[ ]` to do, `[~]` started, `[x]` done. **Owner** marks a decision only the owner can make.

## 1. Analytics
Today Noodle sends no usage analytics: only crash reports, opt-in shared takes, song links, invites and email sign-ups.
- [x] **Owner:** questions picked: first-song funnel, Pro funnel, feature use, return rates (day 1 / 7 / 30).
- [x] How: Cloudflare Workers Analytics Engine behind the takes service (`POST /v1/events`), no outside company. Free plan: 100,000 events a day, kept 3 months.
- [x] Events in the app (`noodle/js/takes.js`, `track()`): first open / take / 2-part song / export / share, daily open, takes by part type,
      exports by kind, song links, parts and sounds in finished songs, session totals, Pro sheet, Pro tries, buy, purchase result, restore.
- [x] Private by design: no song content, no IP, no name or email. A random usage-stats ID (separate from the takes/links/invites ID)
      lets one phone's path be followed and the owner's phones be left out. More → Send usage stats turns it off and deletes the ID.
- [x] All three privacy files updated (Product Interaction, not linked, Analytics).
- [x] Takes service deployed with `/v1/events` (Analytics Engine enabled on the Cloudflare account).
- [x] Dashboard: "Noodle Usage" (private claude.ai page), refreshed daily at 04:13 UTC by a scheduled task, or on request
      (steps in `noodle-api/README.md`). Reads `GET /v1/admin/stats` (token: `ANALYTICS_TOKEN` secret on the takes service).
- [ ] New iPhone build (Xcode / TestFlight): the app runs its bundled copy of the web app, so iPhone usage is only counted
      from the first build made after the usage stats change.
- [ ] After that build: find the owner's usage-stats ID and add it to the leave-out list (`PUT /v1/admin/stats-exclude`).
- [ ] App Store Connect privacy answers: enter them from `noodle-ios/APP_STORE_PRIVACY.md` (Device ID now also for Analytics; Product Interaction).

## 2. Final UI deep dive
- [ ] Screen-by-screen review against `noodle/STYLE.md`: first open, recording, note editor, drum editor, track menus, mix, More,
      Pro sheet, export, song links.
- [ ] First-run flow: a new person gets from opening the app to hearing their own song quickly, with no explanations needed.
  Done: Get started goes straight to the Studio. Sharing takes is asked after the first kept take, email news after the first finished
  song (back on the Songs list), Teach Noodle your voice after the third kept take.
- [x] Empty, error and offline states: mic refused (a sheet with Open Settings and Import), song link offline vs. deleted, nothing heard (already explained).
- [x] Small and large iPhones (SE 375 pt to Pro Max 430 pt: everything fits) and VoiceOver names on every control (ⓘ reads its explanation).
- [ ] **Owner (3 Dec: later, after launch):** larger text (Dynamic Type): the app's text doesn't grow with the iPhone's Text Size setting yet. Decide whether the app
  should zoom with it (Claude's suggestion: up to about 120%, so layouts still fit). Light mode is now a real light theme; owner to check.
- [ ] Copy pass: no AI-sounding words, plain names, ⓘ for explanations.
- [ ] New rules from the review go into `STYLE.md`.

## 3. Final voice-to-MIDI tuning
- [ ] Experiments go to TestFlight builds, not only Xcode builds (owner's rule, 3 Dec: the owner only uses TestFlight): detect TestFlight in the
  app and show Tap notes there (and the Free / Pro test switch, if the owner agrees). Then the owner decides Tap notes from TestFlight.
- [ ] Run the full eval (`noodle/eval/run.sh`) and record a baseline round in `eval/README.md`.
- [ ] Tune the weak spots it shows (repeated notes, fast runs, note ends, beatbox hits in noisy rooms), checked against the owner's takes.
- [ ] Test on older and slower iPhones: no lag between singing and notes, no dropped audio.
- [ ] Quiet-room and noisy-room takes; AirPods and the built-in mic.

## 4. App Store listing and optimization
Draft copy is in `noodle-ios/APP_STORE_LISTING.md`.
- [x] **Owner:** Pro price: $4.99 (set in App Store Connect).
- [ ] Final name, subtitle and keywords; check what similar apps rank for.
- [ ] Screenshots (`noodle-ios/app-store/make_screenshots.js`): final set for the latest UI, first two screenshots carry the pitch.
- [ ] App preview video (hum → song in 15–30 s).
- [ ] Privacy answers entered in App Store Connect from `APP_STORE_PRIVACY.md`.
- [ ] Review notes for Apple (how to test Pro, song links, reporting a song).
- [ ] Ask for ratings in the app at a good moment (after a finished song), not on first open.

## 5. Pro and pricing
- [ ] **Owner:** confirm or change every "proposed" line in `noodle/PRO.md`, so the code and the list match what launches.
- [ ] Purchase, restore and the invite reward (offer codes) tested end to end in TestFlight with a sandbox account.

## 6. Legal and privacy
- [ ] **Owner:** read the privacy policy once more (`noodle/privacy/`; effective date 22 Nov 2026 is set, no draft notice left).
- [x] Terms of use drafted (`noodle/terms/`), agreed to before a first song link, linked in More; App Review note on user content written.
- [ ] **Owner:** review the terms draft (24-hour report response is promised there), then remove the draft box and set the date.
- [x] Sample and sound licenses checked for commercial use (`noodle/samples/CREDITS.md`) and credited in the app (More → Sound credits).
- [x] Reporting a shared song works and the owner can see and act on it: `GET /v1/admin/reports`, take down or restore (takes service).
- [ ] **Owner:** deploy the takes service, and turn on the report email (Cloudflare Email Routing; steps in `noodle-api/README.md`).
- [ ] **Owner:** auto-forward support messages and song reports to your personal email, so you see them in time:
  - Song reports (sent by the takes service once the report email is on): from `REPORT_FROM` (e.g. noodle@tuttii.io), subject
    `Noodle: song reported (<count>) “<song title>”`, or `Noodle: song reported and hidden (<count>) “<song title>”` once it is hidden.
    Filter: subject starts with `Noodle: song reported`.
  - Support (Help and contact, the support page, privacy policy, terms): to `info+noodle@tuttii.io` (3 Dec), subject `Noodle support`.
    Gmail delivers it to info@tuttii.io; a filter on the address `info+noodle@tuttii.io` catches it even if the subject is edited.
- [ ] **Owner (decide later):** a support address of its own (e.g. noodle-support@tuttii.io) so a forwarding filter on the address catches
  every support message (a mail app always lets people edit the subject). Then Claude switches the app, support page, privacy policy,
  terms and App Review notes to it. Alternative: an in-app contact form sent through the takes service with a fixed subject prefix
  (more work, and the privacy policy and App Store answers would change).
- [ ] **Owner:** review reported songs within 2 working days (the terms promise it). A report hides the song at once; restore with
  `PUT /v1/admin/songs/<id>/restore`, remove with `DELETE /v1/admin/songs/<id>` (admin key; see `noodle-api/README.md`).

## 7. Server (takes service) readiness
- [ ] **Owner:** move the deploy out of the Fan to See repo into its own Cloudflare token and workflow (see `noodle-api/README.md`), or keep it.
- [ ] Check Cloudflare free-plan limits (requests, KV reads/writes, storage) against launch-day traffic; know what happens if they're hit.
- [x] Alerts: `.github/workflows/noodle-health.yml` checks the service every 30 minutes, and once a day checks crash reports (more than 25
  distinct a day) and reported songs waiting for review. A failed run is the alert: GitHub emails you.
- [x] **Owner:** for the daily checks, add the repository secret `NOODLE_ADMIN_KEY` (set; confirmed from the daily check's log, 3 Dec) (the takes service's `ADMIN_KEY`) in this repo's
  Settings → Secrets and variables → Actions. Check that GitHub emails you about failed workflow runs (github.com → Settings →
  Notifications → Actions). If the repo goes 60 days without changes, GitHub pauses the schedule; turn it back on under Actions.
- [x] App-side security fixes (from the security review): the website ignores a saved Pro flag and console purchase reports (Pro is
  bought in the iPhone app); the app gives the microphone only to Noodle's own pages; a song file with an unknown instrument or broken
  settings opens without errors (the bad part is left out, missing settings get defaults).
- [x] Rate limits on sign-ups, song links and invites, so one person can't fill the storage: reads limited too (240 a minute per address),
      daily storage budgets for song links and take audio (150 MB each), previews 1.5 MB at most, invites closed without DeviceCheck.
      Still true: 1 GB free storage fills in about a week of heavy use (real or not); then move to R2 or clear old takes.
- [x] **Owner, soon and before launch: deploy the takes service, in this order.** Done 3 Dec (steps 1-4; step 5, narrowing the token, waits on Fan to See's needs). The code is all on `main`; none of it is live until
  step 4 (new limits, 1-year takes, storage meter, report email cap, `finish_song` count).
  1. Cloudflare plan: dash.cloudflare.com → Manage Account → Billing → Subscriptions. No "Workers Paid" listed = Free (owner believes
     Free, 27 Nov; confirm there). On Paid, overuse is billed with no cap: set billing alerts first and tell Claude.
  2. DeviceCheck key (stops fake friends collecting Pro codes; invite joins are refused until it is set):
     a. https://developer.apple.com/account/resources/authkeys/list → + → name `Noodle DeviceCheck`, tick DeviceCheck → Continue → Register.
     b. Download the `.p8` file (only once; keep it safe) and note the Key ID.
     c. Cloudflare → Workers & Pages → noodle-takes → Settings → Variables and Secrets → Add, type Secret: `DC_KEY` = the whole `.p8`
        text (with the BEGIN and END lines), `DC_KEY_ID` = the Key ID.
     d. Same page: check `APPLE_APP_ID` exists, like `TEAMID.io.tuttii.Noodle` (Team ID is top right on developer.apple.com); add it as
        Text if missing. Don't add `DC_ENV` (TestFlight and the App Store don't use it).
  3. Same page: check `ADMIN_KEY` is long and random (32+ characters). If you replace it, tell Claude (its sessions use it too).
  4. Deploy: tell Claude, or https://github.com/Persnickety-Games/fantasy-lab/actions/workflows/noodle-takes.yml → Run workflow.
     Afterwards: Claude runs `POST /v1/admin/ledger-import` once (moves invites and Pro codes into the Ledger) and checks
     `GET /v1/admin/ledger`; tell the app session so it turns the `finish_song` event back on and switches takes to the `X-Owner` header.
  5. Narrow the Cloudflare API token (My Profile → API Tokens) to Workers Scripts Edit, Workers KV Storage Edit and Workers R2 Storage
     Edit on this account only (it also controls Fan to See; R2 is needed once files move there).
- [x] **Owner** decided (25 Nov): takes are kept 1 year (was 3; privacy policy updated). Watch storage with `GET /v1/admin/usage`
  and move to R2 (10 GB free, needs a card; set billing alerts) when it passes about 70% of the free 1 GB.
- [x] Daily storage alert: `.github/workflows/noodle-health.yml` reads `GET /v1/admin/usage` once a day and fails (emails you) above 700 MB
  of the free 1 GB. Until the takes service is deployed with that route, it shows a warning instead.
- [ ] **Owner, before anyone gets news: email list with Kit (free plan, up to 10,000 subscribers).** Sign-ups aren't checked today
  (anyone can add or remove any address), so each address must confirm by email first. Cloudflare can only email verified addresses,
  so Kit sends the confirmation. A 10-minute test first, since Kit's docs don't say whether these two work:
  double opt-in on the free plan, and the confirmation email when someone is added through the API.
  1. Make a free account at https://kit.com/ on the free plan. If it asks for a card, stop and tell Claude. (It will likely ask for a
     mailing address for email footers; anti-spam laws require one.)
  2. Make a form: Grow → Landing Pages & Forms → Create new → Form (any design). In its settings turn on the confirmation email
     (Kit calls it the "incentive email"). If there is no such option on the free plan, tell Claude.
  3. Note the form's number in the address bar while editing it.
  4. Make an API key: https://app.kit.com/account_settings/developer_settings → Add a new key → name it "Noodle" → copy it (shown once).
     Don't paste it in chat: tell Claude, which opens a secure form to save it.
  5. Claude adds your own address through the API. If a "please confirm" email arrives, Claude connects Noodle's sign-ups to Kit
     (the key becomes the Cloudflare secret `KIT_API_KEY`) and moves the addresses already collected over, asking each to confirm once.
  If no confirmation arrives: the service can post to Kit's public form like a website form does (no key; not a documented API),
  or switch to Brevo (300 emails a day free; its double opt-in sign-up still to be checked).
- [x] Usage event `finish_song`: on from 3 Dec (the takes service is deployed); what Finish song added and how many parts. Privacy updated.
- [x] Shared songs are limited to 8 MB, and nearly all of that is the kept recordings (about 125 KB a second at 48 kHz, so about
      65 seconds in total). A 32-bar song with a full-length hummed part can't be shared, and every copy of a recorded part stores its
      whole recording again. App side (app session): share each recording once (copies point to it) and/or at 24 kHz. Raising the server
      limit instead would let fewer songs fit the daily storage budget.
      Done (app session, 27 Nov): each recording goes into a song once (copies point at it, takeRefs; older builds play copies silent)
      and song links carry recordings at 24 kHz (backups keep the original): 4 copies of a 10 s take went from 5.0 MB to 0.6 MB; 8 MB now
      holds about 2 minutes of distinct recordings. eval/songsize_test.js.
- [x] Cloudflare token given only to the deploy step (Fan to See `noodle-takes.yml`, on its `main` since 25 Nov).
- [x] Hardening (25 Nov): strict WAV check, nosniff on every reply, report emails only on a song's first report (30 a day at most),
      reports stop being stored after 10, Pro codes marked when handed out (no double handout), `GET /v1/admin/usage` storage meter.

- [ ] **Launch blockers from the architecture review** (owner agreed 29 Nov; details in `ARCHITECTURE_REVIEW.md`):
  - [x] Real rate limiting (Cloudflare's rate limiting binding), per install as well as per address, so one script can't use up a day's budgets.
        Done in the takes service 29 Nov (300 writes / 1,200 reads a minute per address, 60 writes per install; live after the deploy).
  - [~] Install ID sent as a header (`X-Owner`) and stored hashed for takes, like song links, not in the web address. Server side done
        29 Nov: accepts `X-Owner` (`PUT /v1/takes/:take/meta|audio`, `DELETE /v1/takes/:take`, `DELETE /v1/installs`) as well as the old
        addresses, and stores takes under the hash either way. **App session:** switch once the deploy is live.
  - [ ] Email sign-ups confirmed by email before use (the Kit item above).
  - [x] Content Security Policy on the web app; the `data-id` in `core.js`'s project list (29 Nov, app session: escaped, and a loaded song's
    settings are always numbers and text, since an imported file's tempo reached the page unescaped; blocked items come in as crash reports).
  - [x] iPhone: the native bridge answers only Noodle's own pages in the main frame; links that leave Noodle open in Safari (29 Nov, app
    session; plus the two small path fixes). **Owner:** checked by the next Xcode build (can't be compiled here).
  - [x] App: the install ID goes in the `X-Owner` header for shared takes and deleting them (3 Dec, after the deploy).
  - [x] Link domain: `noodle.tuttii.app`, live 3 Dec (takes service and links; Noodle security review). The app calls it and the iPhone
    app's Associated Domains include it (3 Dec); the old workers.dev links keep working.
  - [x] `noodle.tuttii.app` serves Noodle's privacy, terms and support pages (noodle-web; no public web app for now, owner 3 Dec);
    then the app's privacy / terms / support links and the App Store docs move there. The iPhone app's website fallback is removed
    (3 Dec; in the next TestFlight build). Done 4 Dec: noodle-web live, links moved (app, Webflow page, App Store docs).
  - [x] **Owner:** GitHub Pages source → GitHub Actions (only the games and Noodle's pages published; done and checked 3 Dec).
- [ ] **Owner, before any marketing: Cloudflare Workers Paid plan with a cap** (owner, 29 Nov). Target: at least 1,000 users on day 1, with no
  throttling caused by the plan. Cloudflare's spending limit covers only Workers requests and CPU, not KV or R2 storage, so the service's own
  daily budgets are the real cap. Plan in `ARCHITECTURE_REVIEW.md` ("Capacity plan"). Steps:
  - [ ] **Owner:** subscribe to Workers Paid, set a Workers spending limit and a budget alert of about $50 a month (agreed 29 Nov; if it is reached, decide from actual sales whether to continue).
  - [x] Take audio, song files and previews on R2 (29 Nov: used as soon as R2 is on for the account; the deploy creates the bucket and
        its lifecycle rules); the shared daily counters, invites and the Pro code pool in a Durable Object, the Ledger (`noodle-api/src/ledger.js`).
        **Owner:** turn on R2 (Cloudflare → R2) once on Workers Paid, and allow the token Workers R2 Storage: Edit (step 5 above).
  - [x] Daily budgets set from Worker variables (29 Nov), defaulting to about 10 times the expected day once files are on R2 (list in
        `noodle-api/README.md`); the health check watches KV storage and the Ledger, and the usage meter shows R2 separately.
  - [~] Custom domain for song and invite links (before links are shared widely); the `workers.dev` address keeps working for old links.
        Server side ready 29 Nov (`LINK_ORIGIN` variable, a `[[routes]]` block to uncomment in `wrangler.toml`).
        **Owner:** pick the domain (probably `Tuttii.app` or a variant; `tuttii.io` isn't on Cloudflare) and add it to the Cloudflare account.

## 8. Quality
- [ ] Crash reports reviewed and the top crashes fixed.
- [ ] A TestFlight beta with a handful of outside people; collect what confuses them.
- [ ] Songs survive an app update (saved songs open in the new build).
- [x] Owner review 22 Nov: stuck Pro sheet fixed, FX start quieter, tap empty space to deselect, one Loop button with the yellow band,
  plainer Pro preview text, Delete track button, drum fills per part (round 15 in `eval/README.md`).
- [x] Owner review 24 Nov (round 16 in `eval/README.md`): example loops with a sweep up, risers' Octave, bar numbers in every editor,
  handles on a new part's outline, Transitions / Mix effects names, track names follow the pick, Bitcrusher and Vinyl brake rebuilt.
- [ ] **Owner:** confirm the new "proposed" lines in `PRO.md` (track names, new-part handles, Octave on Transitions).
- [x] Metronome buzz checked by the owner (25 Nov): −15 ms felt right, now the default (Buzz timing still there). The double buzz at the start
  (the record-start tap landing on the first beat) is gone.
- [ ] **Owner:** launch date, and whether to release by hand after Apple approves.
- [ ] Website landing page with the App Store link, and the support page (`noodle/support/`) current.
- [ ] Launch posts and a short demo video for TikTok, Reels and Shorts.
- [ ] First-week plan: read reviews and crash reports daily, ship a quick fix build if needed.

## Owner's TestFlight notes, 26 Nov (round 28 = A, round 29 = B)
- [x] No page zoom (double-tap anywhere; pinch in the app).
- [x] Another version greyed out when there's none; it and its ⓘ at the right end of the editor bar.
- [x] Same-pitch overlap: stretching or moving into a note at the same pitch pushes it later / removes it (live, like Ableton).
- [x] A note's front edge can be dragged too.
- [x] Note editor scrolls through every octave (swipe the grid or drag the keys); Octave − / + for selected notes.
- [x] Track sheet: More settings starts closed; only everyday controls; Effects, Your kit and Voice open in place; Chord is a proper dropdown.
- [x] Section types from a list (9 types) with automatic numbering (Verse 1, Verse 2).
- [x] Note preview sounds as the finger lands; the playhead follows what's heard (sound lagged the picture by ~1/8 note on the speaker).
- [x] (27 Nov: 3 ms on the speaker, still small after switching apps; Buzz timing default now +50, the owner's setting.) Check the sound delay on the next build (hold the position counter); if it's still large, look at the app's audio session (it stays in
  play-and-record mode all the time).
- [x] Pads as ways to record into a track (owner, 26 Nov): Record on an instrument track asks once "How do you want to record?" (Mic, Drum pads,
  Chord pads, Note pads, Tap a rhythm, Play pad, by track type), remembered per track, changed with Record with in the track sheet; takes run
  from the playhead until Stop (up to 16 bars) like mic takes; Tap it in leaves Add track.
- [x] Mix effects track header: M and S in the same right-hand spot as other tracks (no R).
- [x] The copy button on an empty spot does nothing: hide it there (show Paste here when something is copied); clearer copy icon.
- [x] Sound delay grown after switching apps: the audio restarts by itself (checked on return and every few seconds while stopped).
- [x] Share sheet: compact rows (icon, name, a short tag; details behind ⓘ).
- [x] Before and after share video, step 1 (28 Nov): one bar of your recording, then the song; 1080x1920; see `SHARE_VIDEO.md`.
- [x] Usage stats ⓘ says "anonymous ID" plainly.
- [x] Teaching the crash: it's kept (it was thrown away as metronome bleed); nothing plays after teaching.
- [x] Beats: Use this beat pinned after a pick; closing puts the playhead back; a free beat is no longer called Pro.
- [x] Buzz timing range ±300 ms; default +50 ms (owner, 27 Nov: right on the build with the delay fix).
- [x] A short pluck at bar 1 when the song's last note rings past the end (first pass now clean; exports too).
- [x] No sound from tapping notes or keys after Pause (fixed).
- [x] Pads silent when opened while the song plays (owner, 28 Nov: the Play pad the first time); same fix, `padsound_test` checks every pad.
- [x] The owner's Xcode setup (Info.plist with the link scheme and background audio, Associated Domains, team, iPhone only) is in the repo (28 Nov; `noodle-ios/README.md`).
- [x] Pads sound the same live as the part they make (owner, 28 Nov; see `PADS.md`).
- [x] Play pad sweep kept as a curve and played back (owner, 28 Nov); the rule for every future pad setting is in `PADS.md`.
- [x] Play pad Mod (owner, 5 Dec): what up and down changes, per track; 7 settings and 2 two-in-one, 3 free (`PADS.md`, `PRO.md`).
- [x] Sound late after switching apps on the pad screen or while playing: the delay check now runs everywhere (owner, 28 Nov).
- [x] Glitchy, late sound after switching apps with the Drum pads open (owner, 29 Nov; `AUDIO.md`): fresh audio on return, nothing plays in the background. **Owner:** check on the next build.
- [x] Felt metronome timing measured from each Mic take's count-in, re-timed every bar, no extra start tap on pads (owner, 29 Nov; `AUDIO.md`). **Owner:** check on the next build.
- [x] Tap a rhythm removed (owner, 29 Nov).
- [ ] A different way to record to replace Tap a rhythm (owner, 29 Nov: ideas welcome).
- [x] Open hat in the kit and recognized when beatboxing (2 Dec; `KIT.md`). **Owner:** record a beatbox take (closed hat, open hat, crash) with Share my takes on.
- [x] More percussion: 16-drum kit, two pad sets, kit up to 24, add/remove in Your kit, Pro extras, the "ding" (2 Dec; `KIT.md`).
- [x] Instrument and Sound dropdowns (with ‹ › for sound) on the pad screen, as the track's header menu (2 Dec; `PADS.md`).
- [ ] Edit pad curves (automation) in the timeline or note editor, Pro only (owner, 28 Nov; `PADS.md`). Not started.
- [x] Livelier rhythms (syncopation, pushes, genre grooves) in everything Noodle writes (round 29: GROOVES; chorus comping and bass syncopated, bass can lock to the kick).
- [x] Finish song on one short loop makes a verse and a chorus that really differ (owner, 4 Dec; `FINISH_SONG.md`).
- [x] Finish song: five song shapes at about 16 bars, random, with Another version (owner, 5 Dec; `FINISH_SONG.md`).
- [ ] Finish song: more shapes over time (outro, pre-chorus, bridge, key change, stop before the drop; `FINISH_SONG.md` ideas).
- [ ] Finish song: the same verse / chorus rules for longer songs with their own sections (`FINISH_SONG.md`, next).
- [x] Finish song: the song's real length, its sections (marked or worked out), each filled for its role; no filling empty bars (round 29).
- [x] Modern-genre data: Chordonomicon (MIT), McGill Billboard (CC0), Groove MIDI (CC BY 4.0), approved by the owner 26 Nov; genre.json; credited in More → Credits.
- [x] Beats reworked (owner, 27 Nov): rock, country and Afrobeats removed (the Guitar sound isn't a convincing rhythm or acoustic guitar,
  and a weak Afrobeats risked disrespecting the music); Slow Steam replaces the Pro lo-fi (swung hip-hop lo-fi on dotted eighths); Dembow
  Nights has a plucky, spaced bass on dotted eighths; new Pro beats Silk (R&B) and Neon Dembow (reggaeton). Every genre: one free, one Pro.
- [x] A clean electric and an acoustic guitar sound (round 30): Acoustic guitar (Meta, CC0, free), Nylon guitar (Meta, CC0) and Clean
  guitar (FreePats, CC0), strummed on chords; plus Finger bass (Karoryfer, CC0) and eight synths in the spirit of modern pop, hip-hop and
  EDM sounds; Envelope (Pro).
- [ ] Rock and country beats again, with the new guitars (ask the owner to listen first).
- [ ] Desktop web app tied to the phone account (songs synced; export the DAW pack straight on the laptop). Post-launch; needs accounts and sync.
- [ ] Laptop layout: use the width (taller curve editor, effect list as a column). Post-launch (owner, 26 Nov).
- [x] Count-in chord moved to Mic and timing → More settings.
- [x] Timeline lines at the snap size (merging to beats, then bars, zoomed out).
- [x] Pro badges on the Mix effect buttons no longer cut off.

## Faster beat making (owner, 25 Nov; build in small chunks, test each)
- [x] Finish song: one tap fills in what's missing (drums, bass, chords, a melody, transitions, a mix effect). Free.
- [x] Finish song writes real lead melodies (most of the time; otherwise an arp), from the tables Musical mode learned from ~45,000
  public-domain and CC0 tunes: call-and-response 2-bar phrases, chord tones on strong beats, real phrase endings, any key.
- [x] Chords and bass from data (round 24): progressions with their harmonic rhythm, bass patterns and comping rhythms learned from
  15,247 public-domain songs (`harmony.json`).
- [x] Draw notes: Draw (next to + All notes in the note editor); a finger line becomes notes on the beat and in the key, replacing what
  was under it. One voice for now.
- [x] Draw chords: a line above or below notes adds a second voice; over a line redoes it (round 27).
- [x] Drum pads: a big pad per kit sound, tapped in time into a drum part, with Add more to layer passes (round 26).
- [x] Chord pads: the key's chords as big buttons; tap them in time to record a progression (round 26: Add track → Tap it in). Later: the bass can follow.
- [x] Tap a rhythm, Noodle picks the notes: a melody that fits the chords from tapped timing alone (round 26).
- [x] In-key note pads: one pad per note of the scale for tapping a melody; Add more for a second line (round 27: Note pads).
- [x] Continue this: stretch a 2-bar part to 8 bars with variation and an answering phrase (round 27: note editor •••).
- [x] Play pad (an XY pad, inspired by the Kaossilator, own design and name): across = notes in the key, up and down = brightness,
  recorded with the notes (round 27: Add track → Tap it in).
- [ ] Play pad settings: range, snap off and an arpeggio mode. Pro (owner, 25 Nov): the default pad stays free, changing it needs Pro
  (shown with the Pro preview, like Mix effects).

## Controller tab (phone as a MIDI controller for a DAW; plan in `DAW.md`)
- [x] Prototype in the app (28 Nov): Send to computer on the pad screens.
- [x] Owner's test with Ableton by cable (6 Dec): works; the delay was AirPods on the Mac. Free (owner, 3 Dec). Usage event `daw` live (3 Dec).
- [x] Controller tab, native (6 Dec): + → Songs → Controller → More; Play pad, Note pads, Chord pads, Drum pads, Keyboard, Faders;
  settings menu with connection, Bluetooth, steps for 9 DAWs, key, scale, octave, channel, velocity. Send to computer taken out of the Studio.
- [ ] Owner: TestFlight build, test each controller in Ableton (cable, then Bluetooth).
- [x] Beatbox and Hum / sing / whistle in the Controller (native, 6 Dec; tune with the owner's own voice).
- [ ] Idea (owner's question, 6 Dec): send audio, e.g. Noodle's own sounds, to the Mac over the same cable (`DAW.md`).
- [ ] Plugin (VST3 / AU, Mac first): TBD for launch, possibly a release shortly after (owner, 6 Dec; `DAW.md` → Plugins).

## After launch (not blocking)
Ideas in `noodle/IDEAS.md` (beat pads, strumming, face tracking and more).
- [ ] Idea (owner liked the sound, 4 Dec): a "trill" effect on the pads that flips between two held notes and records it as the notes heard (`PADS.md`).
