# Noodle: Free and Pro

The one list of what is free and what Noodle Pro unlocks. Update it with every new feature: each one gets a line here, marked
**proposed** until the owner confirms it.

## How Pro is sold
- **Noodle Pro, one-time purchase** at launch (confirmed) ($4.99, set in App Store Connect; a short free trial is optional).
- **If a yearly plan comes later (confirmed):** everyone who bought the one-time Pro keeps Pro for life, including features added later (early adopters
  are rewarded, never asked to pay again). The yearly plan is then simply the way new people get Pro. Only something with real running
  costs (for example cloud sync) might be subscription-only, and even then lifetime buyers should be considered for it.
- In the app, "has Pro" = owns the one-time purchase **or** has an active yearly plan (StoreKit), so both can coexist.
- The website has no Pro: it can't be bought there, and a saved Pro flag is ignored (only the iPhone app reports purchases).

## In the app
Enforced in `noodle/js/` (mostly `engine.js`, `studio.js`, `export.js`): `PRO_SOUNDS` (Pro sounds, including Vocoder and Talkbox), `CHORD_STYLES[...].pro`, `isPro()` for track effects and backing vocals, `MFX[...].free` (free mix effects), the DAW pack and the video tag in Share, curve drawing in
the Mix effects editor. The purchase is `ProStore` in `noodle-ios/NoodleWeb/NoodleWebApp.swift` (product `io.tuttii.Noodle.pro`). Keep this list and the code in step.
**How free users see Pro (confirmed):** every Pro option carries a small amber sparkle (`PRO_LOCK`), gone once Pro is owned. Free users can *try*
Pro sounds, the 9 Pro song effects, track effects, backing vocals and the Pulse / Arp chord styles: the part plays, looping, with the Pro thing
on it, but a try is never saved, undone, shared or exported (`pvKeep` writes the song without it), and it goes back when the menu or editor
closes, with a "… is Pro. Get Pro to keep it." note. Buying Pro during a try keeps it. Not previewable (badge only): DAW pack, copy a part to
another song, video without the tag.
**Songs that already contain Pro content (confirmed, the generous rule):** e.g. a friend's remix with a Trumpet part. It plays and exports as it is
for everyone, and normal editing (notes, volume, moving, new parts) keeps the Pro sound. Changing the Pro thing itself is a try (goes back),
and once swapped for a free one, choosing the Pro one again needs Pro. Deleting is always allowed.

## Rules of thumb
- Free must be great on its own: hum a tune, get a song that sounds good, share it. Never gate the first wow.
- Pro is depth and polish: more sounds, more control, pro-quality exports.
- Never gate people's own data: their songs, recordings and backups are always theirs.
- Free shares carry a small "Made with Noodle" tag (marketing for Tuttii); Pro removes it.

## The list
Status: **confirmed** (owner agreed) or **proposed** (waiting on the owner).

