# Finish song: sections that sound different

Code: `finishSong`, `finishSections`, `arrangeSeed`, `arrangeChorus` in `js/beats.js` (rounds 29 onward, `eval/README.md`). Free (PRO.md).

## The problem (owner, 4 Dec, new build)
Example song (a 2-bar loop: drums, pluck, bell, piano) → Finish song: 8 bars marked Verse and Chorus, but both halves are the same
parts; the only difference was a transition at the very end. Why: Finish song only *adds* what's missing (here: transitions and a mix
effect) and never changes your parts, so when a song already has every role, its sections can't differ. A short song is repeated
to 8 bars and split in half as Verse / Chorus. Owner: "If we're going to label sections like that, we need to actually make them
different. Chorus should have more energy / layers than a verse, or something meaningful should change between sections while not
losing the core essence of the snippet."

## Proposal (4 Dec; agreed, built: see below)
Your snippet as you made it is the **chorus** (the full version). The verse is built from it, so the essence is kept, with less in it,
and the move into the chorus is made to feel like a lift. Your original part is never changed: the verse uses copies (Finish song
already makes copies when it repeats a short song).
1. **A thinner verse**: from the copies, keep the groove and harmony and hold back the hook. Drums lighter (kick and snare stay,
   hi-hats halved, no claps or open hats); the melody / hook layer (lead, bell, pluck: whichever is the highest, busiest part) out for
   the first half of the verse or all of it; chords held longer instead of rhythmic. Bass stays.
2. **A fuller chorus**: everything from the snippet, plus one layer Finish song adds for the chorus only (a pad under the chords, or
   the hook doubled an octave up), and a crash on its first beat.
3. **A lift into the chorus**: a drum fill in the verse's last bar, a riser into the chorus and an impact on its first beat (the
   transitions go at the change, not at the end).
4. **The verse a little darker**: the Low pass mix effect slightly closed in the verse and fully open in the chorus (every part keeps
   playing; it just opens up).
5. **No label without a difference**: if Finish song can't make the sections differ, it doesn't mark sections.
For a longer song with its own sections (marked or worked out), the same rules apply per section by its energy (Intro, Verse,
Pre-chorus, Chorus, Bridge, Outro: `SEC_ROLE`).

## Questions (asked 4 Dec, answered the same day)
1. OK for Finish song to change *copies* of your parts in the verse (thinner drums, hook held back, chords held), never your original?
2. All four levers (thinner verse, fuller chorus, a lift into it, darker verse), or only some?
3. A song that already has everything (nothing missing) shows no Finish song button today. Should it be offered there as "Arrange
   into sections" (or Finish song staying available) when the song is one short loop?
4. Free, like the rest of Finish song? (proposed: free)

Owner's answers (4 Dec):
1. Yes: "we can think of the snippet we start with as a seed from which we make a song, including changes to their section or moving
   things around so that the verse builds into the chorus". People who use it "just want to hear a good result that was informed by
   their snippet". We can roll it back if it's weird.
2. All four for now; iterate from there.
3. Yes, offer it on a single short loop, but keep the name Finish song (Finish track).
4. Free.

## Built (4 Dec, round 51)
A song that is one short loop (under 8 bars, no sections marked) is arranged; Finish song is offered on it even when nothing is missing.
- Length: whole loops, verse and chorus the same length: 8 bars for a 1, 2 or 4-bar loop; 12 for 3 bars; twice the loop for 5-7 bars.
  Looping parts are copied too (each copy can be changed on its own).
- Your loop as you made it moves to the chorus; the verse plays copies.
- Verse: kick and snare stay, hi-hats on the quarter notes only, no claps, open hats, crash or extra percussion; the hook (the highest
  Lead / Arp part) only in the verse's second half (if something else keeps playing); chords held until the next change; a snare fill in
  its last bar; your own transitions are left out of the verse; the Low pass (when the song has no mix effect) slightly closed, opening
  into the chorus.
- Chorus: your loop plus a Warm pad playing the chords (if the song has no pad; else the hook doubled an octave up), a crash on its first
  beat (if the kit has one), a riser in the bar before and an impact on its first beat (on your own Transitions row if you have one).
- Missing parts are still added as before, by section (no lead in the verse, a fill into the chorus).
- Labels only when something really changed. Message: "Your loop is now a verse that builds into a fuller chorus, ... Undo takes it out."
- Analytics: the `finish_song` event's label starts with "arranged" (privacy page updated).
- Test `arrange_test` (example song: the original in the chorus, quarter-note hats in the verse, the hook from bar 3, fill, crash, pad,
  Low pass, riser and impact; the verse about 9 dB less high end than the chorus; one Undo; a loop with nothing missing; a 3-bar loop).
  Picture: `eval/results/arrange.png`.

## Owner's notes on the build (5 Dec)
- Example song: "really nice", the build into the chorus (filter, drum fill, crash, hi-hats in the chorus) is "great, classic pop
  music stuff (in a good way)". A few too many pitch rises for the owner's taste (the example's own whooshes repeat every 2 bars, plus the
  riser into the chorus).
- **Bug, fixed 5 Dec**: the owner's seed (a drum row of four separate 1-bar parts, a 4-bar lead) came out with chorus drums stacked on
  top of each other. Cause: each copy of a part was as long as the whole loop (4 bars), not the part (1 bar). This was already there
  before round 51 for any song with short parts. Now each copy is as long as the part it copies, and a looping part is written out only
  up to the next part on its row. `arrange_test` now covers the owner's seed and a loop followed by another part (no overlaps).
