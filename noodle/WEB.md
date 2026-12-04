# Noodle on the web: address, pages and links

## What exists (checked 3 Dec 2026)
- **tuttii.app**: the public Tuttii site, built in Webflow (site "Tuttii", also tuttiiapp.com). DNS at GoDaddy (`domaincontrol.com`),
  no email. Claude can build and publish pages there (Webflow connection).
- **tuttii.io**: email only (Google Workspace; `info@tuttii.io` is a live Gmail account). DNS at GoDaddy. Must not be moved or changed:
  Cloudflare Email Routing would replace its mail records and break Gmail.
- Noodle today: the web app and its pages on `troyskinner3.github.io/arcade/noodle/` (public repo), song and invite links on
  `noodle-takes.cracked.workers.dev`.

## Proposed (Claude, 3 Dec; owner to confirm)
1. **Noodle's public pages on Webflow** at `tuttii.app/noodle` (landing page, privacy policy, terms, support), built by Claude in the
   Tuttii site, published with the owner's OK. They match Tuttii's look and are easy for the owner to edit.
2. **The web app and every song and invite link on `noodle.tuttii.app`**, served by Cloudflare (the app's files and the takes service).
   Webflow can't run these (they're the app's own code and the takes service). A subdomain of tuttii.app keeps one brand.
   - Needs tuttii.app's DNS moved from GoDaddy to Cloudflare (free plan). Cloudflare copies the existing records, Webflow keeps working
     (its records stay as they are, "DNS only"), and tuttii.app has no email to break. tuttii.io stays at GoDaddy, untouched.
   - Links last 2 years, so this is settled before outside testers share anything; the old `workers.dev` links keep working.
3. Then the repo goes private (`GROWTH.md` top item): the app deploys to Cloudflare instead of GitHub Pages.
4. **Report emails without Email Routing:** the daily GitHub check already emails the owner when reported songs are waiting (a failed
   run); Noodle security review could make that check hourly. Sending mail from the takes service (e.g. through an email service)
   can come later if needed.

## Owner's answers (3 Dec)
- Domain: asked for Claude's suggestion (above) and whether Webflow works for it: yes for the pages, not for the app and links.
- `info@tuttii.io`: Google Workspace, live Gmail.
- 3 Dec (second round): **agreed** (Webflow pages at tuttii.app/noodle; app and links at noodle.tuttii.app). **Owner:** move tuttii.app's
  DNS from GoDaddy to Cloudflare (steps sent in chat 3 Dec; records to keep: A `@` 198.202.211.1 and CNAME `www` cdn.webflow.com, both
  DNS only; TXT google-site-verification and `_webflow`). No DNSSEC on tuttii.app. Then Noodle security review adds `noodle.tuttii.app`
  as the takes service's custom domain, and the app session moves the app and links there.
- Support mail: Noodle's contact links all go to `info+noodle@tuttii.io` (subject `Noodle support`), delivered to info@tuttii.io; the
  owner's Gmail filter forwards mail to that address (3 Dec).
- 3 Dec: **tuttii.app/noodle is live** (Webflow page "Noodle", made from the contact page's layout: site nav and footer, the site's
  th- classes plus `noodle-steps`, `noodle-links`, `noodle-soon`). Copy follows `BRAND.md`: "Make the song in your head.", three steps
  (Get it out, Shape it, Share it), "Coming soon to iPhone", Contact (info+noodle@tuttii.io), links to Noodle's support, privacy and
  terms (on noodle.tuttii.app since 4 Dec). Search and sharing description: the owner's standard line.
- Privacy policy, terms and support stay in the repo (`noodle/privacy/`, `terms/`, `support/`), served with the app, not copied into
  Webflow: one copy that always matches what the app sends (the privacy rule).
- 3 Dec: **noodle.tuttii.app live** (Noodle security review): the takes service, song and invite links, apple-app-site-association.
  The app now calls it (`NOODLE_API`), the iPhone app's Associated Domains include `applinks:noodle.tuttii.app` (and still the
  workers.dev one for older links), and the bridge treats noodle.tuttii.app as Noodle's own (`isNoodleURL`).

