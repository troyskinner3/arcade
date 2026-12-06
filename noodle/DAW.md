# Noodle → DAW: phone as a MIDI controller and capture tool

Scoping for sending Noodle's MIDI (and later audio) straight into a DAW, with no export step. Owner + Claude, started 28 Nov 2026.
Future sessions: read this before any DAW, MIDI-out or controller work; tick items off and log decisions here.
Status words: **agreed** (owner confirmed), **proposed** (waiting on the owner), **unknown** (needs a test).

## Owner's answers (28 Nov)
- Owner's setup: MacBook + Ableton Live. Test there first.
- First test: **Play Pad as a live controller** (notes go into the DAW as you play). Everything else matters too, later.
- Cable is fine for now, and maybe for good. Wireless is a nice-to-have, never at the cost of quality or lag.
- Wants it **at launch** if possible: it fits Noodle's ethos (quick, novel, organic ways to get ideas into a DAW instead of drawing MIDI).
- This session builds it end to end, including the Swift in `noodle-ios/` (tell the app session before touching its files).
- 28 Nov, second answers: build the prototype now and put it **fully on in TestFlight** (the owner is the only tester; no hidden switch).
  More analytics is better. "Live MIDI out" was Claude's name for the idea; in the app it's **Send to computer**.

## Is it feasible? Yes for MIDI on a Mac by cable, with no desktop app
- **Cable, Mac: built in.** Plug the iPhone into the Mac with a data cable, open Audio MIDI Setup → MIDI Studio, click
  **Enable** on the iPhone once (macOS remembers it per device). Its MIDI ports then appear in Ableton like any keyboard
  ("Track" and "Remote" on for that input). This is Apple's IDAM ("Inter-Device Audio and MIDI", since iOS 11). No driver, no companion.
  Common snags people report: charge-only cables, USB hubs, forgetting Enable, not arming the track.
- **The same cable can also carry the phone's audio** into the Mac as an input (IDAM audio): a likely free route to "audio straight
  into the DAW" on a Mac. **Unknown:** whether the phone's speaker goes quiet, how much delay, and whether it still works on current macOS.
