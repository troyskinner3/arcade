# The drum kit and beatboxing

Your kit (`S.kit.slots`, `defaultKit` in `js/core.js`): the drums a song uses, played by the Drum pads, the drum editor and the beatbox
reader (`js/reader.js`: taught examples per drum, else rules; `crashRule` for the crash). Drum sounds: `SOUNDS` in `js/core.js`, made in
`drumHit` (`js/instruments.js`), the Rock and Brushes kits from recordings (`samples/rockkit`, `samples/brushkit`).

## Open hat (owner, 28-29 Nov; batch, not built yet)
Owner: add an open hi-hat to the kit; try to tell it from the crash when beatboxing, and at least have it on the Drum pads and in the
drum editor.
- Already there: the Open hi-hat sound (synth, and recorded in the Rock and Brushes kits), the closed hat cutting it off, MIDI note 46,
  some built-in beats use it. Missing: a slot in the default kit; the beatbox reader.
- Plan (proposed): add it to every kit after the closed hat (as the crash was, `kitMigrate`); beatbox rule: a held bright "tsss" (no hard
  start, very bright) = open hat, "k" then a darker "shhh" = crash ("sh" sits well below "s"); taught examples win over the rule.

### Owner's answers (29 Nov): yes to all
Open hat in every kit after the closed hat; beatboxed "tsss"; when unsure between open hat and crash, open hat; free. **Owner:** record
one beatbox take with Share my takes on, about 10 each of closed hat, open hat and crash, to tune and test the reader.

## More percussion (owner, 29 Nov; batch, not built yet)
Owner: more percussion for the pads, the drum editor and beatboxing, with noises to match (e.g. a high "ding" for a bell-like sound).
- Already there: Rimshot, Finger snap, three toms, Conga, Woodblock, Cowbell, Shaker, Tambourine, Ride, 808 boom, Laser zap, My own
  noise; beatboxed only once taught (Your kit → Teach). Kit: up to 12 drums (`MAX_SLOTS`).
- Proposed (Claude): Triangle / bell ("ding", sung high: pitched and ringing), Agogo ("dong", lower), Claves ("tok", tongue click),
  Bongo ("pop", lip pop), Shaker found by rule ("chk-chk"), Chimes ("ting-a-ling"). A sung "ding" could keep its pitch (tuned percussion).

### Questions sent to the owner (29 Nov)
1. Which: triangle/bell "ding", agogo "dong", claves "tok", bongo "pop", shaker "chk", chimes "ting-a-ling"? Others?
2. A sung "ding" keeps its pitch (higher = higher bell), or always one bell?
3. In every kit by default, or added from a list in Your kit? (Claude: from a list; the default kit stays at the six main drums)
4. Free or Pro? (Claude: main kit free, extra percussion Pro, like extra instrument sounds)
5. The reader listens for them only once they're in your kit (Claude), or always?

