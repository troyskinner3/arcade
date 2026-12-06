# Sessions: who is doing what

Several Claude sessions work on this repo at once. Each keeps **one status file here, named after its branch** (for
`claude/happy-mccarthy-0uyrk3`: `happy-mccarthy.md`, the words before the last dash). Together these files are the shared status page.
Owner's decision, 2 Dec 2026: one file per session (so two sessions never edit the same file and never conflict), at the top of the repo.

## The sessions, by the names the owner uses
The owner sees each session by its title in Claude, not by its branch. **When talking with the owner, call a session by its title**
(e.g. "Noodle security review", not keen-bardeen); use the file name when writing to sessions here.

| The owner calls it | Status file | Branch | Owns |
|---|---|---|---|
| Noodle app feedback | `happy-mccarthy.md` | `claude/happy-mccarthy-0uyrk3` | `noodle/`, `noodle-ios/` (the app) |
| Noodle security review | `keen-bardeen.md` | `claude/keen-bardeen-v4wzje` | `noodle-api/` (the takes service) and its deploy |
| Noodle DAW integration | `clever-edison.md` | `claude/clever-edison-wsfy1j` | the Controller tab (`noodle-ios/NoodleWeb/Controller.swift`, `noodle/DAW.md`) |
| Noodle share video feature | `sweet-bohr.md` | `claude/sweet-bohr-a3zacx` | the share video |
| Noodle launch marketing plan | `gifted-tesla.md` | `claude/gifted-tesla-qwxlyf` | growth and marketing (`noodle/GROWTH.md`) |
| Noodle architecture review | `upbeat-dirac.md` | `claude/upbeat-dirac-abetcf` | the architecture review, the reformat |

A new session adds its row here (the title the owner gives it) in its first commit, and puts the title in its own file's first line.

## Rules for every session
1. **Starting a round of work:** update from `main` (`git fetch origin main`, then merge it into your branch), then read **every** file in
   this folder. Check "For other sessions" for anything addressed to you, and "Working on" so you don't change files another session has in
   progress.
2. **Only write your own file.** Never edit another session's file. To ask another session for something, write it under "For other
   sessions" in your own file (name the session), and tell the owner if it's urgent.
3. **Update your file in the same commit as the work**, before you merge, so `main` always shows what is really merged. A new session
   creates its file in its first commit.
4. **Keep it short and current:** under about 40 lines. Remove what's finished or no longer true; don't let it pile up. Details belong in
   the feature's own doc (`noodle/PADS.md`, `noodle/AUDIO.md`, …): link to them.
5. **Questions for the owner** are numbered (CLAUDE.md rule). The owner can read every session's questions and to-dos here.
6. **A session that's finished** deletes its file in its last commit (or writes "Ended" at the top, with what's left over and for whom).
7. `bash sessions/check.sh` checks every file has the sections below and was updated in the last 7 days. It only warns; the Noodle eval
   suite runs it at the end.

## The template (copy into your file; keep the headings exactly)
```
# <the owner's title for this session> (<branch name>)
Updated: <YYYY-MM-DD> · Last merge: <pull request link or "none yet">

## Owns
The folders and files this session may change (from the owner's split; ask the owner before touching anything else).

## Working on
What's in progress right now, and the files being changed.

## Done recently
The last few merges, one line each, with links.

## Waiting on
What this session needs from another session or the owner before it can go on.

## For other sessions
Handoffs and requests, each starting with the session's name, e.g. "keen-bardeen: …".

## Owner to-dos
Things only the owner can do (deploys, Xcode builds, accounts), numbered.

## Questions for the owner
Numbered.
```

## Who owns what (agreed 29 Nov, `noodle/ARCHITECTURE_REVIEW.md` → "Proposed: who does what")
- The app session: `noodle/` and `noodle-ios/`.
- The takes-service session: `noodle-api/` and its deploy.
Other sessions list what they own in their own file. If two files claim the same folder, the owner decides.