- **Bluetooth LE MIDI: built in on Mac and iPhone.** The app advertises itself (Apple's `CABTMIDILocalPeripheralViewController`), the
  Mac connects in Audio MIDI Setup → Bluetooth. Connection steps are ~7.5–15 ms, so jitter is the risk; fine for chords, weaker for drums.
  Needs Bluetooth permission text in the app. Later phase.
- **Windows:** Bluetooth MIDI is still in preview (Windows MIDI Services); IDAM is Mac-only; Wi-Fi network MIDI needs the free rtpMIDI
  driver. Windows is a later phase, or the existing DAW pack export.
- **Tempo sync** (only needed when Noodle plays a take *into* the DAW, not for live playing): MIDI clock (free, built into CoreMIDI) or
  Ableton Link (Ableton's LinkKit SDK under its own licence; the GPL version can't go on the App Store). Check the LinkKit licence
  before using it.

## The main unknown: delay from finger to DAW
Noodle is a web app inside the iPhone shell. A touch goes page → `postMessage` → Swift → CoreMIDI → cable → Ableton. USB MIDI itself is
~1–2 ms. No reliable public numbers exist for the page → Swift hop (a 2016 study found some bridges caused noticeable delay). The prototype
below measures it. If it's too slow, the fallback is to handle the Play Pad's touches in Swift (a native overlay), which is more work.

## Options and trade-offs
| Option | What the user does | Build effort | Cost | Risk |
|---|---|---|---|---|
| A. Live MIDI out over cable (IDAM) | plug in, Enable once, play | small: Swift bridge + Play Pad hook | $0 | page → Swift delay; Mac only |
| B. Same over Bluetooth LE | pair in Audio MIDI Setup | small on top of A | $0 | jitter; Bluetooth permission |
| C. Play a take into the DAW in time (MIDI clock / Link) | press record in Ableton, press play in Noodle | medium | $0 (Link: check licence) | sync drift |
| D. Live hum/sing → MIDI out | sing, notes appear in the DAW | medium–large | $0 | detection needs look-ahead → delay; wrong notes in a live take |
| E. Audio into the DAW over the cable (IDAM audio) | pick the iPhone as an audio input | small–medium (if IDAM audio works) | $0 | unknown on current macOS |
| F. Desktop companion (plugin/app, Wi-Fi or USB, Windows) | install on the computer | large | Windows code signing (~$200–400/yr), Apple notarisation ($99/yr dev account, already have), plugin SDK terms | support load; out of scope for launch |

Rivals: Vochlea Dubler 2 (desktop voice-to-MIDI, ~$99–249, needs a mic; MIDI often needs editing), StudioMux (USB audio/MIDI,
mixed reliability reviews), phone controller apps (midiOS, Skym, LK, touchAble; most need a Mac bridge app, several reviews complain of
disconnects or failing to connect). Noodle's edge: no bridge app for the cable route, plus voice and touch ways to play that controllers don't have.

## Phases (proposed)
1. **Prototype (next):** answer "does the iPhone show up in Ableton, and does the delay feel OK?" See below.
2. **v1, at launch if the prototype passes:** Play Pad → MIDI out over cable. X = note (snapped to the key, as now), Y = brightness as
   MIDI CC 74 (with a choice of CC later). A "Send to computer" switch on the Play Pad, a one-screen setup guide (Enable in Audio MIDI
   Setup, arm the track), MIDI channel setting. Also Note pads, Chord pads and Drum pads (same code path, cheap once the Play Pad works).
3. **v1.1:** Bluetooth LE (option B) if the prototype's Bluetooth try feels tight enough.
4. **v1.2:** play a take into the DAW in time (C), then audio over the cable (E).
5. **Later:** live voice → MIDI (D); Windows (rtpMIDI guide or companion, F).
Launch rule: v1 ships only if it's solid. If it slips, launch without it and make it the first big update (press story).

## Prototype (built 28 Nov, in the app for everyone; details in `eval/README.md`, DAW round 1)
- Where: an instrument track → Record → Note pads, Chord pads, Drum pads or Play pad → **Send to computer** (and **Set up**).
- What it sends: notes and chords on channel 1, drums on channel 10 (General MIDI, same as the MIDI export), Play pad up = CC 74.
- Set up sheet: what the phone is connected to, cable and Bluetooth steps, a timing test (4 bars of 16ths at 120 BPM), and the delay on
  the phone (finger down → MIDI sent, median and worst of recent notes).
- Not compiled yet (no Xcode in Claude's sessions): the owner's next archive is the first build. If Xcode shows errors, paste them.
- Owner's test, cable: archive to TestFlight, install; plug the iPhone into the MacBook, Audio MIDI Setup → Window → Show MIDI Studio →
  iPhone → Enable; Ableton → Settings → Link, Tempo & MIDI → Track on for the iPhone; arm a MIDI track with an instrument. In Noodle open
  the Play pad, turn on Send to computer, play. Then Set up → Play a timing test while Ableton records.
- Then Bluetooth: Set up → Show Noodle over Bluetooth; on the Mac, Audio MIDI Setup → MIDI Studio → Bluetooth button → Connect. Same checks.
- Report: (1) did Ableton see it (cable / Bluetooth), (2) how playing feels, (3) the delay numbers in Set up, (4) a zoomed-in screenshot of
  the recorded 16ths, (5) optional: does the iPhone also show up as an audio input in Ableton over the cable.
- Pass: shows up without a bridge app; playing feels immediate; 16ths land within a few ms of each other.
- Note: the owner's phones are left out of the usage dashboard's numbers, so the owner's own test won't show there; the delay readout in
  Set up is the place to look.

## Free vs Pro
- **Send to computer (the MIDI controller) is free** (owner, 3 Dec). Ownership: this session keeps Send to computer, agreed by the owner
  and the app session on 3 Dec; before changing `beats.js` or the Swift file, say so in `sessions/clever-edison.md` first.
- Plugins of Noodle's own sounds: possibly Pro (owner, 3 Dec), see **Plugins** below.

## Owner's first real test (6 Dec): findings and next plan
Owner tried Send to computer by USB-C with Ableton (Serum 2 on a MIDI track). It works and is fun, but:
1. **The delay from playing to hearing the DAW is too long to play or record comfortably.** This is the main problem.
2. **The timing test told the owner nothing** (screenshot: the 16ths came in bunched and smeared, not on the grid). Claude's finding:
   the test itself was broken. It queued all 64 notes up front with `asyncAfter`, and Apple's timers may fire up to a tenth of the wait
   late and merge nearby timers (libdispatch: leeway = 1/10 of the delay), so notes several seconds out landed in clumps. It says
   nothing about the cable. Owner: remove it. Agreed: it goes in the redesign below.
3. **Setup steps should cover every major DAW**, not only Ableton: a picker (Ableton Live, Logic Pro, GarageBand, FL Studio, plus
   Bitwig, Reaper, Cubase, Studio One, Pro Tools; each DAW's steps checked against its manual before writing them).
4. **Send to computer doesn't belong on a Studio track.** You don't work on the same song in two places. Owner's idea: a **new tab**
   just for the MIDI controller: a scrolling grid of cards (small icon, name, one-line description), one per controller (beatbox,
   hum / sing, Play pad, Note pads, Chord pads, Drum pads, and every new one), with a menu for settings and setup steps. The Send to
   computer row comes out of the Studio's pad screens. Bottom bar: the big + moves to the far left, the tabs sit to its right.

**Where the delay can come from** (in the order a note travels)
- In the phone: the touch reaches WebKit, then Noodle's page (busy drawing the pad and running audio), then a message to the app's
  Swift code, which sends the MIDI. Every hop waits for a busy main thread. iPhone controller apps that feel tight (TouchOSC, midiOS,
  Tap, LK) handle touches in native code and send MIDI straight away; none of them goes through a web page.
- The cable (Apple's built-in iPhone-to-Mac MIDI): USB MIDI itself is about 1–2 ms; one forum report found an iPad over USB-C to a
  newer Mac laggier than an old one, so it can vary.
- In Ableton: the audio buffer (Settings → Audio → Buffer Size; Ableton shows the result as Overall Latency), the instrument's own
  latency, and monitoring. A 512-sample buffer alone adds over 20 ms in and out; 128 is usual for playing live.
- Next step to tell them apart: the owner reads two numbers (below), and Claude builds a quick **native test pad** (touches handled in
  Swift, MIDI sent at once, no web page in the way) to compare with the web Play pad on the same cable and Ableton set. If native
  feels tight, the controller tab is built natively.

**Owner's Ableton numbers (6 Dec): Buffer Size 512, Input Latency 0 ms, Output Latency 171 ms, Overall 171 ms.** That is most of the
delay, and it's on the Mac, not the phone or the cable: 512 samples is only ~11 ms, so 171 ms output almost always means the output
device is Bluetooth (AirPods, a Bluetooth speaker) or another laggy output. Fix: Ableton → Settings → Audio → Audio Output Device =
the MacBook's speakers or wired headphones, Buffer Size 128; Overall Latency should drop to roughly 5–10 ms. The phone's own part
(touch → MIDI out) is still worth measuring and shrinking, but it's small next to 171 ms.
Where the phone's number is: pad screen → Set up → bottom of the sheet, under the timing test ("Delay on this phone"), after playing a
few notes with Send to computer on. Easy to miss; it moves into the Controller tab's menu in the redesign.

**Result (owner, 6 Dec): it was the AirPods.** Off AirPods, on the MacBook speakers: "incredibly responsive". Phone's own delay
(touch → MIDI out): **10 ms typical, 40 ms at worst**. So the setup steps must say: Bluetooth headphones and speakers add a lot of
delay; play through the Mac's speakers or wired headphones, buffer 128. The phone's 10 ms is fine; the 40 ms worst cases (a busy
page) are what native code would remove.

**Owner, 6 Dec: why is Noodle still a web app in an iPhone shell; would going native fix the delay?** Claude's answer: the 171 ms
above is Ableton's output and wouldn't change. Noodle's web code is ~27,000 lines (Studio, audio engine, voice-to-MIDI, sharing) and
also runs the website; rewriting it natively is many months. The web page does cost something on the phone (touch → MIDI, measured by
"Delay on this phone"), so the plan is native where it matters: the Controller tab, and later anything else that proves slow.
A full native rewrite is a separate, bigger decision for the owner.

**Proposed: the Controller tab (to agree with the owner and the app session before building)**
- In the iPhone app only (the website can't send MIDI). Cards in a 2-wide scrolling grid; tapping one opens that controller full
  screen. A menu (top right) holds: connection (cable / Bluetooth, what's connected), setup steps with the DAW picker, MIDI channel,
  sound on the phone, and the delay readout.
- Likely built in native Swift for speed (decided by the test pad). Hum / sing and beatbox to MIDI can use NoodleKit's Swift pitch
  reader (`noodle-ios/NoodleKit`, already matches the web app). Beatbox hits can go out fast (an onset needs ~10–20 ms); sung notes
  need a little look-ahead to know the pitch (~30–50 ms), so they will always be a bit behind a tap.
- The bottom bar is the app session's file (`noodle/index.html`, `nxNav`): agree the layout with them.
- The Studio's pad screens lose the Send to computer row once the tab exists.

Sources (checked 6 Dec 2026): libdispatch `dispatch_after` leeway, https://opensource.apple.com/source/libdispatch/libdispatch-1173.0.3/man/dispatch_after.3.auto.html ;
iPad + new Mac IDAM latency report, https://forum.loopypro.com/discussion/55489/latency-problems-using-ipad-with-new-macs-and-idam ;
Ableton latency, https://help.ableton.com/hc/en-us/articles/360010545559 and https://help.ableton.com/hc/en-us/articles/209072289-How-to-reduce-latency

## Controller tab: owner's answers and what was built (6 Dec)
Owner's answers (6 Dec, by number): (1) build the controllers natively in Swift ("i really dont care about the web app right now");
(2) the tab is called **Controller**; (3) bottom bar **+ → Songs → Controller → More**; (4) all Send to DAW material comes out of the
Studio: the Controller is a separate part of the app; (5) plugins Mac first, but the controller comes first; (6) plugin framework:
Claude's pick (JUCE) unless there are serious drawbacks (Claude: none for now; its free Starter licence covers products
earning under $20k a year, above that a paid licence, for the owner to approve); (7) Pro on a computer: a **link code from the phone** (the phone app is the
main place for the account; plugins are accessories); (8) a basic plugin at launch would be nice but isn't required: **TBD for launch**,
possibly a release shortly after (ROADMAP). Copy rule (owner, 6 Dec, now in `STYLE.md`): instructions are terse and mechanical, like a
tool ("Use wired or built-in speakers for lowest latency.").

Built (6 Dec; `noodle-ios/NoodleWeb/Controller.swift`, the page side in `core.js` `ctlShow`, test `eval/daw_test.js`):
- The page shows the Controller tab only in the iPhone app. Picking it sends `{type:'controller', show:true, navH}`; the app draws its
  native screen over the page, above the bottom bar (so the bar still works). Another tab or a song hides it.
- Home: title, gear (Settings), connection line ("Not connected · Set up" or the destination names), and a 2-wide grid of cards (icon,
  name, one line). Tapping a card opens that controller full screen: ✕, name, octave − / +, gear; the screen stays awake while open.
- Controllers (touches handled in UIKit, MIDI sent in the same touch event; every finger is its own note):
  Play pad (across: the key's notes over 2 octaves, newest finger plays; up: CC 74 brightness or CC 1 mod wheel), Note pads (16 notes
  in key, bottom left up, slide between pads), Chord pads (8: the key's 7 triads plus ♭VII in major or V in minor), Drum pads (16
  General MIDI drums on channel 10), Keyboard (2 octaves), Faders (8 on CC 20–27, free in General MIDI, for MIDI mapping).
  Beatbox and Hum / sing show as "Soon" (need native hit and pitch detection).
- Settings: connection (names; cable steps; Bluetooth opens Apple's Bluetooth MIDI screen; Mac steps), latency tip, DAW picker with
  steps for Ableton Live, Logic Pro, GarageBand, FL Studio, Bitwig Studio, Studio One, Reaper, Cubase, Pro Tools; Key, Scale (8),
  Octave, Channel, Velocity; Play pad up (CC 74 / CC 1). Saved on the phone (`ctl.*` in UserDefaults).
- Removed: Send to computer on the Studio's pad screens, the timing test, the delay readout, the `midi…` bridge messages. A held note is
  counted, so two pads sharing a note don't cut each other off; closing a controller sends every note off.
- DAW steps checked 6 Dec 2026 against: PreSonus Studio One 7 KB (Settings/Preferences → External Devices → Add → New Keyboard → Receive
  From), Bitwig user guide (Settings → Controllers → Add Controller → Generic MIDI Keyboard), Image-Line FL Studio manual (MIDI Settings →
  Enable; device detected before opening FL; Rescan), Apple Logic Pro guide (Track inspector MIDI In Port; inputs automatic otherwise).
  Reaper, Cubase and Pro Tools steps are from general knowledge, not confirmed by a source: **the owner or a tester should check them**.
  Sources: https://support.presonus.com/hc/en-us/articles/29973355204237 ; https://www.bitwig.com/userguide/latest/midi_controllers ;
  https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/envsettings_midi.htm ;
  https://support.apple.com/en-al/guide/logicpro/lgcp4d568779/mac
- Not compiled here (no Xcode): checked with `swiftc -parse` only. The owner's TestFlight build is the real compile.

## Owner's review of the first Controller build (6 Dec, on the phone; no DAW test yet) and round 2
Owner's points, and what changed (`Controller.swift`):
1. **Key selection is too hidden** (in the gear menu): "the users are producers / power users, show more options upfront". Now Key,
   Scale and Channel are outlined dropdowns on the home screen and on every controller; Octave on the Play pad and Keyboard (the pads
   swipe for octaves).
2. **It should look like the Studio's pad screens** ("these options should match what a user sees when recording"). Claude had built new
   screens from scratch instead of copying the Studio's. Now they match (`beats.js` `tapPadsHTML`, `tapNotePads`, `padChords`, `xyMount`;
   `app.css` `.s2`, `.ti-pad`, `.ti-xy`): the Studio's colours, the Barlow Semi Condensed font (bundled as TTF in `NoodleWeb/Fonts`, SIL OFL),
   - Play pad: amber frame, shaded columns (every other note, each key note darker), note names along the bottom, "Brighter" label.
   - Note pads: 8 big pads (the key over one octave, C4…C5), low half on the bottom, a strip with dots between the halves; swipe for
     octaves (5 pages, as the Studio), the pads follow the finger. Chords | Notes switch on top, as in the Studio.
   - Chord pads: the Studio's 8 (the key's 7, "dim" names, one chord from outside the key with the subtle gold tint), same layout and swipe.
   - Drum pads: 8 big pads in two columns, Drums | Percussion (and swipe) for the other 8; long names shrink to fit (the "Tambourine" overflow).
3. **Keyboard**: owner: not novel, so not a selling point; fine as an extra. Sideways it's one row of 2 octaves; black keys wider.
4. **Faders**: owner didn't know what they are (question below).
5. **Beatbox, hum, sing, whistle**: when, and why not yet (answer below).
6. **Settings menu** (owner, 6 Dec): Connection (status), then How to connect: Cable, How to connect: Bluetooth; "DAW setup"; "MIDI
   settings" (Channel, Velocity) with ⓘ; Play pad (Up sends) with ⓘ, also on the Play pad screen.

Answers given to the owner (6 Dec):
- Faders: 8 sliders that each send a MIDI CC (20–27). In a DAW you MIDI-map one to any knob (filter, reverb send, volume) and move it
  from the phone, like a hardware controller's faders. Not novel either. Owner to decide: keep or remove (Owner questions below).
- Beatbox and Hum / sing: no technical blocker. Not built yet because round 1 did the touch controllers first. They need the mic read
  live in Swift: `noodle-ios/NoodleKit` already has the web app's pitch reader in Swift (YIN, 10 ms frames) and the mouth signals
  (onset strength), not yet linked into the app; plus turning them into notes live. Beatbox hits can go out in ~10–20 ms; sung or
  whistled notes need ~30–50 ms to know the pitch, so they'll always be a little behind a tap. Whistle works like hum. About one round each.

Open questions (owner):
1. Faders: keep them, or take them out?
2. Next: Beatbox and Hum / sing in the Controller? Which first?

## Round 3: Beatbox and Hum / sing / whistle (owner, 6 Dec: "let's add in the beatbox and sing / hum / whistle mode"; keep Keyboard and Faders)
Built natively (`Voice.swift` mic and screen, `VoiceCore.swift` the maths in plain Swift). The mic is read live on the audio thread and
MIDI goes out from there at once; nothing is recorded or kept.
- **Hum / sing / whistle**: Voice | Whistle switch (Voice reads 57–1000 Hz, Whistle 400–4000 Hz), Snap: To key / Off (ⓘ), Mic
  sensitivity Low / Medium / High (ⓘ), Oct, Key, Scale, Ch. Pitch by YIN as in the web app and NoodleKit (low-pass, 16 kHz, 10 ms
  frames); a note starts when a pitch holds 2 frames, changes when it moves for 3 (and by more than 0.7 semitone), ends after 40 ms of
  quiet. Velocity from loudness. The screen shows the note being sent, big, and the input level.
- **Beatbox**: a hit is 10 dB over the quietest of the last ~27 ms; its first ~16 ms is sorted: mostly below 150 Hz → Kick (36), mostly
  above 3 kHz → Hat (42), else Snare (38); General MIDI on channel 10, note off ~50 ms later. Three pads light up as hits go out. Mic
  sensitivity Low / Medium / High. First version: to tune with the owner's own hits.
- Checked on Linux with made-up sounds (`noodle-ios/VoiceCheck`, `VOICE OK`): hummed A3 → 57 about 40–45 ms after it starts; A3 then
  C4 → 57, 60; B♭3 snapped in C major → B, unsnapped → B♭; Oct +1; whistled A6 → 93 in ~25 ms; C6 → E6; quiet hiss → nothing;
  kick, hat, snare → 36, 42, 38, each ~17 ms after the hit. Real voices and mouths will differ: the owner's test decides the thresholds.
- Usage: `open beatbox`, `open hum`, `notes beatbox` / `notes hum` (count), `voice` / `whistle`. Privacy: the mic is read on the phone
  only; no sound leaves it (the privacy text already says usage counts only).
- Free (the Controller is free, owner 3 Dec).

**Owner's question (6 Dec): any benefit to a plain mic option that sends audio instead of MIDI?** Claude's answer: it's possible with
no extra setup: Apple's iPhone-to-Mac connection (the same Enable in Audio MIDI Setup) also makes the iPhone an audio input on the Mac,
and the DAW records it like any interface. Noodle would play the mic out live while the tab is open. Benefit: small for producers
(they have better mics and interfaces; a phone mic adds its own delay). Where it could matter: grabbing a quick idea or sample straight
into the DAW, and, more interesting, sending **Noodle's own sounds** as audio (play a Noodle instrument on the pads and record its sound,
not just MIDI): a no-plugin way to use Noodle's sounds in a DAW before plugins exist. Some people report no sound coming through until
replugging. Sources (6 Dec 2026): https://support.apple.com/kb/PH5176 , https://www.cultofmac.com/?p=615742 ,
https://developer.apple.com/forums/thread/115882 .

## What the DAW hears (owner's question, 3 Dec)
Right: Noodle sends only MIDI (notes, and the Play pad's up as CC 74). The DAW plays them with whatever instrument is on the track (a
synth, a sampler, a Drum Rack); Noodle's own sounds don't travel. Drums use General MIDI note numbers, so most drum kits in a DAW
line up. That's why plugins of Noodle's sounds come up next.

## Plugins of Noodle's own sounds (options, 3 Dec; nothing agreed yet)
The idea: a plugin (VST3 / AU, maybe CLAP) that plays Noodle's synths and recorded instruments inside the DAW, so what you play
from the phone sounds like it did in Noodle. Possibly Pro.

**Which sounds can move**
- Synths, drums made by Noodle, effects: Noodle's own code, so yes. But they are Web Audio graphs (oscillators, filters, wave shapers,
  delays in `instruments.js`, ~2,500 lines), so each sound is rewritten in C++ and checked against the app (render the same notes
  in both, compare). Web Audio's filter maths is published, so they can match closely.
- Wavetable sounds (Glass, Chip, Theremin…): AKWF waves, CC0: yes.
- Recorded instruments: the CC0 ones (strings, marimba, flute, horns, trumpet, clarinet, xylophone, glockenspiel, guitars, basses,
  Rock and Brushes kits) yes. **Piano (Salamander) and E-piano (Greg Sullivan) are CC BY 3.0, not CC0**: allowed in a paid plugin
  with a credit in the plugin's About. The plugin can use the libraries' original recordings (better than the app's trimmed MP3s).
- Can't move as they are: "Your voice" sounds, Vocoder and Talkbox (made from the user's own singing on the phone). Later maybe:
  the app exports a voice instrument file that the plugin loads.

**How to build it**
| Way | What it is | Licence / cost | Fit |
|---|---|---|---|
| JUCE 8 | the most used C++ plugin framework; VST3, AU, AUv3, (CLAP with an add-on); UI can be a web view, so Noodle's look and CSS carry over | AGPLv3, or the free Starter licence while products made with it earn under $20k a year; then Indie (forum figures: $800 once or $40/month, up to $300k). Check juce.com before signing up | Claude's pick: most examples and docs, fastest to a good result |
| iPlug2 | smaller C++ framework; VST3, AU, AUv3, CLAP, WAM | zlib-style, free forever | good if the JUCE licence ever matters; less polish and fewer examples |
| No plugin: sound packs | Noodle's instruments as files for free samplers (SFZ for sforzando, Decent Sampler) and Ableton presets | free | days of work, Mac and Windows; but synths lose their behaviour (glides, filters only roughly via CC 74) and files can't be Pro-locked |
The VST3 SDK is MIT-licensed since 3.8 (Oct 2025), so free in any of these. AU is Apple's, free.

**Mac and Windows**
- Mac first: the owner has a MacBook and the Apple Developer account (signing and notarising plugins is included, no extra cost).
  Ableton supports AU, AUv3 (since 11.2) and VST3; Logic needs AU.
- Windows later: VST3 only. Needs a Windows PC or a Windows virtual machine on the Mac to test (Parallels, about $100 a year, or a
  cheap PC), and code signing (Microsoft Artifact Signing, $9.99 a month; still shows SmartScreen warnings until downloads build trust).
  Both need the owner's approval.
- Claude can build and test the sound code on Linux in its sessions (JUCE builds Linux VST3s), so most work doesn't need the Mac; the
  owner builds the Mac version and tries it in Ableton.

**How Pro would be checked on a computer**
| Way | How | Trade-off |
|---|---|---|
| A. Link code from the phone (Claude's pick) | Noodle Pro on the phone shows a code; the takes service checks the App Store purchase (Apple's signed transaction) and returns a signed licence; the plugin checks the signature offline | Mac and Windows; one purchase; needs a small takes-service part (keen-bardeen's folder) and an App Store Server API key (free, owner makes it in App Store Connect) |
| B. Mac App Store, universal purchase | the plugin ships as an AUv3 inside a Mac app with the same App Store record as Noodle, so Apple's StoreKit sees Pro on the Mac too | no server, Apple handles it; Mac only, AUv3 only (no VST3), and universal purchase can't be undone once both are approved |
| C. A separate desktop sale (Gumroad, Paddle…) | buy again on the computer | simple, but people pay twice and the store takes 5–10%; not recommended |
Any check can be cracked; the aim is to keep honest people honest, not to fight piracy.

**Effort (rough; Claude's session time unless said)**
- Prototype: one synth (Saw lead) and one recorded instrument (E-piano), Mac AU + VST3, plain UI. About 1–2 weeks of sessions;
  owner about 2 hours (build, try in Ableton). Answers: does a C++ port sound the same as the app, and is it worth it.
- Mac v1: all synths, CC0 and CC BY instruments, Noodle's drum kits, a small UI in Noodle's style, installer, Pro check A:
  about 6–10 weeks of sessions; owner a few hours a week testing.
- Windows: about 2–3 more weeks, plus the costs above.

**Sources (checked 3 Dec 2026)**
- JUCE 8 licence tiers (forum, the EULA itself wasn't reachable): https://forum.juce.com/t/revenue-limits-for-juce-tiers/61058 and
  https://forum.juce.com/t/important-changes-to-the-juce-end-user-licence-agreement-for-juce-8/61265
- VST3 SDK under MIT since 3.8: https://steinbergmedia.github.io/vst3_dev_portal/pages/VST+3+Licensing/VST3+License
- iPlug2 (licence, formats): https://github.com/iPlug2/iPlug2
- Ableton supported plug-in formats (AUv3 since 11.2): https://help.ableton.com/hc/en-us/articles/5937501570460
- Windows signing (Artifact Signing, SmartScreen): https://learn.microsoft.com/windows/apps/package-and-deploy/code-signing-options and
  https://moonbase.sh/articles/code-signing-audio-plugins-in-2025-a-round-up/
- Universal purchase between iOS and macOS apps: https://developer.apple.com/forums/thread/751188
- Sample licences: `noodle/samples/CREDITS.md`

## Analytics (agreed 28 Nov: "the more the merrier"; Controller labels since 6 Dec)
- Since 6 Dec (Controller tab): event `daw` with `open` (tab shown), `open <kind>` (a controller opened: xy, notes, chords, drums, keys,
  faders), `notes <kind>` (value: notes sent while it was open), `setup <daw>` (DAW picked in Settings), `bluetooth`, `connected cable` /
  `connected other` (value: how many). The app sends them through the page's `window.noodleDaw`, so the usage-stats switch applies.
  No device names, no notes played. Older labels below were the prototype's.
- One event, `daw`, with a label: `on` / `off`, `setup`, `bluetooth`, `timing test`, `connected cable` / `connected other` (value: how
  many destinations), `notes <pad kind>` (value: notes sent while the pad screen was open), `delay ms` / `delay ms worst`,
  `phone sound on` / `off`. No device or computer names, no notes played.
- Counted only after the takes service is deployed with `daw` in `EVENTS` (owner, by hand). Privacy page and App Store privacy text
  updated; Product Interaction is already declared. Bluetooth adds a permission prompt text, not data sent.

## Action items
- [x] Owner: OK to build the prototype, fully on in TestFlight (28 Nov).
- [x] Claude: build the prototype (28 Nov).
- [ ] Owner: archive a TestFlight build; paste any Xcode errors.
- [ ] Owner: run the prototype test (cable, then Bluetooth) and report the five results.
- [x] Owner: Free or Pro: Send to computer is free (3 Dec).
- [x] Takes service deployed with `daw` (keen-bardeen, by 2 Dec).
- [x] Owner: answer the plugin and Controller questions (6 Dec, above).
- [x] Owner: the delay numbers (6 Dec: AirPods; phone 10 ms typical, 40 ms worst).
- [x] Claude: the Controller tab, native (6 Dec). Skipped the separate test pad: the owner chose native outright.
- [x] `PRO.md`: the Controller is free (moved to the Free list 6 Dec, with the owner's 3 Dec answer).
- [ ] **Owner**: TestFlight build; paste any Xcode errors; try each controller in Ableton (cable, then Bluetooth).
- [ ] **Owner** or a tester: check the Reaper, Cubase and Pro Tools steps in Settings (not confirmed by a source).
- [ ] Claude: Beatbox and Hum / sing in the Controller (native).
- [ ] Claude: plugin (Mac first, JUCE), after the controller is solid; TBD for launch (ROADMAP).
- [ ] Claude: check the LinkKit licence text before phase C.
- [ ] Claude: add v1 to `ROADMAP.md` once the prototype passes.

## Sources (checked 28 Nov 2026)
- iPhone MIDI over USB, Enable step: https://pounding.systems/blog/iphone-midi-usb-audio-midi-setup
- iOS audio and MIDI in Live (IDAM): https://patches.zone/ios-audio-and-midi-in-ableton-live
- Ableton, audio over USB from iOS: https://help.ableton.com/hc/en-us/articles/209073129
- Apple, Bluetooth MIDI peripheral: https://developer.apple.com/documentation/coreaudiokit/cabtmidilocalperipheralviewcontroller
- Bluetooth MIDI timing: https://www.cme-pro.com/the-truth-about-bluetooth-midi/
- Windows MIDI status: https://devblogs.microsoft.com/windows-music-dev/windows-midi-services-rollout-known-issues-and-workarounds
- LinkKit licence: https://ableton.github.io/linkkit and https://www.ableton.com/en/link/sdk/license-request/
- WKWebView bridge delay study: https://core.ac.uk/download/78561467.pdf
- Controller apps: App Store listings for midiOS, Skym, LK, touchAble Pro; StudioMux
- Dubler 2 review: https://musictech.net/reviews/software-instruments/vochlea-dubler-2-review/
