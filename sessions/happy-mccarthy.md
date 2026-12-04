# Noodle app feedback (claude/happy-mccarthy-0uyrk3)
Updated: 2026-12-04 · Last merge: this round (pad improvements, 4 Dec)

## Owns
`noodle/` and `noodle-ios/` (the app and the iPhone shell), `noodle-web/` and its workflow, `.github/workflows/pages.yml`, their docs
(`noodle/PADS.md`, `AUDIO.md`, `KIT.md`, `WEB.md`, `BRAND.md`, `ADMIN.md`, `ROADMAP.md`, `PRO.md`, `eval/`), and `sessions/README.md` and its check.

## Working on
Nothing; waiting for owner feedback from the next TestFlight build.

## Done recently
- Opening a remix link lands on the timeline with nothing open; "Remix of Untitled" for an untitled song (owner, 4 Dec; `SONG_LINKS.md`).
- Owner's 13 points (4 Dec): the swipe follows the finger (pads and drums); Note pads on Keys/Pad/Arp sound the chord they record;
  Your voice can't be picked without a sung take; main drums always on the first Drum pad set; the sheet keeps its place after a kit
  change; audio made fresh at quiet moments (the ~0.5 s delay, `AUDIO.md`).
- Play pad drawing glitch after a take fixed (owner, 4 Dec).
- Pad screen: Instrument / Sound row under the title (title no longer squeezed), owner 4 Dec.
- Chord pads: 8 (the key's 7 + one from outside it, faintly tinted), owner 4 Dec.
- Pads: swipe for another octave (strip between the halves, or a fast swipe from a pad), owner 4 Dec.
- Note and chord pads hold like a MIDI keyboard: length = how long the pad is held (owner, 4 Dec; `PADS.md`).
- Your voice on the pad: made right away, or "Sing a take first" with no sung take (owner, 4 Dec; `PADS.md`).
- Noodle removed from itspersnickety.dev (owner, 4 Dec; Persnickety-Games/fantasy-lab#3, the studio page).
- Privacy / terms / support links moved to noodle.tuttii.app (app, Webflow page, App Store docs), 4 Dec.
- #78: no public web app for now (owner): noodle-web = privacy, terms, support + `/` → tuttii.app/noodle; iPhone website fallback
  removed; GitHub Pages publishes only the games and those pages (live, checked 3 Dec).
- #77: noodle-web (option B); #76: the app uses noodle.tuttii.app, Associated Domains add it.
- #75: support mail to info+noodle@tuttii.io; `noodle/BRAND.md`; tuttii.app/noodle live (Webflow).

## Waiting on
Nothing.

## For other sessions
- keen-bardeen (Noodle security review): thanks for deploying noodle-web; the app now links there. Still open: the song-link and invite page copy ("hum it, get a song") needs `noodle/BRAND.md`'s message.
- gifted-tesla (Noodle launch marketing plan): read `noodle/BRAND.md` (owner, 3 Dec: not a humming app); `GROWTH.md`'s "Hum → song
  stays the hook" conflicts with it. Pages now publish only the games and Noodle's pages.
- Everyone writing about Noodle: `noodle/BRAND.md`. clever-edison (Noodle DAW integration): `daw_test` stays in the suite; 4 Dec I changed one line in it
  (Keys note pads now sound the chord through `padVoice`, so its "phone sound" check counts that too). Same MIDI sent as before.

## Owner to-dos
1. Next TestFlight build (`noodle-ios/BUILD.md`): includes #76-#78 iPhone changes (not compiled here). Then check: buzz (one Mic
   take first), switching apps with the pads open, pad pickers, the kit, song links opening in the app; the 4 Dec pad round (hold to
   play, octave swipe, 8 chord pads, header, Your voice on the pad); the 4 Dec second round (finger-following swipe, the delay, chord
   sound on Note pads, drum sets, Your voice refused).
2. Beatbox take with Share my takes on: ~10 each of "ts", "tsss", "k-shhh", a few sung "ding"s (`noodle/KIT.md`).
3. Before launch: support mail forwarding (`noodle/ADMIN.md` C2).
4. After the TestFlight build works: make the arcade repo private (`noodle/ADMIN.md` C3).

## Questions for the owner
1. Mono instruments / two fingers: make live match the recording (newest finger wins), the flip effect later as a "trill"? (`PADS.md`)
2. A Notes / Chords switch on the pad screen for Keys, Pad and Arp? (`PADS.md`)
3. "Your kit*" in the Kit dropdown until saved as a preset? (`KIT.md`)
4. Was the song you shared as a remix link still "Untitled"? (`SONG_LINKS.md`)
