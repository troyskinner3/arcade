# Noodle: growth and launch plan

The running plan for getting Noodle's first 1,000 users. Owner + Claude, $0 budget unless the owner approves a spend, ~5 h a week
(weeknights and weekends). Future sessions: read this first for any marketing, launch or growth work, tick items off, log results in
**Results log** at the bottom, and add new ideas under **Ideas backlog**. `[ ]` to do, `[~]` started, `[x]` done.
**Owner** = only the owner can do or decide it. Status: **agreed** (owner confirmed) or **proposed** (waiting on the owner).

Owner's limits (27 Nov): no face on camera if it can be avoided; no personal social accounts; don't ask friends and family;
Reddit from mid-December (a new account is building karma); ads only after free channels give data, small and capped.

Started 27 Nov 2026. Launch tasks that are product or store work stay in `ROADMAP.md`; this file is the marketing side.
**All copy (posts, pitches, captions, pages, emails) follows `noodle/BRAND.md`** (owner, 3 Dec): Noodle is not a humming app.

## Top of the list
- [~] **First: make everything private (option A, agreed 27 Nov).** The repo `troyskinner3/arcade` is public, so the code, these notes
      and their history can be read by anyone. Addresses agreed 3 Dec (`noodle/WEB.md`): Noodle's pages on Webflow at **tuttii.app/noodle**
      (live 3 Dec), the web app and every song and invite link on **noodle.tuttii.app** (links live 3 Dec). Left: Noodle app feedback and
      Noodle security review move the web app off GitHub Pages to Cloudflare (hosting choice in `sessions/keen-bardeen.md`); then
      **Owner** makes the repo private in GitHub settings. Before outside testers or App Store submission.
- [ ] **Owner:** pick the handle for Noodle's social accounts (same on TikTok, Instagram, YouTube, X), then reserve them. Brand name:
      "Noodle by Tuttii" (`BRAND.md`); the handle must not mention humming.
- [x] Web address: tuttii.app/noodle and noodle.tuttii.app (agreed 3 Dec, `noodle/WEB.md`).
- [ ] **Owner, before any marketing:** takes service on Cloudflare Workers Paid with a spending limit and a ~$50/month alert (agreed
      29 Nov; ROADMAP §7). The only planned spend so far; target: 1,000 users on day 1 without the server throttling growth.

