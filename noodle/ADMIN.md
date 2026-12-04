# Owner's admin checklist (3 Dec 2026)

Everything waiting on the owner, collected from ROADMAP.md, GROWTH.md, the takes-service README and every session's status file, in the
order that unblocks the most. Sessions: tick items here when the owner reports them done, and add new owner admin items.

## A. Deploy the takes service (unblocks: invites, usage counts for Finish song and Send to computer, the install-ID header, R2)
1. **Apple DeviceCheck key.** ✅ Done 3 Dec. developer.apple.com → Certificates, IDs & Profiles → Keys → **+**. Key Name `Noodle DeviceCheck`, tick
   **DeviceCheck**, Continue, Register. **Download** the `.p8` file (only possible once: keep it in a safe folder) and write down the
   **Key ID** shown on that page. Also note your **Team ID** (developer.apple.com → Account → Membership details).
2. **Put it in Cloudflare.** ✅ Done 3 Dec (`DC_KEY`, `DC_KEY_ID`, `APPLE_APP_ID` = `8MJRA77TV3.io.tuttii.Noodle`). dash.cloudflare.com → Workers & Pages → **noodle-takes** → Settings → Variables and Secrets → **+ Add**:
   - Type **Secret**, name `DC_KEY`, value: open the `.p8` in TextEdit, select all, copy (including the BEGIN and END lines), paste.
   - Type **Text**, name `DC_KEY_ID`, value: the Key ID.
   - Check `APPLE_APP_ID` is there, value `<Team ID>.io.tuttii.Noodle`; if not, add it as Text.
   - `ADMIN_KEY` (Secret) is there and correct: leave it (3 Dec: Claude's sessions and the GitHub alerts both use it successfully).
   - Click **Deploy** (or Save) to keep the changes.
3. **Run the deploy.** ✅ Done 3 Dec (the Ledger, rate limits and new admin routes answer; Claude ran the Ledger import: 2 records). github.com/Persnickety-Games/fantasy-lab → Actions → **Noodle takes service** (left list) → **Run workflow** →
   branch `main` → green **Run workflow**. Wait for the green tick (about 2 minutes). A red ✕: open it and send Claude a screenshot.
   Then tell any Claude session "takes service deployed": the takes-service session moves invites into the Ledger and confirms; the app
   session switches to the `X-Owner` header and turns the Finish song count on.
4. **GitHub secret for the daily alerts.** ✅ Already set (`NOODLE_ADMIN_KEY`; the daily check reads crash reports with it). Don't change it.
5. **Get the alert emails.** ✅ Done 3 Dec (Email, failed workflows only). github.com/settings/notifications → **Actions**: tick **Email**, and **Only notify for failed workflows**.

## B. Decisions (answer by number; most are one word)
Owner's answers, 3 Dec: 1 → Claude's proposal in `noodle/WEB.md` (waiting on the owner's OK); 2 → Google Workspace (live Gmail), so no
Cloudflare Email Routing (`WEB.md` point 4); 3 → wants to discuss Send to computer with Noodle DAW integration (MIDI controller free,
maybe Pro instrument plugins made from Noodle's sounds); 4 → no handle yet; 5 → keep it with Noodle DAW integration; 6 → asked what it
is; 7 → later; 8 → no date: the owner decides when, Claude does as much of the publishing as it can; 9 → asked what it is.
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
2. **Workers Paid with a cap.** dash.cloudflare.com → **Manage Account** → **Billing** → **Subscriptions** → add **Workers Paid** ($5/month) (there's no "Plans" page; Noodle security review, 3 Dec). Then Manage
   Account → Billing → **Billing notifications** → add a usage-based billing alert at **$50**. Then **R2 Object Storage** (left menu) →
   turn it on. Then run the deploy again (A3): it creates the file storage by itself. Labels may differ: if a step isn't there, send
   Claude a screenshot.
3. **Report emails:** not with Cloudflare Email Routing (tuttii.io's mail is Gmail; `WEB.md` point 4). Was: Cloudflare → tuttii.io → Email → **Email Routing** → enable → **Destination addresses** → add your
   personal address → click the link in the email Cloudflare sends. Then noodle-takes → Settings → Variables → add Text `REPORT_FROM` =
   `noodle@tuttii.io` and `REPORT_TO` = your personal address. Tell the takes-service session, which turns the mail on and you deploy (A3).
4. **Email list (Kit):** the 10-minute test in ROADMAP section 7 ("email list with Kit"), steps 1-5.
5. **Read the privacy policy once** (`noodle/privacy/`) and **review the terms draft** (then Claude removes the draft box and sets the date).
6. **Narrow the Cloudflare token** only after checking what Fan to See's deploy needs (the same token deploys it): ask the Fan to See
   session first.

## C1a. GitHub Pages: publish only the games and Noodle's pages (3 Dec) ✅ Done 3 Dec (checked: app code and notes gone, pages and games up)
github.com/troyskinner3/arcade → **Settings** → **Pages** → **Build and deployment** → **Source** → **GitHub Actions**. That's all:
the `Pages` workflow then publishes the games and Noodle's privacy, terms and support pages only (no app, no notes).

## C1b. Cloudflare key for noodle-web's deploy (3 Dec; may not be needed: Noodle security review may deploy it with the existing key)
1. dash.cloudflare.com → your profile icon (top right) → **My Profile** → **API Tokens** → **Create Token** → **Edit Cloudflare Workers**
   → **Use template**.
2. **Account Resources:** Include → your account. **Zone Resources:** Include → Specific zone → **tuttii.app**.
3. **Continue to summary** → **Create Token** → copy it (shown once). Don't paste it in chat.
4. github.com/troyskinner3/arcade → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**: name
   `CLOUDFLARE_API_TOKEN`, value: the token → **Add secret**. Then tell Claude, which runs the first deploy and checks it.

## C2. Before launch: forward Noodle support mail to your personal email (owner, 3 Dec: "add to my to-do list")
Noodle's contact links send to `info+noodle@tuttii.io` (subject "Noodle support"); Gmail delivers it to info@tuttii.io. Sign in to Gmail
as **info@tuttii.io**:
1. **Add your personal address as a forwarding address:** gear icon (top right) → **See all settings** → **Forwarding and POP/IMAP** tab
   → **Add a forwarding address** → your personal email → **Next** → **Proceed**. Open your personal inbox and click Gmail's
   confirmation link. Back in info@tuttii.io's settings, leave **Forward a copy of incoming mail** off (that would forward everything).
2. **Create the filter:** in the Gmail search bar, click the sliders icon (search options) → **To**: `info+noodle@tuttii.io` →
   **Create filter** → tick **Forward it to:** → choose your personal address → **Create filter**.
3. **Test:** from your personal email, send a message to `info+noodle@tuttii.io`; it should arrive at info@tuttii.io and come back to you.
If **Add a forwarding address** is greyed out: admin.google.com → **Apps** → **Google Workspace** → **Gmail** → **End User Access** →
**Automatic forwarding** → allow, then repeat step 1.

## C3. After the next TestFlight build works: make the arcade repo private (owner, 4 Dec: "add to my to-do list")
Wait until the new TestFlight build (with the noodle.tuttii.app changes, #76-#78) is installed and Noodle opens and plays normally,
including the Privacy and Terms links. Then, on github.com:
1. Open **troyskinner3/arcade** → **Settings** (tab at the top right of the repo).
2. Scroll to the bottom, to **Danger Zone** → **Change visibility** → **Change to private** → confirm (GitHub asks you to type the repo
   name).
What stops: the GitHub copy of the games (`troyskinner3.github.io/arcade/`), including Two Thumbs Up Classic (owner, 4 Dec: fine).
Not affected: noodle.tuttii.app (privacy, terms, support, song links), tuttii.app/noodle, crackit.win, climbguy.xyz, fantosee.win,
caboosegame.win, itspersnickety.dev. Details: `WEB.md`, last section.

## D. On TestFlight (testing, not admin)
1. App session: one Mic take with Silent metronome on, then a pad take (buzz); switch to Chrome and back with the Drum pads open; the pad
   screen's Instrument and Sound; Your kit (Add a drum, ✕); the drum editor's + All drums.
2. App session: a beatbox take with Share my takes on: about 10 each of "ts", "tsss", "k-shhh", and a few sung "ding"s at different heights.
3. Share video (sweet-bohr): the Before and after video with a real hum, a beatbox and a tapped song; which start lands better.
4. Send to computer (clever-edison): Ableton by cable, then Bluetooth; `noodle/DAW.md` → Prototype.
5. Growth (gifted-tesla): try Nada, HumTrack and AnySing on the same hum; note where Noodle wins.
