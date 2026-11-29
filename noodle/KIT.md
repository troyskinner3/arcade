# The drum kit and beatboxing

Your kit (`S.kit.slots`, `defaultKit` in `js/core.js`): the drums a song uses, played by the Drum pads, the drum editor and the beatbox
reader (`js/reader.js`: taught examples per drum, else rules; `crashRule` for the crash). Drum sounds: `SOUNDS` in `js/core.js`, made in
`drumHit` (`js/instruments.js`), the Rock and Brushes kits from recordings (`samples/rockkit`, `samples/brushkit`).

## Open hat (owner, 28-29 Nov; batch, not built yet)
Owner: add an open hi-hat to the kit; try to tell it from the crash when beatboxing, and at least have it on the Drum pads and in the
drum editor.
- Already there: the Open hi-hat sound (synth, and recorded in the Rock and Brushes kits), the closed hat cutting it off, MIDI note 46,
  some built-in beats use it. Missing: a slot in the default kit; the beatbox reader.
- Plan (proposed): add it to every kit after the closed hat (as the crash was, `kitMigrate`); beatbox rule: a held bright "tsss" (no hard
  start, very bright) = open hat, "k" then a darker "shhh" = crash ("sh" sits well below "s"); taught examples win over the rule.

### Questions sent to the owner (29 Nov)
1. Add Open hat to every kit (new and existing songs) after the closed hat?
2. Beatbox it as "tsss" (held s), vs "ts" (closed hat) and "k-shhh" (crash)?
3. When unsure between open hat and crash: pick open hat (Claude's suggestion), crash, or closed hat?
4. Owner to record one beatbox take with Share my takes on: about 10 each of closed hat, open hat and crash, to tune and test the reader.
5. Free, like every kit drum? (Claude: yes)
