# arcade (Noodle and small games)

## Noodle (`noodle/`, iPhone shell `noodle-ios/`)
- **Document everything in the repo** (owner's standing rule, 28 Nov): every finding, piece of research (with sources and dates), decision,
  owner's answer, agreed action item, open question and round of work is written into the repo in the same piece of work, never only in
  chat, so the owner and every Claude session can pick it up. A feature's plan, decisions (agreed / proposed), action items (owner's marked
  **Owner**) and open questions live in its own doc (e.g. `noodle/SHARE_VIDEO.md`, `noodle/DAW.md`); a new topic gets a new doc. Also update
  PRO.md, ROADMAP.md, GROWTH.md and the eval log (`noodle/eval/README.md`, every round of code changes) where they apply.
- **Terminal steps for the owner are exact copy-paste snippets in the chat** (owner's rule, 28 Nov: not familiar with the terminal).
  Whenever the owner has to run something: every command in its own code block, ready to paste, in the order to run them, starting with
  the folder (`cd ~/arcade`); say in plain words what each does and what to do if it shows an error. Never "run the usual steps": write
  them out each time. The standard build steps are in `noodle-ios/BUILD.md`.
- **Xcode and every other step the owner takes: full click-by-click instructions** (owner's rule, 6 Dec: first project in Xcode). Say
  which menu or button, where it is on screen, what each dialog asks and which button to press, what success looks like, and what to do
  if it fails. Never shorthand like "Clean, then Archive".
- **Never point the owner back to an earlier message** (owner's rule, 4 Dec): whenever steps, a to-do list or anything the owner needs
  to act on come up again, write them out in full in the new message ("same as before" or "see my earlier message" is not enough).
- **Session status files** (owner's rule, 2 Dec): several sessions work here at once. Each keeps one status file in `sessions/`, named after
  its branch, and follows `sessions/README.md`: update from `main` and read every session's file before starting a round; write only your
  own file; update it in the same commit as the work, before merging; keep it short (owns, working on, done, waiting on, for other sessions,
  owner to-dos, numbered questions). With the owner, call each session by its title in Claude ("Noodle security review" etc.: the
  table in `sessions/README.md`), not by its branch name.
- **Questions to the owner go in a numbered list** (owner's rule, 28 Nov), one question per number, so the owner can answer by number.
- **UI, UX and copy:** follow `noodle/STYLE.md` (the owner's rules: name things plainly with ⓘ for explanations, buttons look like
  buttons, outlined dropdowns, progressive disclosure, no AI-sounding copy or look). Add new rules from reviews there.
- **Free vs Pro:** `noodle/PRO.md` is the list of what is free and what Noodle Pro unlocks. Every time a feature is added or changed, add it
  there and suggest to the owner whether it should be free or Pro (ask when unsure); mark it "proposed" until the owner confirms.
  The code that enforces it (`PRO_SOUNDS`, `MFX[...].free`, `isPro()` checks) must match the list.
- **Launch roadmap:** `noodle/ROADMAP.md` is the running pre-launch list. Tick items off and add new ones as work lands.
- **Growth and marketing:** `noodle/GROWTH.md` is the launch and growth plan (phases, channels, funnel tracking, results log). Read it
  before any marketing, launch or growth work; log results there.
- **Analytics with every change** (owner's standing rule): each new or changed Noodle feature gets its usage events in the same
  piece of work (`track()` in `noodle/js/takes.js`, `EVENTS` in `noodle-api/src/index.js`, the dashboard, and the three privacy files).
- Before committing Noodle changes, run `noodle-ios/sync-web.sh` so the iPhone app's bundled copy (`noodle-ios/NoodleWeb/web`) matches.
- Pushing `main` deploys the website (GitHub Pages). The takes service (`noodle-api/`) deploys by hand only: see its README.
- **Merge to `main` after every round of updates** (owner's standing instruction): once `bash noodle/eval/run.sh` ends ALL PASS, commit,
  push the working branch, open a pull request and merge it, so the next TestFlight build has the changes. No need to ask each time.
- Privacy: `noodle-ios/NoodleWeb/PrivacyInfo.xcprivacy`, `noodle/privacy/` and `noodle-ios/APP_STORE_PRIVACY.md` must match whatever Noodle sends.
- **Code layout** (owner agreed, 29 Nov): `noodle/js/`, `noodle/app.css`, `noodle/sw.js` and `noodle-api/src/` are formatted with Prettier
  (`.prettierrc.json`: 140 columns, single quotes, key quotes kept). Write new code in that layout; never pack code back into long lines.
  To reformat a file you changed: `npx prettier@3.3.3 --write <file>` (no dependency in the repo). `noodle/index.html` is left as it is:
  the app reads some elements' children by position (`lastChild`), so reformatting its HTML could change behaviour.
- Tests: `bash noodle/eval/run.sh` must end ALL PASS before committing Noodle changes. The evaluation log is `noodle/eval/README.md` (every round).