### Free
| Feature | Status |
|---|---|
| Recording into every part type: drums, bass, lead, keys, pad, arp, vocals, FX | proposed |
| Guided takes, hum-along, Teach Noodle your voice, mic and timing setup, your own drum sounds | proposed |
| Editing: notes and drum hits, snap, trims, undo/redo, velocity, duplicate track, empty parts, Another version | proposed |
| Styles (Pop, Hip hop, Rock, EDM, ...) | proposed |
| Synth sounds: Saw, Supersaw, Square, Bell, Pluck, Sub, 808 glide, Synth bass, Reese, Warm pad, Choir, Sweep, Organ, Stab | proposed |
| Synth drum kits: 808, Punchy, EDM, Lo-fi | proposed |
| Recorded Piano, Strings and Rock drum kit (the first impression) | confirmed |
| Recorded E-piano, Rock bass and Guitar (the Hip hop and Rock styles use them by default, so every style sounds right for free) | confirmed |
| Mix: volume, pan, reverb, drive, punch; Expression (follows your voice) | proposed |
| Export a mixdown (WAV) and video, with a small see-through Noodle mark on video (no tag in the audio) | proposed |
| Before and after video (one bar of what you recorded, then the song; choose which part starts it): free, it is marketing (owner, 28 Nov) | proposed |
| Song list, song files (save, back up all, open), sharing takes, email news, crash reports | proposed |
| Usage stats (anonymous counts; More → Send usage stats turns them off). Suggest Free: not a feature people pay for | proposed |
| Change key moves the whole song (transpose), loop a section (one Loop button: the selected part, or the whole song), tap tempo, lock-screen controls, haptic taps | confirmed |
| Faster fixes: ▼ ▲ on a note, split into 2 / 3 / 4, select several notes and move or delete them together | proposed |
| Silent metronome (iPhone app): the count-in clicks and buzzes, then only the phone's buzz while recording, so no click gets into the take. Buzz timing slider (Mic and timing) to move the buzz earlier or later. Suggest Free | proposed |
| Tap notes (testing, Xcode builds only): a tap starts a new note; runs sung without taps join on Lead and Bass (shown joined in the note editor, Join / Joined to change); a huge tap pad while recording. Suggest Free | proposed |
| Tap along while you hum (catches repeated notes) and learning from your fixes (accuracy for everyone) | proposed |
| Musical mode: melody takes come out more musical (learned from ~45,000 public-domain and CC0 songs); As heard / Musical swap in the note editor | confirmed |
| Chords from your melody: Pad and Piano styles, chords every bar or half bar | proposed |
| Drum fills you place: a Fill row in the drum editor; tap a step and a fill is written in as real hits to the end of the bar, with a crash after (5 Dec; replaces the every 4 or 8 bars setting). Suggest Free (it was free) | proposed |
| Track names follow the sound or effect you pick ("Bell", "Phaser", "Punchy kit") until you type one. Suggest Free | proposed |
| New part: drag the dotted outline's handles to set its start and length before New part. Suggest Free | proposed |
| Transitions (were "Sound FX"): Octave on risers and downlifters. Suggest Free | proposed |
| Transitions: bend an effect's loudness with the dot in its middle. Suggest Free | proposed |
| Crash cymbal in the drum kit (a long “k-shhh” when beatboxing). Suggest Free | proposed |
| The 16-drum kit: kick, snare, clap, closed and open hat, crash, rimshot, ride, triangle, shaker, tambourine, cowbell, three toms, conga (two sets of 8 Drum pads) | confirmed free (owner, 29 Nov) |
| Your kit: add and remove drums (up to 24) | proposed free |
| Instrument and Sound on the pad screen (‹ › through the sounds): Pro sounds tried there, Pro to keep the take | proposed free (the picker); Pro sounds as everywhere |
| Finish song: one tap adds whatever a song is missing (drums, bass, chords, a melody, transitions, a mix effect) in its key and tempo | confirmed |
| Draw notes: draw a line in the note editor and it becomes notes, on the beat and in the key. Suggest Free | proposed |
| Drum pads (Record on a drum track → How do you want to record?): a pad per kit sound, tapped along with the song into a drum part; Add more layers another pass. Suggest Free | proposed |
| Chords \| Notes switch on the pad screen for Keys, Pad and Arp ("Pads" in the Record with list, opening on Chords; 4 Dec). Suggest Free | proposed |
| Chord pads (Record on a keys, pad or arp track): eight pads: the key's seven chords and one common chord from outside the key (4 Dec), tapped along with the song into a chord part; each chord as long as it is held, one at a time; swipe for another octave (4 Dec). Suggest Free | proposed |
| Note pads (Record on an instrument track): a pad per note of the key, tapped along with the song into a melody; each note as long as its pad is held (4 Dec); swipe for 2 octaves up or down (4 Dec); Add more for a second line; Bass, Keys and Pad one note (chord) at a time, Lead and Arp several at once (owner, 5 Dec). Suggest Free | proposed |
| Play pad (Record on a lead or bass track): the default pad (two octaves, snapped to the key, up = brighter), recorded with each note's brightness. Free | confirmed (owner, 25 Nov) |
| Play pad sweep (up and down while holding a note changes Brightness; recorded and played back as played, in MIDI export as CC 74). Part of the default pad, so free | confirmed free (owner, 28 Nov) |
| Play pad Mod (5 Dec): what up and down changes, per track. Brightness, Wah, Echo | confirmed free (owner, 5 Dec) |
| Play pad Mod: Vibrato, Wobble, Drive, Tremolo (tried on the pad; keeping the take needs Pro) | confirmed Pro (owner, 5 Dec) |
| Play pad Mod two-in-one: Wah + Echo, Brightness + Drive | confirmed Pro (owner, 5 Dec) |
| Editing pad curves (automation) directly in the timeline or note editor: draw and change the brightness sweep and later pad settings. Not built yet | confirmed Pro (owner, 28 Nov) |
| Play pad settings (range, snap off, arpeggio mode, anything beyond the default pad): Pro, like Mix effects (two free, the rest Pro). Not built yet | confirmed Pro (owner, 25 Nov) |
| Draw chords: in Draw, a line above or below notes adds a second voice (over a line redoes it). Suggest Free | proposed |
| Note editor: scroll through every octave, Octave − / + for selected notes, drag a note's front edge, same-pitch overlap rule. Suggest Free (basic editing) | proposed |
| Paste here (an empty spot in a track, after Copy to another song): part of copying a part between songs, which is Pro | Pro (as copying) |
| Finish song song shapes (5 Dec): about 16 bars in one of five shapes (Build-up, Half-time verse, Intro first, Hook first, Breakdown and drop), random, with a different chorus layer and rise each time; Another version tries another. Free (owner, 5 Dec: Finish song is free) | confirmed Free |
| Finish song on one short loop (4 Dec): the loop becomes a verse that builds into a fuller chorus (thinner verse, extra chorus layer, a lift into it, the verse darker); offered even when nothing is missing | confirmed Free (owner, 4 Dec) |
| Finish song by section and genre (round 29): real length, sections, energy per section, learned progressions and grooves. Part of Finish song: Free | Free (as Finish song) |
| Beats: one free and one Pro per genre (owner, 27 Nov). Free: Night Drive, Dusty Steps, Rainy Window, Night Bus, Sunny Side, Velvet, Dembow Nights. Pro: Glacier, Corner Store, Slow Steam, Cold Front, Weekend, Silk, Neon Dembow | confirmed (owner, 27 Nov) |
| Sounds, round 30: free Acoustic guitar, Glide lead, Sine lead, Juno chords, Moog bass; Pro Nylon guitar, Clean guitar, Finger bass, Whistle lead, Future chords, Island pluck, FM bass | confirmed (owner, 27 Nov) |
| Envelope (track sheet → More settings): attack, decay, sustain, release for pitched instruments; previewed free | confirmed Pro (owner, 27 Nov) |
| Section types (Intro, Verse, Pre-chorus, Chorus, Drop, Bridge, Solo, Breakdown, Outro) with automatic numbering. Suggest Free | proposed |
| Continue this (note editor •••): a short part grows into a phrase with a variation, an answer and an ending. Suggest Free | proposed |
| ~~Tap a rhythm~~: removed (owner, 29 Nov: no good use; a different way to record to come) | removed |
| Song sections: name, loop and duplicate Intro / Verse / Chorus / Bridge / Outro | proposed |
| Your presets: vocal presets, track-effect presets, your own drum kits (any drum from any kit + your taught noises), saved on the phone and in backups (a preset with Pro parts is tried) | confirmed |
| Beats: one per style (Night Drive trap, Dusty Steps boom bap, Rainy Window lo-fi, Night Bus drill, Sunny Side pop, Velvet R&B) | confirmed |
| Simple track menus (basics first, More settings for the rest; Sound › and Instrument › lists that preview as you tap; ⓘ for explanations; actions under •••), key-only piano roll with + for all notes, Drums as the one percussion track | proposed |
| Tidy in the note editor (joins tiny blips, lines notes up on the beat, fills gaps) | proposed |
| Song links: share a song by link; friends listen and remix it in Noodle (growth: always free) | proposed |
| Invite friends: 3 friends who make a song earn you Noodle Pro (an App Store offer code) | proposed |
| Free videos end on a 1.5 s Noodle card ("Free on the App Store") and carry the small mark throughout; Pro videos have neither (owner, 28 Nov) | proposed |

