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

## Owner's answers
- 5 Dec: with a track's menu open and a different track armed, Record records the track whose menu is open ("the one I have open is
  the most intuitive to a user"). Built the same day.

## Open questions
None.