### Owner's answers (29 Nov)
1. All of them in the drum editor and beatboxing; worried about crowded pads. (The Drum pads already show at most 8: the kit's first 8.)
2. A "ding" plays the song's key's root note; the octave sung picks which sound.
3. The pads and the editor can differ; maybe 8 pads at most.
4. Some percussion Pro; Claude to suggest.
5. The reader listens only for drums in the kit, but the kit should hold many drums.

### Proposal and follow-up questions (29 Nov)
- Pads: two sets of 8 (Drums: the main kit; Percussion: the next 8), an outlined switch at the top, locked during a take; layer both
  with Add more. The editor and reader use the whole kit.
- Kit up to 24 drums (`MAX_SLOTS` 12 now).
- Ding: the song's root note; the octave sung picks triangle (high), bell (middle) or agogo (low).
- Free: main 6 (kick, snare, clap, hat, open hat, crash), rimshot, three toms, shaker, tambourine, cowbell, ride, triangle. Pro: bongo,
  claves, agogo, bell, chimes, conga, woodblock, finger snap, 808 boom, laser zap (tried like Pro sounds, Pro to keep the part).
1. Two sets of 8 pads with a switch, or choose which 8 get pads?
2. The ding reading above right?
3. Kit up to 24?
4. The Free / Pro split above?
5. New songs start with the main 6 (rest added from a list in Your kit), or with more?

### Owner's answers (29 Nov, second round)
1. Two sets of 8 pads with a switch: yes. 2. Ding as above: yes. 3. Kit up to 24: yes. 4. Free / Pro split: yes.
5. Kits start with more drums in, at least a full 8.

### Proposal and questions (29 Nov, third round)
- New songs start with 16 free drums, both pad sets full. Drums: Kick, Snare, Clap, Closed hat, Open hat, Crash, Rimshot, Ride.
  Percussion: Triangle, Shaker, Tambourine, Cowbell, High tom, Mid tom, Floor tom, Conga. Pro extras added from the list in Your kit.
- Existing songs keep their kit and only gain the open hat.
- Found by sound when beatboxing: the main kit, open hat, triangle "ding", shaker "chk", claves "tok", bongo "pop"; the others once taught.
1. New songs start with these 16?
2. Conga moves to free (so all 16 are free)?
3. Existing songs only gain the open hat?

### Owner's answers (29 Nov, third round): yes to all
1. New songs start with the 16. 2. Conga is free. 3. Existing songs don't matter (the owner is the only person with the app): no special
   handling; they get the same 16-drum kit (whatever is simplest).
Agreed for the batch: open hat; 16 free starting drums (two sets of 8 pads with a Drums / Percussion switch); kit up to 24; Pro extras
(bongo, claves, agogo, bell, chimes, woodblock, snap, 808 boom, laser zap); beatbox rules for open hat, "ding" (song's root note, the sung
octave picks triangle / bell / agogo), "chk", "tok", "pop"; the rest once taught.

## Built (2 Dec; owner: start the batch)
- **The kit:** every kit (new songs and existing ones; the owner is the only user, so no special handling) has the 16 free drums, in two
  sets of 8: Drums (kick, snare, clap, closed hat, open hat, crash, rimshot, ride) and Percussion (triangle, shaker, tambourine,
  cowbell, three toms, conga). What was taught and any added drums are kept (`kitMigrate`, mig5). Up to 24 drums (`MAX_SLOTS`).
- **New sounds** (Noodle's own synthesis): Triangle, Bell, Agogo (ring on the song's key note: triangle high, bell middle, agogo low),
  Claves, Bongo, Chimes. MIDI: open hat 46, triangle 81, bell 53, agogo 67, claves 75, bongo 60 (snap, laser zap and chimes have no
  General MIDI note: they use Noodle's own).
- **Pro drums** (owner agreed): bongo, claves, agogo, bell, chimes, woodblock, finger snap, 808 boom, laser zap (`PRO_DRUMS`). A free user
  can add one in Your kit and try it while the menu is open; closing puts the kit back.
- **Your kit** (track menu → More settings → Your kit): each drum's row has a remove button (✕), shown only when no part uses the drum
  (so no part loses its hits); "Add a drum" lists every drum not in the kit (✦ = Pro).
- **Drum pads:** a Drums / Percussion switch (and More past 16), locked during a take; Add more layers the other set.
- **Beatbox reader** (`percRules` in `reader.js`, for drums in the kit that weren't taught): a sung "ding" (clearly pitched, little hiss,
  rings) goes to the bell in the kit whose octave is nearest how high it was sung, and its ring isn't read as a second hit; "tsss"
  (a bright hiss above about 6 kHz that rings) is the open hat, the darker "k-shhh" stays the crash. **Not by rule:** shaker "chk"
  (sounds like the snare's "ch"), claves "tok" (like the clap's "k") and bongo "pop" (like the kick's "B"): rules would misread the main
  kit, so these work once taught (Your kit → Teach). Thresholds come from made-up sounds; **Owner:** the beatbox take with closed hat,
  open hat and crash (and a few "ding"s) will tune them.
- **Drum editor:** shows the kit's first 8 and any drum the part uses; "+ All drums" shows the whole kit (with 16 rows the kick and snare
  sat below the screen).
- Usage: `part_used` / `kit add <drum>`. Tests: `kit16_test.js`, `drumed_test`, `round21_test` (a removed drum stays removed once updated).
- 4 Dec (owner): changing Your kit jumped the track sheet back to the top: it now stays where you were (`s2TrackSheet` keeps the place
  when the same track's sheet redraws). Kick and snare had ended up on different Drum pad sets after kit changes: the main 8 are always
  the first set (`padDrumSets`). Test `kitpads_test`. **"Your kit*"** (owner, 4 Dec: yes): the Kit row in the track sheet says "Your kit*" once the kit's drums differ from the kit it came
  from (its saved kit preset, or the standard 16); saving it with ••• → Save kit as a preset shows its name instead. Only which drums
  (and from which kit) count, not what was taught. Your kit's ⓘ explains it. Code `kitChanged` (`studio.js`); test `answers46_test`.
- **The owner's beatbox take arrived** (4 Dec, 09:32 their time, take `20261204-093230-untitled-kit`, 94 BPM, 16 bars; found 4 Dec
  in the takes service with `GET /v1/admin/list`; I hadn't checked, nothing announces a new take). Four groups (my measurements on the
  shared copy, which is 16 kHz, so nothing above 8 kHz):
  | Time | Sounds | Measured | Reader said |
  |---|---|---|---|
  | 0:00-0:07 | ~12 | bright hiss (centre ~5.3 kHz, 70% above 5 kHz), quiet, ~0.4 s | open hat |
  | 0:10-0:18 | 6 | darker hiss (centre ~4 kHz, 30% above 5 kHz), ~12 dB louder, ~0.4 s | closed hat |
  | 0:21-0:31 | ~10 | very quiet (-50 dB): some short (0.1 s) bright, some long (1 s) dark | hats, a crash, kicks |
  | 0:33-0:41 | 7 | sung notes, clearly pitched | triangle (right); the last two kick (wrong) |
  **Owner (4 Dec): group 1 "tsss", group 2 "k-shhh", group 3 "ts", group 4 "ding".** On the phone: "tsss" → open hat (right), "ts" →
  mostly hat (right), dings → triangle (5 of 7; the last two weren't clearly pitched to the reader), **"k-shhh" → hat (wrong)**: it
  rang 0.16-0.32 s (most 0.26-0.32), the crash needed 0.35 s. **Changed: a crash needs 0.22 s** (`CRASH_TAIL`, `reader.js`); the
  open hat still wins for a bright "tsss" (hiss above 5 kHz), so the two stay apart (k-shhh 15-30 % above 5 kHz, tsss 75-93 %).
  Checked on all 16 of the owner's earlier drum takes (shared copies): one changes, 25 Nov (9 sounds snare → crash); its sounds are one
  "k-shhh"-like hiss per beat measuring like today's, recorded the day the owner reported "a long k-shhh should be a crash" (round 21),
  so read as crash is likely right. The shared copies are 16 kHz (the phone reads 48 kHz): **Owner:** check a "k-shhh" on the next
  build. Test `kshhh_test` (the reader's measurements from the owner's take).
