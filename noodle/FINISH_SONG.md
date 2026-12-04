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

## Next
- The same rules for longer songs with their own sections (Intro, Verse, Pre-chorus, Chorus, Bridge, Outro by energy).
- The owner's listening notes on the build.