- **It's always the same**: Finish song gives the same result every time on the same loop, and every song follows the same formula. The
  owner wants variety, "more custom", "iterate through more options".

## Proposal: variety (5 Dec, asked)
1. **Song shapes**, one picked each time: (a) Build-up (today's: lighter verse into a fuller chorus); (b) Intro first (a 2-4 bar
   intro, filtered, sparse drums, then verse and chorus); (c) Hook first (chorus, verse, chorus); (d) Breakdown and drop (chorus, a
   breakdown with no drums and the filter closing, a riser, the chorus again as the drop); (e) Half-time verse (verse drums half-time).
2. **Different choices inside each shape**: the chorus layer (pad, the hook an octave up, a counter-melody, an arp of the chords, claps
   on 2 and 4), how the hook is held back (half the verse, the whole verse, or only its last notes), the transition (riser, reverse
   cymbal, only a drum fill), the filter (on or off). Your loop stays recognisable in every one.
3. **Another version**: after Finish song, a button "Another version" (where Finish song was) undoes it and makes the next shape /
   choices, like the note editor's Another version; Undo still takes it all out.
4. **Fewer rises**: at most one riser per section change, and in an arranged song the loop's own whooshes play once per section, not
   every repeat.
Questions (asked 5 Dec): which shapes; random + Another version or a small picker first ("Build up", "Intro first", "Hook first",
"Drop", "Surprise me"); also a 16-bar length; OK to trim the loop's own whooshes.

Owner's answers (5 Dec):
1. All five, "and maybe we can even add more over time. Would love for this to feel limitless to users".
2. Random, with Another version. **Never use the word "generate" in the app** (not the public perception we want), even when the owner
   uses it in chat. (STYLE.md rule.)
3. 16 bars is fine, and can be the default.
4. Yes to fewer rises.

Owner's vision (5 Dec): people will make full 4 or 8-bar loops with all sorts of layers and effects as the seed, then tap Finish song to
have those layers spread out and adjusted, with effects layered, into a full song: a way out of "the loop problem" (producers make a
great loop but struggle to turn it into a song that flows, rises and falls).

## Built (5 Dec, round 55): song shapes and Another version
- A loop of up to 8 bars (no sections marked; 8 included, owner's vision of "full 4 or 8 bar loops") becomes about **16 bars** of whole
  loops, at least three (2-bar loop: 8 loops; 4-bar: 4; 3-bar: 15 bars; 1-bar: 16; 6-bar: 18; 8-bar: 24), in one of five shapes picked at random (`SHAPES`, `finishPick` in `js/beats.js`):
  - **Build-up**: Verse (half) then Chorus.
  - **Half-time verse**: the same, the verse drums half-time (kick on 1 and the "and" of 3, snare on 3, quarter hats).
  - **Intro first**: Intro (about an eighth), Verse, Chorus.
  - **Hook first**: Chorus (a quarter), Verse, Chorus (a quarter); your loop as made is the first chorus.
  - **Breakdown and drop**: Chorus, Breakdown (no drums or bass, chords held, the filter closing, a downlifter in), Drop.
- What each section does with the loop's copies (`arrangeSeed`): Chorus / Drop as made; Verse lighter (kick and snare, quarter-note
  hats, no claps / open hats / extra percussion; the hook out for its first half or all of it; chords held); Intro sparse (quarter hats
  and a kick on each bar's 1, no bass, no hook, no vocals, chords held); Breakdown without drums and bass. Your loop as made plays in the
  first full section. Your own transitions play once per section (not on every repeat), none in a breakdown.
- Into every full section: a fill in the bar before (when drums play there), a crash on its first beat, an impact, and one rise (a
  riser, a sweep up, or only the fill). Into a breakdown: a downlifter. On your own Transitions row if you have one.
- One chorus layer, picked at random from what fits (`arrangeAfter`): a Warm pad under the chords, the hook an octave up, an arp of the
  chords (a sound the song doesn't use yet), or claps on 2 and 4.
- The Low pass (when the song has no mix effect): closed in the quieter sections, opening into the full ones; closing in a breakdown.
- **Another version** (button in Finish song's place, while the finished song is unchanged): back to the loop and finished again with a
  different shape (not one of the last ones heard) and new choices. Undo still goes back to the loop in one step. If the song was
  changed since, the button is gone and nothing is undone.
- Message: "Your loop is now a song: Intro, Verse, Chorus. Another version tries a different one."
- Usage: `finish_song` label "arranged <shape> <layer> ..." and "again ..." for Another version (privacy page updated).
- Tests: `arrange_test` (Build-up forced on the example: 16 bars, every check above; every shape forced: its sections, 16 bars, no
  overlaps, half-time snares, no bass in the intro, no drums in the breakdown, the loop first in Hook first; Another version: a different
  shape, one Undo back to the loop; a stale Another version does nothing; random picks reach all five shapes), `finish_test` (16 bars).

## Ideas for more shapes and choices (to add over time; owner: "limitless")
- Outro (the filter closing, parts dropping out one by one), Pre-chorus (a build with a snare roll getting faster), a bridge with the
  chords changed, a key change up for the last chorus, a stop (a bar of silence before the drop), a "stripped" verse with only the chords
  and vocals, a double chorus at the end.
- Longer seeds (4 to 8-bar loops with many layers, owner's vision): spread the layers out (bring them in one by one across the verse),
  per-section effects (echo throws, a reverb swell, a tape stop).
- The same shapes for songs that already have sections.


## Next
- The same rules for longer songs with their own sections (Intro, Verse, Pre-chorus, Chorus, Bridge, Outro by energy).
- The owner's listening notes on the build.