## The web app's hosting (agreed with Noodle security review, 3 Dec: option B)
A small front Worker, **`noodle-web`**, owns `noodle.tuttii.app`: it serves the app's files (Workers static assets, free) and passes
`/v1/*`, `/s/*`, `/i/*` and `/.well-known/*` to the takes Worker through a service binding. The app deploys on every push to `main`; the
takes service still deploys only by hand. Owners: Noodle app feedback builds `noodle-web` and its deploy; Noodle security review adds
the pass-through on its side and moves the custom domain (a few seconds' gap, once). Option A (the takes Worker serving the files too)
was turned down because every app release would redeploy the takes service.
Plan, in order:
1. App session: `noodle-web/` (Worker + `wrangler.toml`, static assets from a build folder made by a script that copies only the app's
   files: `index.html`, `app.css`, `sw.js`, `js/`, the JSON files, `samples/`, `vendor/`, `privacy/`, `terms/`, `support/`; never the
   notes, tests or `.md` files), and `.github/workflows/noodle-web.yml` (deploy on push to `main` when those files change).
   **Owner:** a Cloudflare API token secret in this repo for it (exact steps when ready).
   Built 3 Dec: `noodle-web/` (README there) and `.github/workflows/noodle-web.yml`; the dry run passes (bindings `TAKES` →
   noodle-takes, `ASSETS`; 648 files, 54 MB). Not deployed until the owner adds `CLOUDFLARE_API_TOKEN`.
2. Security review: service binding and domain move; check links, the API and the association file still answer.
3. App session: `liveURL` in `NoodleWebApp.swift`, the privacy / terms / support links (app, Webflow page, App Store docs) and `og:url`
   move from github.io to `noodle.tuttii.app`, in a TestFlight build. Done 4 Dec (`liveURL` removed instead, #78; links in
   `core.js`, `index.html`, the Webflow page (published, checked live) and the App Store docs).
4. Then the repo can go private (GitHub Pages stops).

## Owner's decision, 3 Dec (later the same day): no public web app for now
The owner wants to think about a web version before making one public (maybe a small interactive marketing demo instead of the full
app). Agreed:
1. `noodle.tuttii.app` publishes only Noodle's privacy policy, terms and support pages (`noodle-web/build.sh`); the bare address
   redirects to tuttii.app/noodle. Song and invite links and the API pass through to the takes service as before.
2. The iPhone app no longer falls back to a website copy (`liveURL` removed from `NoodleWebApp.swift`; the microphone is granted only to
   the bundled app). Needs a TestFlight build.
3. GitHub Pages publishes only the arcade games and those three pages (`.github/workflows/pages.yml`; `/noodle/` redirects to
   tuttii.app/noodle). **Owner:** Settings → Pages → Build and deployment → Source: **GitHub Actions** (until then the whole branch,
   the app and the notes included, is still published).
- Seen by the owner before this: `noodle.tuttii.app/` showed `{"error":"not found"}` and offered a download (only the takes service
  answers there, with JSON, until noodle-web is deployed with its redirect).
- Deploying noodle-web: the only Cloudflare key is in the Fan to See repo (the takes service's deploy). Asked Noodle security review
  whether its deploy can also deploy noodle-web with that key (the pages rarely change), so the owner needn't make a new one.
- 3 Dec: the owner switched the Pages source; the Pages workflow's first run failed in GitHub's deploy step (artifact not found, a
  GitHub hiccup); re-run succeeded. Checked: `/arcade/noodle/` redirects, privacy / terms / support and the games load, app code and
  notes are 404.

## Making the arcade repo private (4 Dec)
- The owner does it (Settings → General → Danger Zone → Change visibility → Private), **after** the next TestFlight build is installed
  and working (#76-#78 iPhone changes). On the free GitHub plan this turns off GitHub Pages (`troyskinner3.github.io/arcade/`).
- What that site still holds: redirects (`climber`, `mouth-machine`, `/noodle/`), Two Thumbs Up (now Climb Guy at climbguy.xyz, its own
  repo `Persnickety-Games/climb-guy`) and Two Thumbs Up Classic (not hosted anywhere else; 404 at climbguy.xyz/classic/).
- The owner's other sites, checked up 4 Dec and not served from this repo: crackit.win, climbguy.xyz, fantosee.win, caboosegame.win,
  itspersnickety.dev (Persnickety Studios page, `studio/` in `Persnickety-Games/fantasy-lab`).
- 4 Dec, owner: **remove Noodle from itspersnickety.dev.** Done (Persnickety-Games/fantasy-lab#3): the Early access card, footer link,
  structured data, llms.txt and its icon. Noodle can go back on once it launches, linking to tuttii.app/noodle.
- 4 Dec, owner: Two Thumbs Up Classic can go away with the GitHub site (no move needed).