### Pro
| Feature | Status |
|---|---|
| Recorded instruments: Marimba, Glockenspiel, Flute, Horns | proposed |
| Your voice (Lead and Pad made from your own singing) | proposed |
| Wavetable sounds: Glass, Chip, Theremin, Vowel pad, Digital pad, Growl | proposed |
| Coded sounds: Acid, Wobble, String pluck, Chorus pad, Pump pad | proposed |
| MIDI export, stems (each part as its own file), video without the mark or end card | proposed |
| Send to computer: play Noodle's pads into a DAW (Ableton, Logic…) by cable or Bluetooth (see `DAW.md`). Built 28 Nov, **not gated yet** (open to everyone in the app while the owner tests); Claude suggests Pro with a Pro try, free is the alternative | proposed |
| Copy a part to another song (Paste part in Add track) | confirmed |
| Chords from your melody in the Pulse and Arp styles | proposed |
| Effects on one track: Echo, Chorus, Drive (in the track's sheet) | proposed |
| Backing vocals: two harmonies made from your own voice, a third above and below | proposed |
| Vocal sounds Vocoder and Talkbox (your voice shapes a synth) | proposed |
| Recorded Trumpet, Clarinet, Xylophone | proposed |
| Recorded Brushes drum kit (Karoryfer Swirly Drums) | proposed |
| Extra percussion: bongo, claves, agogo, bell, chimes, woodblock, finger snap, 808 boom, laser zap (tried free in Your kit) | confirmed Pro (owner, 29 Nov) |
| Beats: the other 6 (Glacier, Corner Store, Paper Plane, Cold Front, Weekend, Lagos Sun), tried by free users | confirmed |

### Planned for Pro (the owner's direction: make Pro really great)
| Feature | Status |
|---|---|
| More instruments than today (recorded and synth) | confirmed direction |
| Premium FX with automation curves you draw over time, reusing the mechanics of the Tuttii prototype (feedback from both apps) | confirmed direction |
| Mix effects (were "Song FX") from the prototype (`troyskinner3/tuttii-fx-prototype`): free gets High pass and Low pass **with full control** (draw and bow the curve, controls, Reset); Pro gets the other 9 (Phaser, Washout, Echo throw, Tremolo, Auto-pan, Bitcrusher (bit depth and sample rate), Vinyl brake (slows to a real stop, then catches back up to the beat; Jump instead under More settings), Reverse swell, Ring mod), which free users can try | confirmed |

### Limits on free
- None at launch (confirmed): no caps on song length, parts or number of songs. Pro sells depth (sounds, FX, exports, no tag), not walls. Adding limits later would take away what people had, so start without them.
- The "Made with Noodle" tag goes on video and the share caption only, never into the audio.

## Testing as Free or Pro (owner, 5 Dec)
- The owner asked for a switch in More to use the app as a Free or a Pro user. **More → Testing → Test as: Free / Pro**, at the bottom.
- Shown only in TestFlight builds (the app has a sandbox receipt: `NoodleWebApp.swift` sets `window.NOODLE_TESTER`) and builds run from
  Xcode (`NOODLE_DEV`). App Store installs never show it, and a stored choice is ignored there (`devas_test`).
- Every Pro check goes through `isPro()`, so Pro unlocks everything on this list and Free locks it, even with a real purchase. Switching
  to Pro keeps the Pro sounds being tried, as buying does. The choice is remembered on the phone.
- Usage stats send `plan: pro` while testing as Pro (the owner's phone only).

