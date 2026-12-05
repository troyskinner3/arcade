# Studio (the timeline screen): owner feedback and changes

Feedback on the timeline, its track menus and the transport (Play, rewind, Loop, metronome, Record) that isn't about the pads
(`PADS.md`), sounds (`KIT.md`, `AUDIO.md`) or Finish song (`FINISH_SONG.md`).

## Feedback log
- 5 Dec (owner, TestFlight): **Record didn't work while a track's menu was open.** Play, the metronome and rewind did (since round 2
  a sheet in the timeline stops above the transport), but Record was deliberately dimmed and ignored taps. Owner: "I instinctually tap it
  every time". Now Record works too: it closes the menu and records **the track whose menu was open** (it becomes the armed track,
  owner's answer below); a track that records with pads, or asks Mic or Pads first, does that. Another sheet open (not a track's menu):
  Record closes it and records the armed track, or asks "What are you recording?" if none is armed. `s2Record` in
  `js/studio.js`; the dimming rule removed from `app.css`; STYLE.md rule "The transport always works". Test `round2_test` (opens a
  track's menu, taps Record: the menu closes and recording starts). Analytics: no new event; takes started this way are counted by the
  existing recording events.

- 5 Dec (owner): **fills where I choose.** The drum editor's Fills setting (the last beat of every 4 or 8 bars) is too rigid; the owner
  wants to place a fill in the sequencer. Proposal (asked 5 Dec): a "Fill" row at the bottom of the drum editor; tap a step in it and a
  fill plays from that step to the end of the bar (snare roll), with a crash on the next downbeat; drag or tap again to move or remove it.
  Questions: (a) the fill as one marker that plays a ready-made fill (simple; pick a style), or written into the part as real hits you
  can then edit note by note? (b) the crash after it always, or a choice? (c) keep the every 4 / 8 bars setting as well, or replace it?
  Owner's answers (5 Dec): (a) real hits ("that sounds great"); (b) always a crash (it can be deleted like any hit); (c) remove the old
  setting.
  **Built (5 Dec)**: a **Fill** row on top of the drum editor's rows (amber label). Tap a step: from there to the end of its bar the beat
  makes way (a kick on that step stays) for a snare roll, 8ths then 16ths in the last beat, ending on Tom hi, Tom mid, Tom lo when the kit
  has toms; the next bar starts with a crash (if the part goes on and the kit has one). Every hit is ordinary. The Fills setting is gone;
  a part made with it is written out as real hits (a looping part to its full length first) the first time its editor opens, so it
  sounds the same (`fillBake`). Code `fillAt`, `FILL_ROW` in `js/ui.js`; help line "Tap the Fill row for a fill." Usage: `part_used`
  "drum fill placed" (privacy page updated). Test `fills_test` (rewritten). Free (proposed; the old fills were).

## Owner's answers
- 5 Dec: with a track's menu open and a different track armed, Record records the track whose menu is open ("the one I have open is
  the most intuitive to a user"). Built the same day.

## Open questions
None.