## Goal and the number we count
- **North star: people who made a song** (first song with 2+ parts, `first_song2`). Installs are tracked but are not the goal. (agreed)
- Target: 1,000 song-makers. Growth over money for this cohort: generous Pro, no paywall pressure. (agreed)
- Expectations (Claude's estimate, not data: there are no solid public numbers for a solo, no-ad music app launch):

  | Stage | Guess | What would make it faster |
  |---|---|---|
  | Private beta | 25–50 testers | a Reddit post that lands |
  | Launch month | 150–400 installs | press pickup, one video that takes off |
  | ~3 months after launch | ~1,000 installs, ~400–600 song-makers | a working share loop (people bring people) |
  | 1,000 song-makers | 4–6 months after launch | same |

  One viral short video can do all of this in a week. The plan doesn't count on that happening.

## Who it's for (agreed 27 Nov)
1. **Producers and music-tech fans** (first): "music note-taking": catch an idea when it strikes, take it to the DAW later (DAW pack, MIDI).
   Reachable through communities and press, at small numbers. These people care about how well it works and give good feedback.
2. **Teens and casual makers** (second, bigger): beats, loops and raps to send to friends. Reachable through short video and sharing
   between friends. This is where volume comes from, if the share loop works.

Positioning (owner, 3 Dec; the full rules are `noodle/BRAND.md`): **Noodle reimagines making music for the phone**: the easiest way to get
a musical idea out of your head and into a real song, using things only a phone can do (voice, the touchscreen's pads, drawing notes,
and more to come). Standard description: "Noodle reimagines making music with your phone. Sing, tap, draw, beatbox, hum, swipe and more
to get musical ideas out of your head and into the world."
- **Not a humming app.** Never lead with humming, never call it hum-to-song or voice-to-MIDI; when listing ways in, give several, with
  touch alongside voice. (Replaces the 27 Nov line "hum → song stays the hook in demos and the store page".)
- Against AI music generators: they invent the song for you; Noodle turns *your* idea into music. Drafts: "Make the song in your head." /
  "Your idea, not a prompt." / "Music making, reimagined for your phone." Don't call it AI.
- Lasting copy (store description, page headlines, bios) names no specific feature: "sing, tap, draw, swipe" ages well, "the Play pad"
  doesn't. Feature names belong in posts, feature lists and release notes.
- Plain facts: free to start, no account, no ads, one-time Pro.

Competitors: the 27 Nov list (Nada, HumTrack, Hum2MIDI, ToneScribe Pro, AnySing, Humming Note, HumBeatz) is the voice-to-MIDI corner,
not Noodle's category. To do (Claude): a new list of phone music-making apps (pads, beat makers, sketchpads, DAWs on iPhone) with prices
and ratings, to find where "many ways in, your own idea" stands out.

## Phases
No launch date yet: the owner is polishing the core first (agreed). Each phase starts when the one before it meets its exit check, not on a date.

### Phase 0: get ready (now, while polishing)
Exit check: funnel tracking live, accounts reserved, the landing page collects emails.
- [ ] **Owner:** reserve the handles once picked (see Top of the list), from a tuttii.io email.
- [ ] **Owner:** Kit email list (steps already in `ROADMAP.md` §7).
- [ ] Funnel tracking: see **Measurement** below (Claude, in the app and takes-service folders; coordinate with those sessions).
- [~] Landing page: **tuttii.app/noodle is live** (3 Dec, Webflow; "Make the song in your head.", "Coming soon to iPhone"). Still to add:
      a 15-second demo, a TestFlight or email sign-up until launch, "Try it in your browser", then the App Store button.
- [ ] **Owner:** try 2–3 phone music apps from Claude's new competitor list on the same idea; note where Noodle wins.

### Phase 1: private beta (from mid-December, when the new Reddit account is ready)
Exit check: 25+ outside testers; from the data, most testers finish a first song, and some come back in week 1. Fix what confuses people.
- [ ] TestFlight public link (Apple reviews the first external build; usually about a day).
- [ ] Recruit: one beta post per community, in each one's allowed thread (see **Channels**), plus BetaList (free, slow queue).
- [ ] If we're doing Android: run Google Play's required closed test (12+ testers for 14 days) at the same time, with the same testers.
- [ ] Short in-app question after the first song: "How did you find Noodle?" (one tap). Testers who reply become our first fans.

### Phase 2: soft launch (App Store live, no push yet)
Exit check: about a week with no bad crashes, and the store page converts visits into installs.
- [ ] **Owner:** Apple featuring nomination in App Store Connect (Featuring → Nominations → App Launch). Apple asks for at least 2 weeks'
      notice and suggests up to 3 months: submit it as soon as there's a launch date.
- [ ] Store page: screenshots and a 15–30 s preview video (ROADMAP §4); keywords checked against competitors. The listing draft
      (`noodle-ios/APP_STORE_LISTING.md`) still leads with humming: rewritten from `BRAND.md` by the App Store session the owner plans.
- [ ] Rating prompt after a finished song (ROADMAP §4), so launch week starts with some ratings.

### Phase 3: launch week
- [ ] One day with everything: Reddit posts, Product Hunt (web version as the try-it link), a press email, first videos.
- [ ] Press: music-tech sites that cover small iPhone apps (MusicRadar covered HumBeatz): MusicRadar, CDM, Gearnews, MusicTech, Synth
      Anatomy, Sonicstate. Pitch = 2 lines + a 30 s video + TestFlight or promo codes, worded from `BRAND.md`. Claude drafts, **owner** sends.
- [ ] iOS music communities: Audiobus forum, KVR iOS forum, r/ipadmusic.
- [ ] Founding-member offer is live (see **Product changes**).

### Phase 4: months 1–3 after launch
- [ ] Faceless video engine (below), 3 posts a week.
- [ ] Seed creators: 20 small music creators (1k–50k followers) get free Pro codes, no strings. Claude finds and drafts; **owner** sends.
- [ ] Android + web listing (if agreed).
- [ ] Weekly challenge prompt ("make a villain theme"): material for posts and a reason to come back.
- [ ] Month 2: if the free channels have data, consider a small paid test (see **Paid, later**).

## Product changes for growth (proposed, waiting on the owner; Pro changes also go into `PRO.md`)
Build order (agreed 27 Nov; only the DAW and video sessions run until those settle, then the next item): 1. share video (now) → 2. growth plumbing (before the beta) → 3. Founding 250 and gifts (before
launch) → later: remix chain, invite month, Android. DAW connection has its own session. Starting prompts: `noodle/briefs/`.
In order of expected effect:
1. **Share video built for TikTok and Reels** (owner loves it, 27 Nov). Plan, decisions and action items: `noodle/SHARE_VIDEO.md`; step 1 built 28 Nov. Vertical. Starts with the raw input (a pad take, a drawn melody,
   beatbox, singing or humming) and cuts to the full song exactly on a downbeat: that before/after is the pitch. Will need several rounds to feel right. A small "Made with Noodle" tag with the link. Then direct posting to TikTok (TikTok Share Kit, free; the app needs
   photo-library access). Every shared song becomes an ad, and the same videos are our own faceless content.
2. **Listen page → "Make your own" / "Remix this".** Every song link page gets an install button (with a source tag, so installs from
   song links are counted) and, on the web, "Open in your browser".
3. **Founding 250 (agreed 27 Nov).** The first 250 people who make a song get Pro free for life; a second batch only if it fills fast,
   and only after looking at how many gifts were used (below) (App Store offer codes or a launch-period unlock; check
   Apple's code limits). Cost: a few % of 1,000 × $4.99, small next to what we gain from the goodwill and the shares. Producers get the DAW pack, so they
   can show their Noodle ideas finished in their DAW.
4. **Easier invite reward (agreed 27 Nov), after the founding spots run out**, for a limited time: 1 friend who makes a song (instead of 3)
   earns Pro. Runs for one whole calendar month (agreed 27 Nov), then back to 3. Founders already own Pro, so an invite reward means
   nothing to them: instead **each founder gets 2 Pro gifts for friends (agreed 27 Nov)**, which keeps them inviting. Worst case 250 + 500 =
   750 free Pro. Gifted friends are standard users, not founders (agreed 27 Nov): they don't take one of the 250 spots and get no founder gifts
   (no chains), only what every user gets. The month for the invite deal is picked later, when the spots run out.
   Tracking (proposed events): founder spot claimed, gift sent, gift redeemed (with founder spot number, no personal data), so the
   dashboard shows spots left, gifts used and how many gifted friends make a song. Apple offer codes allow 1 million codes per app per
   quarter (all purchase types, non-consumables included); one-time codes expire after at most 6 months, so hand each out when it's earned.
5. **Remix chain:** "finish my hook": send an idea, a friend adds a part, it comes back. Song links mostly already do this; make it obvious.
6. **Web as the free trial.** No-install "try it" for Reddit, Product Hunt and press, which avoids the App Store step that puts people off.
7. **Android** through Google Play (wrapping the web app). Costs the $25 developer fee (**owner** to approve) and the 12-tester rule
   above. **After the iOS beta (agreed 27 Nov).**
8. **Send to computer** (owner idea, 27 Nov; Noodle DAW integration session): play Noodle's pads into a DAW by cable or Bluetooth, no
   export step. Prototype built 28 Nov, **free** (owner, 3 Dec). Plan and research: `noodle/DAW.md`. Marketing: a strong story for
   producers and press, best as a "big update" after launch. Closest paid rival on desktop: Vochlea Dubler 2 (about $99–249).

## Measurement (proposed): every step of the funnel visible
Already sent (`noodle/js/takes.js`, dashboard "Noodle Usage"): first open, takes, 2-part song, export, share link, sessions, Pro sheet /
try / buy / restore, day-1/7/30 returns. Missing pieces, in order:
1. **Where installs come from.** Every link we post carries an App Store Connect campaign link (`pt`/`ct`, free; installs and store
   page views by source in App Store Connect). One `ct` per channel: `reddit-<sub>`, `ph`, `press-<site>`, `tiktok`, `songlink`, `invite`.
2. **Web:** read `?src=` on first open and send it as the `first_open` label (no personal data).
3. **Listen pages and landing page:** count page views and taps on the install button, by source (takes service, no IP stored).
4. **Self-reported source:** the one-tap "How did you find Noodle?" answer as an event. iPhone attribution is incomplete; this fills the gaps.
5. **Funnel view on the dashboard:** store views → installs (from App Store Connect, entered by hand weekly) → first open → first take →
   first song → share → day-7 return → Pro, per week and per source.
Standing rule (owner, 27 Nov): analytics are built with every product change. Each new or changed feature gets its events (and
the dashboard and privacy files updated) in the same piece of work. Also in `CLAUDE.md`.
Privacy: each new event or page count needs the three privacy files updated (CLAUDE.md rule).

## Channels (free)
| Channel | Fit | Effort | Notes |
|---|---|---|---|
| Share loop (product) | both | build once | the main bet; see Product changes 1–2 |
| Faceless short video | teens | ~1 h/week owner | screen recordings of the app: an idea → a song, with a different way in each time (pads, drawing, beatbox, voice). Slideshow posts work for app accounts per 2026 guides (vendor-written, so weak evidence) |
| Reddit | producers | 30 min/week | from mid-Dec, new account. Follow each sub's rules: r/WeAreTheMusicMakers allows promotion only in its promo thread and bans AI posts. Try r/ipadmusic, r/makinghiphop, r/edmproduction feedback threads, r/SideProject, r/AppHookup for deals. Share useful posts much more often than promotional ones |
| iOS music forums | producers | low | Audiobus forum, KVR iOS forum |
| Press | producers | 1 evening | at launch, then with big updates |
| Product Hunt | tech fans | 1 evening | launches are up ~55% year on year (2,345 in Q2 2026), so it's crowded; worth one try with the web demo |
| App Store search + featuring | both | low | keywords, nomination, ratings |
| Creator seeding | teens | ~1 h/month | free Pro codes |

### Faceless video engine (no face, owner's voice optional)
- Formats: (a) "made this on my phone in 20 seconds" → the finished song (the share video); (b) the same idea made with three
  different ways in (pads, drawing, voice); (c) beatbox → drum kit; (d) "finish my hook" with viewers; (e) one idea in 3 genres;
  (f) a slideshow of short steps. Rotate the ways in so the account never reads as a humming app (`BRAND.md`).
- Claude makes: scripts, captions, hashtags, screen recordings of the web app (automated browser), a posting calendar. Owner: records the
  takes (or uses testers' shared songs, with permission), posts. Batch-record once a week.

## Weekly routine (~5 h)
- 1 h: record takes and batch 3 videos (Claude edits and writes captions).
- 1 h: Reddit and forum replies (useful answers first).
- 30 min: metrics review with Claude: funnel by source, pick the week's one experiment, log it below.
- The rest: product growth features (Claude builds; owner tests on TestFlight).

## Paid, later (needs the owner's approval)
- First test, only after free channels give a baseline: Apple Search Ads, ~$100 cap, one keyword group. Music's typical cost per
  install (US, 2025 data) is about $1.92–2.11 → roughly 50 installs. Its point is to measure what a paying install is worth, not to grow.
  Avoid late Nov–Dec (holiday prices are higher).
- Google Play developer fee $25 (if Android).

## Decisions log
- 27 Nov: share video first (yes); Founding 250 + 2 gifts each; 1-friend invite deal for one month after the founding spots; Android after
  the iOS beta; analytics with every change (standing rule); build order agreed (share video → growth tracking → Founding 250).
- 3 Dec: brand rules (`BRAND.md`): not a humming app; addresses tuttii.app/noodle and noodle.tuttii.app (`WEB.md`); Send to computer free.

## Ideas backlog
- A gallery of community songs on the website (works for search too).
- Producer-made starter packs or genre templates.
- Shared stems as a "made in Noodle, finished in my DAW" series on YouTube Shorts.
- School and music-teacher outreach (age rating 12+/13+; check before doing it).

## Results log
Date · what we tried · source tag · result · keep / drop.
- 27 Nov 2026 · plan written · – · – · –
- 3 Dec 2026 · tuttii.app/noodle live (Webflow) · – · – · –

## Sources (checked 27 Nov 2026)
- Apple offer codes: https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/create-offer-codes-for-in-app-purchases
- Windows BLE MIDI status: https://devblogs.microsoft.com/windows-music-dev/windows-midi-services-rollout-known-issues-and-workarounds
- Dubler 2 review: https://musictech.net/reviews/software-instruments/vochlea-dubler-2-review/
- StudioMux: https://apps.apple.com/us/app/studiomux/id966554837
- Google Play testing rule: https://support.google.com/googleplay/android-developer/answer/14151465
- Apple featuring nominations: https://developer.apple.com/app-store/getting-featured/
- Apple Ads cost by category: https://www.apptweak.com/en/aso-blog/apple-ads-benchmarks
- Product Hunt Q2 2026 report: https://www.producthunt.com/p/general/product-hunt-s-state-of-tech-discovery-q2-2026
- TikTok Share Kit (iOS): https://developers.tiktok.com/docs/en/share-kit-ios-quickstart-v2
- Faceless slideshow guides (vendor-written): https://stormy.ai/blog/tiktok-organic-strategy-viral-app-growth
- Referral benchmarks (vendor roundup, directional only): https://growsurf.com/statistics/mobile-app-referral-statistics/
- WATMM rules summary: https://dynamoi.com/learn/ai-music-distribution/reddit-communities-for-ai-music-creators
- Competitors: App Store listings for Nada, HumTrack, Hum2MIDI, ToneScribe Pro, AnySing, Humming Note, HumBeatz
