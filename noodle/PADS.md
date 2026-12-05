# Pads (Note pads, Chord pads, Drum pads, Play pad)

Ways to record into an instrument track: the track's Record asks once how to record (Mic or a pad); "Record with" in the track's sheet
changes it. Code: `noodle/js/beats.js` (`tapOpen`, `tapSound`, `xyMount`, `padVoice`, `padBus`). Free and Pro: `PRO.md` (Play pad free,
its settings Pro). Sending the pads to a computer: `DAW.md`.

## Decisions
- **Pads record notes (MIDI), not audio** (owner, 28 Nov: "I'd prefer midi"). A Kaossilator records the sound it outputs; Noodle keeps
  the notes so the part stays editable (move notes, change the sound, the key, the envelope) and small, and so Send to computer can play
  them into a DAW. Agreed.
- **What you play live sounds the same as the part it makes** (owner, 28 Nov: the live pad and the timeline didn't sound the same).
  Since 28 Nov the live sound is made the way the part is rendered: the lane's volume, pan, reverb, effects (drive, chorus, echo) and
  envelope; its brightness; its chord type; guitar strums; glides; the same loudness for chords; a lifted finger rings out by the sound's
  own release; mono sounds made stereo first, as a rendered part is. `padmatch_test` compares the two (loudness over time, level,
  brightness). What can't be identical: Mix effects that only play with the song, and noise in drums (random each time, same sound).
- **Every setting a finger moves on a pad is recorded as a curve and plays back as played** (owner, 28 Nov: "that's really the core
  value / fun / creative aspect of the play pad", and "this should go for all future versions of the pad too when we add different
  styles and effects"). Agreed rule for every pad, now and later:
  - each setting is one entry in `MODS` (`js/instruments.js`): the audio node it moves, how 0..1 maps to it, how fast it follows, and its
    MIDI controller;
  - the pad sounds it live through that node (`padBus`, `padMod`) and records it in a take (`T.mod`), kept with the part as
    `tr.mods = {key: [[step, value, jump], ...]}` (steps from the part's start, like notes);
  - the part plays it back through the same node and mapping (`renderStem`), so live and timeline match; trims and splits move it with
    the notes (`modsCut`, `modsShift`); MIDI export writes it as the controller (Brightness = CC 74, the same one Send to computer sends
    live); a song file's curves are checked before use (`modPts`).
  - A new pad style or effect adds a `MODS` entry and calls `padMod` when the finger moves it; nothing else is needed for it to be
    recorded, played back, trimmed and exported.
- **Play pad: up and down = Brightness** (a low-pass filter, 400 Hz to 9.4 kHz), swept live while you hold a note and kept as the
  part's curve (the sweep from before 28 Nov, now recorded). Each note also starts with the brightness it began with (`nt.tn`).
- Usage: a kept pad take sends `take` with label `<instrument> <pad>` (e.g. `lead xy`) and, for the Play pad, how many sweep points it
  has (is the sweep used?). Privacy page updated.

- **Sweep free; editing curves Pro** (owner, 28 Nov): the Play pad sweep stays free. Editing the curves (automation) directly in the
  timeline or note editor is wanted, as an advanced setting for Noodle Pro only. Not built yet (ROADMAP).

- **Pick the instrument and sound on the pad screen** (owner, 28 Nov; built 2 Dec: `tapPickHTML`, `padSetSound`, `padSetInst`; the
  instrument changes only before a take, the sound before or after; usage `take` / `<inst> <pad> sound|instrument`):
  - two outlined dropdowns in the empty area at the top right, beside the track name: Instrument (only those the pad records into:
    Lead and Bass for the Play pad) and Sound; ‹ › arrows under the Sound dropdown flip through sounds (sound only, not instrument);
  - they do exactly what the track's header menu does: one instrument and one sound per track, so all of the track's parts change;
  - Pro sounds work as everywhere: try on the pad with the Pro badge, Noodle Pro to keep the take;
  - changed before or after a take, not during the count-in or the take (locked then).

## Open questions
- None open.

## Feedback log
- 29 Nov: Tap a rhythm removed as a way to record (owner: no good use; a different input option to come). A track set to it asks again.
- 28 Nov: change the sound from the Play pad screen with a dropdown (top or bottom, per STYLE.md), and maybe the instrument too, only
  instruments the Play pad records into (Lead, Bass). Batch; answers in Decisions.
- 28 Nov: the Play pad sweep is kept and plays back (above). After switching apps, the Play pad's sound came about a second late until
  the pad was closed: the audio's delay check now runs on every screen and while playing (see `eval/README.md`, round 31).
- 28 Nov: the pads made no sound the first time a track was armed with the Play pad (fixed 27 Nov with the silent-after-Pause fix,
  `liveIn`; `padsound_test`). The live sound and the timeline differed (fixed 28 Nov, above).
- 4 Dec (owner): **Your voice on the pad.** The owner played the Play pad on a Lead set to Your voice with no sung take in the song and
  heard Choir (its stand-in, a synth "aah"). Now (`padYv` in `beats.js`): opening a pad on a part set to Your voice, or picking it in
  the pad's Sound dropdown, makes the sound from a sung take right away (before, the pad played Choir until the part was first played);
  with no sung take in the song the pad says "Sing a take first: Your voice is made from it. Until then it plays Choir." (the same
  message as the track's Sound picker). Usage: the `take` event, label `Your voice on pad made` / `no take`. Test: `yvpad_test`.
  Name kept as "Your voice" (owner, 4 Dec: nothing better that's as short).
- 4 Dec (owner, after the new build), 13 points. Built this round:
  - **The swipe follows the finger** (owner: "genuinely responsive to the finger movement"): drag the strip, or a pad past 14 px, and
    both halves move with the finger, the next page showing beside them; let go past a third of the width (or with a quick flick) and it
    lands on that page, otherwise it springs back. At the last page it gives a little (rubber band). Drum pads too. Code: `padDrag*` in
    `beats.js`; test `swipe_test` (drag part way and back = same page; drag past a third = next page; a held note keeps sounding).
  - **Note pads on Keys, Pad and Arp play the chord you'll hear** (owner: live one note, the recording played chords). A note on a
    chord-playing instrument is played back as a chord, so the pad now sounds that chord live (`tapSound`). Test `notechord_test`.
  - **Your voice with no sung take can't be picked** (owner chose option A): the pad's and the track's Sound dropdowns say "Sing a take
    first: Your voice is made from your singing. Record a Vocal or a hummed part, then pick it." and keep the sound you had; the ‹ ›
    arrows skip it. Usage: `take` / `Your voice on pad no take`, `Your voice no take`. Tests `yvpad_test`, `yv_ui_test`.
  - **Drum pads: the main drums are always on the first set** (kick, snare, clap, hat, open hat, crash, rim, ride), even after changing
    the kit; the others follow (`padDrumSets`; test `kitpads_test`).
  - The ~0.5 s delay (owner points 2.1 to 2.3, 10, 11): `AUDIO.md`.
- **Owner's answers (4 Dec), built:**
  1. **Lead and Bass: one note at a time** (owner: "sounds good"; changed 5 Dec: Bass, Keys and Pad one at a time; Lead and Arp several at once). Holding two Note pads made the sound flip between the two notes live
     (two notes a step apart, low down), but the part kept them as two separate notes. Now a second pad stops the first, live and in
     the part (the newest wins; lifting it doesn't go back to the older pad: press that again). Two pads at the same moment keep the
     newer one. The Play pad: the newest finger plays, another finger is ignored until it lifts and lands again. Keys, Pad and Arp still
     play two pads at once. A "trill" effect that records the flipping as notes may come later (ROADMAP idea). Code: `tapHit`,
     `tapNoteList(…, mono)`, `xyMount` (`T.xy.pid`).
  2. **Keys, Pad and Arp: a Chords | Notes switch on the pad screen** (owner: yes, "make sure the UI isn't getting too busy; defaults
     should be chords"). "How do you want to record?" and Record with now list Mic and **Pads** (ⓘ "The key's chords as big pads. Switch
     to its notes on the pad screen."); Pads opens on Chords. The switch (the same look as Drums / Percussion) sits under the
     Instrument / Sound row, remembered for the track, locked during a take and while a take waits for Keep. The subtitle drops "Chord
     pads" / "Note pads" (the switch says it). Picking Pads again keeps Notes if that was last. Usage: `take` / `<inst> pads chords|notes`.
     Code: `padBoth`, `recChoices`, `recName`, `padSetWay`.
  3. "Your kit*": `KIT.md`.
  Test: `answers46_test`.
- 4 Dec (owner): **Note pads hold like a MIDI keyboard.** "There seems to be a predefined note length. I'd prefer that the note length
  is based on the duration of the tap, like a standard MIDI controller." Before: each tap played a fixed short note (0.45 s) and in the
  part each note lasted until the next tap (at most 2 beats). Now (`padLift`, `tapNoteList` in `beats.js`): the live note sounds until
  the finger lifts (or slides off the pad), ringing out by the sound's own release; in a take each note is as long as its pad was held,
  to the nearest 16th (at least one); a pad still held when the take stops lasts to the end. Test: `holdnote_test`.
  Chord pads the same (owner, 4 Dec: "all of the note pads should have the same tap and hold behavior"): a chord sounds while held;
  in a take it lasts as long as it was held (start on the nearest 8th as before, length to the nearest 16th), cut by the next chord.
- 4 Dec (owner): **Swipe the note pads left / right for another octave** ("the pads would move off screen and a new pad would come in
  with the same exact note placement, but each transposed up an octave"; "if that swipe will cause issues with the tap and hold
  mechanics then we can find a different way"). Not built yet; proposal sent to the owner:
  - A swipe and a tap both start with a finger on a pad, and the note must sound the moment it lands (waiting to see whether it's a
    swipe would make every note late). So a swipe is recognised from a quick sideways move (about a third of a pad within a quarter of
    a second); its note is cut at once and left out of the take. The cost: a very short blip of that note as the swipe starts.
  - A slow slide stays a held note (as today). Other fingers' held notes keep sounding; new presses use the new octave.
  - Open questions (numbered in the chat): the blip OK; range; how the octave is shown; during takes; remembered per track or not;
    Chord pads and Drum pads (swipe = the Drums / Percussion switch) too.
- 4 Dec, owner's answers on the octave swipe: no blip (rethink); range 2 octaves up and 2 down (limits per instrument) agreed; show only
  dots and the octave number; the key note shown twice (bottom left and top right) stays, so the same note appears on both octave pages
  (expected); swiping during takes if the mechanic allows; the octave is remembered per track; Chord pads swipe octaves and Drum pads
  swipe between Drums and Percussion.
  Owner's idea: a thin strip between the two rows of pads with no buttons in it (the pads are a bit tall anyway): a swipe there plays
  nothing. A swipe that starts on a pad plays that note the whole time it is held, even while the finger moves sideways. Multi-finger:
  a note held by one finger while another swipes either keeps sounding or stops.
  Proposed (sent to the owner): both ways. The strip holds the dots and the octave number. A swipe from a pad keeps its note
  (no blip: the note is meant, and it's kept in a take); it needs a long, fast move (about 1.5 pads in under 0.3 s) so a sloppy tap
  never changes octave; sliding sideways no longer ends a note (it ends on lift, like a held key). Multi-finger: held notes keep
  sounding (stopping them would feel like a bug, and holding a low note while moving up an octave is a useful trick).
- 4 Dec, owner: both swipe ways; held notes keep sounding while another finger swipes; the Drums / Percussion buttons stay. "I don't
  think you should be able to play multiple chords at once", so for Chord pads the multi-finger question is moot: a new chord ends the
  last one. **Built** (`tapPadsHTML`, `padPages`, `padSwipe`, `padStripHTML`, `tapPadsWire` in `beats.js`; `.ti-half`, `.ti-strip` in
  `app.css`):
  - The pads sit in two halves with a thin strip between (34 px to touch, looks like a gap). Swiping the strip turns one page (30 px is
    enough) and plays nothing. A swipe that starts on a pad turns one page when the finger moves 1.5 pads within 0.3 s; that note keeps
    sounding until the finger lifts and is kept in a take. A slow slide never turns a page; sliding off a pad no longer ends its note.
  - Pages: Note and Chord pads, 2 octaves up and 2 down where the instrument still sounds right (lowest note B0 / MIDI 23, highest
    E7 / MIDI 100); swipe left = higher. At the end the pads bump. The new pads slide in from the side (0.2 s).
  - Dots in the strip show the page; note pads are named with their octave (C4 … C5). Chord pads show the dots only (a chord's name
    with an octave number reads oddly).
  - The octave is kept with the track (`po` on the lane's parts) and comes back next time (reset if out of range for the key).
  - Drum pads: the strip switches Drums / Percussion (More), not during a take, like the buttons above.
  - Usage: the `take` event, labels `notes pad octave +1`, `chords pad octave -1`, `drums pad swipe`. Test: `swipe_test`.
- 4 Dec (owner): **why only 6 chords?** When Chord pads were built the key's diminished chord (B dim in C major, also in A minor) was
  left off (`padChords`: tense on its own, rare in pop, kept the pads big); never written down before. Options discussed: keep 6; all
  7; 2 borrowed chords (8 pads); 7 + borrowed. Owner's idea: the 7 plus the key chord an octave up (like the note pads), or a blend:
  the 7 plus one common chord from outside the key in place of that octave, very subtly marked. Proposed (sent to the owner): the
  blend: 7 + one borrowed chord. In a major key the chord a step below the key chord (B♭ in C: "flat seven", the most used borrowed
  chord in pop and rock); in a minor key the major chord on the fifth (E in A minor: pulls strongly back home). Marked by a dashed
  outline instead of a solid one. Not built: waiting on the owner's answers.
- 4 Dec, owner: the blend (yes); not a dashed outline ("won't look very nice": a slightly different colour, a slight glow or a
  different text colour instead); "Bdim"; 4 across like the note pads. **Built** (`padChords` in `beats.js`; `chordTones(root, type, cq)`
  in `key.js`; `.ti-out` in `app.css`): 8 Chord pads, the key's 7 (low four on the bottom row) and the outside chord top right. Major
  key: the flat seven, major (B♭ in C); if already in the key, the four minor, then the flat six. Minor key: the five, major (E in A
  minor); else the four major, then the flat seven. The outside chord's notes carry `cq` ('M' / 'm') so it plays, records, renders and
  exports as that chord with any chord shape (E7 with Seventh). Chord names are 24 px (four across). Marked with a faint amber tint (7%) and
  gold text (owner chose this from pictures of tint, glow, text and their mixes, 4 Dec; checked in light and dark). Test: `chords8_test`.
- 4 Dec (owner, screenshots): **the pad screen's title was squeezed** into a narrow column by the Instrument and Sound dropdowns beside
  it ("S…", "Play / pad · / A / minor…"). Now the title and its line ("Note pads · A minor · from bar 1") have the whole top row (with
  ‹ back and ▶/❚❚), and Instrument, Sound and ‹ › sit in one row under it: Instrument about a third, Sound the rest (sound names are
  longer). About the same height as before (the ‹ › used to take their own row). `#tiPick` moved out of `.s2-top` (`beats.js`), `.ti-pick`
  in `app.css`.
- 4 Dec (owner, screenshots): **Play pad drawing glitch after a take**: a second row of note names across the middle and a smeared
  yellow mark. Cause: the pad's canvas was resized only when its width changed; after a take Keep / Retake make the area below taller,
  the pad gets shorter, and the old drawing was squashed and only partly cleared. Fixed (`xyMount`): the canvas follows the height too
  and is redrawn when the pad changes size (ResizeObserver). Test: `xyresize_test`.
- 4 Dec (owner, third round, built; not merged yet: the owner is still sending feedback):
  - **A pad stays lit while held**, until its finger lifts (it only flashed). Class `held`.
  - **Hold a note with one finger, swipe with another** stopped working with the finger-following swipe: the first finger owned the
    swipe even standing still, and on Lead / Bass the second finger's pad took the note over. Now the newest finger can swipe unless
    another is already dragging; when it turns into a swipe while another finger holds a pad, its own note is cancelled (live and in
    the take) and the note it took over comes back (it was only silenced: `rel.duck`) and stays one note in the take. A swipe from a
    pad with no other finger down still keeps its note (as agreed earlier).
  - **The page peeking in plays** (owner: "any time the buttons are visible, they should be playable"): while you drag part way, the
    next octave's pads beside them sound their own notes and record. A finger holding one is lifted wherever it ends, even after the
    page slides away (`padLiftPid`, every held pad remembers its finger); if the page lands, the pad stays lit in its new place.
  - The Note pads went silent on the owner's phone: the same cause as the Bluetooth playback error (`AUDIO.md`), fixed.
  Test `pads47_test`; `swipe_test` and `answers46_test` count only sounding notes (a note taken over is kept, silent, until its finger lifts).
  - **Bass down to octave 0, and it opens an octave lower** (owner, 4 Dec: "default should be in a lower octave where you can actually
    hear the sub"). The lowest page may now start at MIDI 12 for Bass (was 23 for every instrument): in A minor the pages run A0 to
    A4. A Bass track with no octave chosen opens on the page an octave down (A1 in A minor, C1 in C major); a track keeps the octave
    you swiped to. Other instruments unchanged. Tests `pads47_test`, `tapin_test` (Bass pads now C1-C2 in C major).
- 4 Dec (owner, video): **a held pad lit up the pad in the same place on the next page.** Holding a note and swiping to another
  octave with a second finger left the highlight on that button, so a note you never tapped looked active with no sound. Now a
  highlight belongs to the note's page and button (`padLitSync` in `beats.js`): it goes when you swipe away, comes back when you swipe
  back while still holding, and shows on the peeking page while it slides in. Only a new tap that starts a sound lights a pad.
  Test `pads47_test` (check 5).
- 5 Dec (owner, new build): **Lead should play several notes at once on the Note pads** ("hold a note with one finger then play more
  notes with my other fingers and have them all make sounds"), just not Bass. Pads now use `PAD_MONO` for "newest pad wins".
  Correction the same day (owner: "we explicitly agreed we do NOT want multiple chords playing simultaneously"; "polyphony" was the
  wrong word): Keys and Pad note pads sound a whole chord, so they work like Bass, a new pad ends the one before. `PAD_MONO` = Bass,
  Keys, Pad. Lead and Arp play several at once (Arp for the owner to try; may change). `answers46_test` checks Keys and Pad hold one,
  Lead and Arp two. `TAP_MONO` (Lead and Bass) still decides how a sung take is read and joined
  notes; unchanged. Tests `answers46_test`, `swipe_test`, `pads47_test`, `holdnote_test`, `tapin_test` pass.
- 5 Dec (owner): **drum pad hits land one step early** "if I'm even slightly off". How it works now: a drum pad hit goes to the
  **nearest 16th** (whatever Snap says), so up to half a 16th early or late is forgiven (at 116 BPM, about 65 ms). The time of a hit is
  where your finger landed minus how late the phone's sound comes out (headphones and Bluetooth add more), because you tap to what you
  hear. If that delay is overestimated (common with Bluetooth), every hit lands early. Proposal and questions below (asked 5 Dec).
  Proposal: lean toward the later step (a hit up to about two thirds of a 16th early counts as the next step; most people play a little
  early), and record each take's average offset in the error-free usage counts so a consistent early lean on a device can be corrected.
  Questions: (a) were you on Bluetooth / AirPods or the phone speaker? (b) OK to lean toward the later step? (c) should drum pads follow
  the Snap setting (Snap 1/8 puts hits on 8ths) or always the nearest 16th?
- 5 Dec (owner's answers on drum timing): phone speaker (so the sound delay is small: likely a few early taps, owner: "maybe it was
  just really bad user error"); leaning to the later step: owner pointed out more than half a step would push late hits the wrong way
  (right: the boundary only moves, it doesn't widen), so it stays the nearest 16th; drum pads keep the nearest 16th, not the Snap
  setting. Nothing changed; if it keeps happening, the next step is measuring each take's average lean.
- 5 Dec (owner): **lifting the newer pad brings the held one back** on Bass, Keys and Pad (and chord pads): hold A, press B (A goes
  quiet), lift B while A is still held: A sounds again, and in a take it starts again as a new note from that moment (`padBringBack`).
  Test `answers46_test` (live: A sounding again; the take reads A, B, A).

## Play pad: more controls for up and down (5 Dec, built)
Owner (5 Dec): the Play pad needs more modulation before the next build; drop the ‹ › arrows (top right) to make room for a dropdown that
picks what up and down controls; open to Kaossilator-style "across controls pitch and a second setting".
How it works now: across = notes of the key over two octaves; up and down = Brightness (a low-pass filter), recorded as a curve with the
part (`MODS` in `js/instruments.js`, `tr.mods`) so it plays back as played and goes out as a MIDI controller. Each new control is one
more entry there, recorded and played back the same way.
Proposal:
1. A **dropdown "Up / down"** where the ‹ › were (Instrument, Sound, Up / down in one row), remembered per track. Choices:
   - **Brightness** (today's, the default).
   - **Wah**: a resonant filter sweep (the classic "wow").
   - **Vibrato**: the note wobbles in pitch, more as you go up.
   - **Wobble**: the filter pulses in time with the song (dubstep-style "wub"), faster as you go up.
   - **Echo**: more echo as you go up (the echoes are in time with the song).
   - **Drive**: cleaner at the bottom, gritty at the top.
   - **Tremolo**: the volume pulses in time with the song, deeper as you go up.
   Pro or free: suggest Brightness, Wah and Echo free; the others Pro (to confirm).
2. **Across as well (Kaossilator idea)**: suggest not by default (across stays pitch only, which beginners read straight away), but a
   few "two-in-one" choices in the same dropdown: **Wah + Echo**, **Brightness + Drive**, where up and down move both. A second setting
   on across mostly works on a Kaossilator because each sound program is tuned for it; worth a TestFlight try later on a few sounds.
3. The ‹ › sound arrows go; the Sound dropdown stays (it already lists every sound).

Owner's answers (5 Dec):
1. All seven. Not "Up / down" as the name (not clear): "Mods" or "modulation". Chosen: **Mod**, with ⓘ "What moving your finger up and
   down changes" (other options were "Modulation", "Finger moves").
2. The two-in-one choices: yes, Pro only.
3. The ‹ › arrows go: yes.
4. Per track: yes.

Built (5 Dec):
- The pad screen: Instrument and Sound on the first row; **Mod** (label, ⓘ, dropdown) on its own row under them on the Play pad only
  (three dropdowns don't fit across an iPhone SE). The ‹ › sound arrows are gone on every pad.
- Choices (`XY_MODS` in `js/instruments.js`): Brightness (default), Wah, Echo (free); Vibrato, Wobble, Drive, Tremolo, Wah + Echo,
  Brightness + Drive (Pro, marked ✦). A Pro one is tried on the pad and keeping the take needs Pro, as a Pro sound; a Pro one left on a
  track opens as Brightness without Pro.
- Remembered per track (`tr.xyMod`, missing = Brightness). The pad's corner label and the hint follow it ("up for more wah").
- Each one is a `MODS` entry (live on the pad, in the part, in MIDI export on its own controller): Brightness CC 74, Wah CC 75 (resonant
  low-pass), Vibrato CC 1 (pitch wobble up to about half a semitone), Wobble CC 76 (filter pulses every 2 beats up to 8 a beat, in time
  with the song), Echo CC 12 (dotted-8th echo, in time with the song), Drive CC 77 (into a soft clipper, with the level kept about the
  same), Tremolo CC 92 (16th-note volume pulse, deeper going up). Two-in-one: the one finger value moves both.
- A take records the sweep under the chosen setting(s). Changing Mod after a take moves the sweep to the new choice and plays it again.
  Each note starts as bright as the finger was only when Brightness is in the choice.
- Analytics (existing events): `take` "play pad mod <choice>"; `pro_try` "mod <name>". Test: `eval/playmod_test.js`.

