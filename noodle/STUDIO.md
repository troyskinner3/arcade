# Studio (the timeline screen): owner feedback and changes

Feedback on the timeline, its track menus and the transport (Play, rewind, Loop, metronome, Record) that isn't about the pads
(`PADS.md`), sounds (`KIT.md`, `AUDIO.md`) or Finish song (`FINISH_SONG.md`).

## Feedback log
- 5 Dec (owner, TestFlight): **Record didn't work while a track's menu was open.** Play, the metronome and rewind did (since round 2
  a sheet in the timeline stops above the transport), but Record was deliberately dimmed and ignored taps. Owner: "I instinctually tap it
  every time". Now Record works too: it closes the menu and records the armed track, exactly as with the menu closed (with no track
  armed it asks "What are you recording?", as before; a track that records with pads or asks Mic or Pads does that). `s2Record` in
  `js/studio.js`; the dimming rule removed from `app.css`; STYLE.md rule "The transport always works". Test `round2_test` (opens a
  track's menu, taps Record: the menu closes and recording starts). Analytics: no new event; takes started this way are counted by the
  existing recording events.

## Open questions
- 5 Dec, asked: with a track's menu open and a *different* track armed, Record records the armed track (the R button), not the one whose
  menu is open. Keep it that way, or should it record the track whose menu is open?
