# Noodle brand guidelines

Read this before writing anything people outside the team will see about Noodle: web pages, the App Store listing, link previews,
social posts, emails, in-app marketing copy. How the app itself names things is in `STYLE.md`; the marketing plan is in `GROWTH.md`.

## What Noodle is (owner, 3 Dec 2026)
**Noodle reimagines making music for the phone.** The goal: make it as easy as possible to get a musical idea out of your head and
into a real song. Noodle does that with things only a phone can do, and keeps adding new ones:
- your voice: sing, hum or beatbox a part;
- the touchscreen: the Play pad (slide for notes, up for brighter), note, chord and drum pads;
- your finger on the notes: draw a melody or chords straight into the editor;
- and more to come (sending what you play to a computer, new pad styles and effects).

**Noodle is not "a humming app."** Humming is one way in, not the product. Never lead with it, never describe Noodle as
humming-to-MIDI or hum-to-song, and don't make it the headline, the title or the first example (owner, 3 Dec: "Do NOT anchor to the
humming thing"). When listing the ways in, give several, with touch alongside voice.

## The standard description (owner, 3 Dec)
> Noodle reimagines making music with your phone. Sing, tap, draw, beatbox, hum, swipe and more to get musical ideas out of your head and into the world.

Use it (or a close variant) for search descriptions, link previews and short bios.

## Say
- The promise: **get the song in your head out**, in seconds, on your phone. Drafts to try: "Make the song in your head." /
  "Your idea, not a prompt." / "Music making, reimagined for your phone."
- What you make is yours: Noodle turns *your* idea into music; it doesn't invent the song for you.
- Plain facts that help: free to start, no account, no ads, one-time Pro.
- Concrete over abstract: "slide across the Play pad to play a melody" beats "intuitive creative tools".

## Don't
- Don't call it a humming app, voice-to-MIDI or hum-to-song (see above).
- Don't call it AI or say "AI music" (many musicians dislike it, and some communities ban it; `GROWTH.md`).
- No hype words or AI-sounding copy ("unleash", "seamless", "revolutionary", "effortlessly"); the tone is plain and friendly, like `STYLE.md`.
- Don't promise features that aren't built.
- **Don't name specific features in lasting copy** (search descriptions, the store description, page headlines): "sing, tap, draw,
  swipe" ages well; "the Play pad" doesn't, because many new ways in are planned before launch (owner, 3 Dec). Feature names belong
  in feature lists, help and release notes.

## Names
- **Noodle**, a music app by **Tuttii** ("Noodle by Tuttii"). The company is Tuttii Inc.; the public site is tuttii.app (Noodle's page:
  tuttii.app/noodle); song and invite links will be on noodle.tuttii.app.
- Feature names as the app shows them: Play pad, Drum pads, Note pads, Chord pads, Finish song, Controller (the tab that plays your DAW from the phone; was "Send to computer" until 6 Dec), Noodle Pro.

## Where the copy lives (update all of it when the message changes)
- Webflow: tuttii.app/noodle (page title, description, sharing preview, page text). Owner: Noodle app feedback.
- The web app's description and link preview: `noodle/index.html`. Owner: Noodle app feedback.
- Song-link and invite pages (`noodle-api/src/index.js`). Owner: Noodle security review.
- App Store listing draft: `noodle-ios/APP_STORE_LISTING.md`. To be rewritten from this guide by the App Store session the owner plans
  (it still leads with humming, 3 Dec).
- Marketing plan and posts: `noodle/GROWTH.md`. Owner: Noodle launch marketing plan (its line "Hum → song stays the hook in demos and
  the store page" conflicts with the owner's 3 Dec rule above).
