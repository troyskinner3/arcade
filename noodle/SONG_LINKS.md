# Song links (Share → Link to remix)

Share → Link to remix uploads a copy of the song to the takes service and gives a link (`noodle.tuttii.app/s/<id>`). Opening it on
a phone with Noodle opens the app, which adds the song as a new song called "Remix of <name>", ready for a new part. Code: `songLinkShare`,
`songLinkOpen`, `linkLand` in `js/core.js`; the service side is `noodle-api/` (Noodle security review's). Tests: `songlink_test`,
`songlink_hostile_test`, `remixland_test`.

## Decisions
- **Opening a link lands on the timeline with nothing left open** (owner, 4 Dec: made a link from the Share sheet, opened it from
  Chrome, the remix opened but the Share sheet was still up). Opening a link now closes any sheet, the pads, the note editor and the
  Record sheet, stops playback and cancels a recording before the remix opens (`linkLand`). A take waiting for Keep / Retake on the old
  song is left as it is (the old song is saved first).
- **Name: "Remix of <the song's name>"** (owner, 4 Dec). It already was; the owner saw "Remix of a song" because the shared song had no
  name of its own (shown as "Untitled" in the app). Now the fallback is the name inside the song, then "Untitled" ("Remix of Untitled"),
  never "a song".

## Open questions
- None. (Asked the owner, 4 Dec: was the song you shared still "Untitled"? If it had a name, the name went missing and needs a look.)
