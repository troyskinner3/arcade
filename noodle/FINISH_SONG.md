# Finish song: sections that sound different

Code: `finishSong`, `finishSections` in `js/beats.js` (rounds 29 onward, `eval/README.md`). Free (PRO.md).

## The problem (owner, 4 Dec, new build)
Example song (a 2-bar loop: drums, pluck, bell, piano) → Finish song: 8 bars marked Verse and Chorus, but both halves are the same
parts; the only difference was a transition at the very end. Why: Finish song only *adds* what's missing (here: transitions and a mix
effect) and never changes your parts, so when a song already has every role, its sections can't differ. A short song is repeated
to 8 bars and split in half as Verse / Chorus. Owner: "If we're going to label sections like that, we need to actually make them
different. Chorus should have more energy / layers than a verse, or something meaningful should change between sections while not
losing the core essence of the snippet."

## Proposal (4 Dec, waiting for the owner)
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

## Open questions (asked 4 Dec)
1. OK for Finish song to change *copies* of your parts in the verse (thinner drums, hook held back, chords held), never your original?
2. All four levers (thinner verse, fuller chorus, a lift into it, darker verse), or only some?
3. A song that already has everything (nothing missing) shows no Finish song button today. Should it be offered there as "Arrange
   into sections" (or Finish song staying available) when the song is one short loop?
4. Free, like the rest of Finish song? (proposed: free)
