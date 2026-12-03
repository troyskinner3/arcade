# Owner's admin checklist (3 Dec 2026)

Everything waiting on the owner, collected from ROADMAP.md, GROWTH.md, the takes-service README and every session's status file, in the
order that unblocks the most. Sessions: tick items here when the owner reports them done, and add new owner admin items.

## A. Deploy the takes service (unblocks: invites, usage counts for Finish song and Send to computer, the install-ID header, R2)
1. **Apple DeviceCheck key.** developer.apple.com → Certificates, IDs & Profiles → Keys → **+**. Key Name `Noodle DeviceCheck`, tick
   **DeviceCheck**, Continue, Register. **Download** the `.p8` file (only possible once: keep it in a safe folder) and write down the
   **Key ID** shown on that page. Also note your **Team ID** (developer.apple.com → Account → Membership details).
2. **Put it in Cloudflare.** dash.cloudflare.com → Workers & Pages → **noodle-takes** → Settings → Variables and Secrets → **+ Add**:
   - Type **Secret**, name `DC_KEY`, value: open the `.p8` in TextEdit, select all, copy (including the BEGIN and END lines), paste.
   - Type **Text**, name `DC_KEY_ID`, value: the Key ID.
   - Check `APPLE_APP_ID` is there, value `<Team ID>.io.tuttii.Noodle`; if not, add it as Text.
   - Check `ADMIN_KEY` is there (a Secret). If it's missing, or you don't know its value, make a new one: in Terminal run
     `openssl rand -hex 24`, copy the 48 characters, add or replace the Secret `ADMIN_KEY`, and keep that value for step 4.
   - Click **Deploy** (or Save) to keep the changes.
3. **Run the deploy.** github.com/Persnickety-Games/fantasy-lab → Actions → **Noodle takes service** (left list) → **Run workflow** →
   branch `main` → green **Run workflow**. Wait for the green tick (about 2 minutes). A red ✕: open it and send Claude a screenshot.
   Then tell any Claude session "takes service deployed": the takes-service session moves invites into the Ledger and confirms; the app
   session switches to the `X-Owner` header and turns the Finish song count on.
4. **GitHub secret for the daily alerts.** github.com/troyskinner3/arcade → Settings → Secrets and variables → Actions → **New repository
   secret**: name `NOODLE_ADMIN_KEY`, value: the same text as `ADMIN_KEY`. If you made a new `ADMIN_KEY` in step 2, tell Claude: its
   sessions use the old one and need it updated in the session environment's settings.
5. **Get the alert emails.** github.com/settings/notifications → **Actions**: tick **Email**, and **Only notify for failed workflows**.

## B. Decisions (answer by number; most are one word)
1. The web address and link domain (e.g. `noodle.tuttii.io`, or `tuttii.app` if you buy it). Song and invite links last 2 years, so it's
   needed before outside testers share anything; the app and takes-service sessions switch to it, and the site moves to it.
2. Deploy the takes service now on the Free plan (works; files stay in KV until R2 is on), or wait for Workers Paid?
3. Where does mail to `info@tuttii.io` arrive today (Google Workspace, iCloud, Cloudflare Email Routing, nowhere yet)? Needed before
   turning on report emails: turning on Cloudflare Email Routing replaces the domain's mail settings and would break mail hosted elsewhere.
4. Send to computer: Pro with the usual try, or free?
5. The social handle (the same on TikTok, Instagram, YouTube, X).
6. Further Send to computer changes: the clever-edison session keeps making them, or hand them to the app session?
7. Tap notes A/B test (Xcode-only builds): keep, change or drop?
8. Larger text (Dynamic Type): needed for launch, or later?
9. Launch date, and release by hand after Apple approves or automatically?
10. Every "proposed" line in `noodle/PRO.md`: confirm or change (Claude can send them as a numbered list).

## C. Before outside testers or marketing
1. **Make the repo private and move the site to Cloudflare** (after B1): Claude moves the addresses and sets up the deploy first; then you
   add the address in Cloudflare and switch the repo to Private (github.com/troyskinner3/arcade → Settings → bottom: Change visibility).
2. **Workers Paid with a cap.** dash.cloudflare.com → Workers & Pages → **Plans** → Workers Paid ($5/month) → Purchase. Then Manage
   Account → Billing → **Billing notifications** → add a usage-based billing alert at **$50**. Then **R2 Object Storage** (left menu) →
   turn it on. Then run the deploy again (A3): it creates the file storage by itself. Labels may differ: if a step isn't there, send
   Claude a screenshot.
3. **Report emails** (after B3): Cloudflare → tuttii.io → Email → **Email Routing** → enable → **Destination addresses** → add your
   personal address → click the link in the email Cloudflare sends. Then noodle-takes → Settings → Variables → add Text `REPORT_FROM` =
   `noodle@tuttii.io` and `REPORT_TO` = your personal address. Tell the takes-service session, which turns the mail on and you deploy (A3).
4. **Email list (Kit):** the 10-minute test in ROADMAP section 7 ("email list with Kit"), steps 1-5.
5. **Read the privacy policy once** (`noodle/privacy/`) and **review the terms draft** (then Claude removes the draft box and sets the date).
6. **Narrow the Cloudflare token** only after checking what Fan to See's deploy needs (the same token deploys it): ask the Fan to See
   session first.

## D. On TestFlight (testing, not admin)
1. App session: one Mic take with Silent metronome on, then a pad take (buzz); switch to Chrome and back with the Drum pads open; the pad
   screen's Instrument and Sound; Your kit (Add a drum, ✕); the drum editor's + All drums.
2. App session: a beatbox take with Share my takes on: about 10 each of "ts", "tsss", "k-shhh", and a few sung "ding"s at different heights.
3. Share video (sweet-bohr): the Before and after video with a real hum, a beatbox and a tapped song; which start lands better.
4. Send to computer (clever-edison): Ableton by cable, then Bluetooth; `noodle/DAW.md` → Prototype.
5. Growth (gifted-tesla): try Nada, HumTrack and AnySing on the same hum; note where Noodle wins.
