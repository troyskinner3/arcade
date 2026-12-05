'use strict';
/* ---- Beats to start from: drums, bass and chords (plus a few effects), made with Noodle's own sounds, so every part can be edited like one you
   recorded. Tapping a beat plays it in your song (a try: nothing is saved); "Use this beat" keeps it. With nothing recorded yet, the song takes
   the beat's tempo and key; otherwise the beat follows your song's key and tempo. One beat per style is free; the rest are Pro (tried by free users).
   Drums: one character per 16th step ("x" hit, "o" soft, "-" rest), one or two bars. Chords: a scale degree per bar (0 = home). Bass: a rhythm per
   bar on each chord's root ("x" new note, "=" hold it). ---- */
const BEATS = [
  {
    id: 'trap1',
    name: 'Night Drive',
    style: 'Trap',
    bpm: 140,
    tonic: 9,
    scale: 'minor',
    swing: 0,
    kit: '808',
    prog: [0, 5, 2, 6],
    drums: {
      kick: 'x------x--x-----x-----x-x-------',
      snare: '--------x---------------x-------',
      hat: 'x-x-x-x-x-xxx-x-x-x-x-x-xxxxx-x-',
      openhat: '---------------x---------------x',
    },
    bass: { sound: '808 glide', rhythm: 'x======x==x=====', oct: 36 },
    chords: { inst: 'pad', sound: 'Warm pad', type: 'triad', vol: 52 },
    extra: { inst: 'arp', sound: 'Bell', type: 'triad', vol: 44 },
    master: { drive: 25, punch: 65, rev: 40 },
  },
  {
    id: 'trap2',
    name: 'Glacier',
    style: 'Trap',
    pro: true,
    bpm: 145,
    tonic: 5,
    scale: 'minor',
    swing: 0,
    kit: '808',
    prog: [0, 3, 5, 4],
    drums: {
      kick: 'x-----x---x-----x-----x--x-x----',
      snare: '--------x---------------x-------',
      hat: 'x-x-x-xxx-x-x-x-x-x-x-x-x-xxxx-x',
      clap: '--------x---------------x-------',
    },
    bass: { sound: '808 glide', rhythm: 'x=====x===x=====', oct: 36 },
    chords: { inst: 'keys', sound: 'Glass', type: 'seventh', vol: 50, tfx: { echo: 45 } },
    master: { drive: 25, punch: 65, rev: 45 },
    fx: { k: 'washout', bar: 3 },
  },
  {
    id: 'boom1',
    name: 'Dusty Steps',
    style: 'Boom bap',
    bpm: 90,
    tonic: 2,
    scale: 'minor',
    swing: 30,
    kit: 'Punchy',
    prog: [0, 5, 3, 4],
    drums: { kick: 'x-----x-x-------x-----x---x-----', snare: '----x-------x-------x-------x-o-', hat: 'x-o-x-o-x-o-x-o-x-o-x-o-x-o-x-oo' },
    bass: { sound: 'Sub', rhythm: 'x=====x=x=======', oct: 38 },
    chords: { inst: 'keys', sound: 'E-piano', type: 'seventh', vol: 56, rhythm: 'x=======----x===', send: 30 },
    master: { drive: 35, punch: 55, rev: 30 },
  },
  {
    id: 'boom2',
    name: 'Corner Store',
    style: 'Boom bap',
    pro: true,
    bpm: 88,
    tonic: 0,
    scale: 'minor',
    swing: 28,
    kit: 'Rock',
    prog: [0, 0, 5, 4],
    drums: { kick: 'x--x--x-x-------x--x----x-x-----', snare: '----x-------x-------x-------x---', hat: 'x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-' },
    bass: { sound: 'Rock bass', rhythm: 'x==x==x=x=======', oct: 36 },
    chords: { inst: 'keys', sound: 'Piano', type: 'seventh', vol: 54, rhythm: 'x===----x=--x===', tfx: { drive: 30 } },
    master: { drive: 40, punch: 60, rev: 25 },
  },
  {
    id: 'lofi1',
    name: 'Rainy Window',
    style: 'Lo-fi',
    bpm: 78,
    tonic: 3,
    scale: 'major',
    swing: 45,
    kit: 'Lo-fi',
    prog: [0, 5, 1, 4],
    drums: { kick: 'x-------x-x-----x-------x-----x-', snare: '----x-------x-------x-------x---', hat: 'x-o-x-o-x-o-x-o-x-o-x-o-x-o-xoo-' },
    bass: { sound: 'Sub', rhythm: 'x=======x=====x=', oct: 39 },
    chords: { inst: 'keys', sound: 'E-piano', type: 'seventh', vol: 58, send: 45 },
    master: { drive: 20, punch: 40, rev: 60 },
    fx: { k: 'lp', bar: 0 },
  },
  {
    id: 'lofi2',
    name: 'Slow Steam',
    style: 'Lo-fi',
    pro: true,
    bpm: 84,
    tonic: 2,
    scale: 'minor',
    swing: 55,
    kit: 'Lo-fi',
    prog: [0, 5, 3, 6] /* round 30 (owner): a swung hip-hop lo-fi on dotted eighths, in place of the old one */,
    drums: { kick: 'x--x----x-x-----x--x------x-----', snare: '----x-------x-------x-------x---', hat: 'x-x-x-x-x-x-x-x-x-x-x-x-x-x-xox-' },
    bass: { sound: 'Sub', rhythm: 'x==x====x=x=====', oct: 38 },
    chords: { inst: 'keys', sound: 'E-piano', type: 'seventh', vol: 54, rhythm: 'x==x==x=========', send: 45, tfx: { chorus: 30 } },
    master: { drive: 30, punch: 50, rev: 50 },
    fx: { k: 'lp', bar: 0 },
  },
  {
    id: 'drill1',
    name: 'Night Bus',
    style: 'Drill',
    bpm: 142,
    tonic: 7,
    scale: 'minor',
    swing: 0,
    kit: '808',
    prog: [0, 5, 6, 4],
    drums: { kick: 'x------x---x------x---x---x-----', snare: '--------x---------------x---o---', hat: 'x--x--x-x--x--x-x--x--x-x-x-x--x' },
    bass: { sound: '808 glide', rhythm: 'x======x===x====', oct: 31 },
    chords: { inst: 'pad', sound: 'Choir', type: 'triad', vol: 50 },
    master: { drive: 30, punch: 65, rev: 45 },
  },
  {
    id: 'drill2',
    name: 'Cold Front',
    style: 'Drill',
    pro: true,
    bpm: 144,
    tonic: 1,
    scale: 'minor',
    swing: 0,
    kit: '808',
    prog: [0, 3, 5, 6],
    drums: { kick: 'x------x--x-------x----x--x-----', snare: '--------x---------------x-o-----', hat: 'x--x--x-x-xx-x-x--x--x-x-x-xx-x-' },
    bass: { sound: 'Reese', rhythm: 'x======x==x=====', oct: 37 },
    chords: { inst: 'pad', sound: 'Strings', type: 'triad', vol: 52, tfx: { echo: 35 } },
    master: { drive: 30, punch: 60, rev: 50 },
    fx: { k: 'phaser', bar: 3 },
  },
  {
    id: 'pop1',
    name: 'Sunny Side',
    style: 'Pop',
    bpm: 112,
    tonic: 0,
    scale: 'major',
    swing: 0,
    kit: 'Punchy',
    prog: [0, 4, 5, 3],
    drums: { kick: 'x---x---x---x---', snare: '----x-------x---', clap: '----x-------x---', hat: 'x-x-x-x-x-x-x-x-' },
    bass: { sound: 'Synth bass', rhythm: 'x=x=x=x=x=x=x=x=', oct: 36 },
    chords: { inst: 'keys', sound: 'Piano', type: 'triad', vol: 56, rhythm: 'x===x===x===x===' },
    extra: { inst: 'pad', sound: 'Warm pad', type: 'triad', vol: 38 },
    master: { drive: 20, punch: 60, rev: 45 },
    fx: { k: 'hp', bar: 3 },
  },
  {
    id: 'pop2',
    name: 'Weekend',
    style: 'Pop',
    pro: true,
    bpm: 118,
    tonic: 7,
    scale: 'major',
    swing: 0,
    kit: 'Punchy',
    prog: [0, 5, 3, 4],
    drums: { kick: 'x---x---x---x---', snare: '----x-------x---', clap: '----x-------x---', hat: 'xox-xox-xox-xoxx' },
    bass: { sound: 'Synth bass', rhythm: 'x=-xx=-xx=-xx=x=', oct: 31 },
    chords: { inst: 'keys', sound: 'Supersaw', type: 'triad', vol: 48, rhythm: 'x=-x=-x=--x=-x=-', tfx: { chorus: 35 } },
    extra: { inst: 'pad', sound: 'Strings', type: 'triad', vol: 40 },
    master: { drive: 25, punch: 65, rev: 45 },
  },
  {
    id: 'rnb1',
    name: 'Velvet',
    style: 'R&B',
    bpm: 92,
    tonic: 5,
    scale: 'minor',
    swing: 20,
    kit: 'Punchy',
    prog: [0, 3, 6, 2],
    drums: {
      kick: 'x------x--x-----x-----x---x-----',
      snare: '----x-------x-------x-------x---',
      clap: '----x-------x-------x-------x---',
      hat: 'x-xxx-x-x-xxx-x-x-xxx-x-x-xxx-x-',
    },
    bass: { sound: 'Sub', rhythm: 'x=====x===x=====', oct: 41 },
    chords: { inst: 'keys', sound: 'E-piano', type: 'ninth', vol: 56, send: 40 },
    master: { drive: 15, punch: 50, rev: 55 },
  },
  {
    id: 'rnb2',
    name: 'Silk',
    style: 'R&B',
    pro: true,
    bpm: 88,
    tonic: 10,
    scale: 'minor',
    swing: 25,
    kit: 'Punchy',
    prog: [0, 5, 3, 4],
    drums: {
      kick: 'x------x--x-----x-----x--x--x---',
      snare: '----x-------x-------x-------x---',
      clap: '----x-------x-------x-------x---',
      hat: 'x-xxx-x-x-xxx-xxx-xxx-x-x-xxx-x-',
    },
    bass: { sound: 'Sub', rhythm: 'x==x==x===x=====', oct: 34 },
    chords: { inst: 'keys', sound: 'E-piano', type: 'ninth', vol: 54, send: 40 },
    extra: { inst: 'pad', sound: 'Chorus pad', type: 'triad', vol: 36 },
    master: { drive: 15, punch: 50, rev: 55 },
  },
  {
    id: 'regg1',
    name: 'Dembow Nights',
    style: 'Reggaeton',
    bpm: 95,
    tonic: 9,
    scale: 'minor',
    swing: 0,
    kit: '808',
    prog: [0, 5, 2, 6],
    drums: {
      kick: 'x---x---x---x---',
      snare: '---x--x----x--x-',
      clap: '---x--x----x--x-',
      hat: 'x-x-x-x-x-x-x-x-',
    } /* the dembow: snare on the 4th and 7th 16ths of each half bar */,
    bass: { sound: 'Pluck', rhythm: 'x--x----x--x----', oct: 33 },
    chords: {
      inst: 'keys',
      sound: 'Stab',
      type: 'triad',
      vol: 46,
      rhythm: '---x--x----x--x-',
    } /* a plucky bass on dotted eighths, room between notes (owner, 27 Nov) */,
    master: { drive: 25, punch: 65, rev: 35 },
  },
  {
    id: 'regg2',
    name: 'Neon Dembow',
    style: 'Reggaeton',
    pro: true,
    bpm: 98,
    tonic: 1,
    scale: 'minor',
    swing: 0,
    kit: 'EDM',
    prog: [0, 3, 5, 4],
    drums: { kick: 'x---x---x---x---', snare: '---x--x----x--xx', hat: '--x---x---x---x-', clap: '------x-------x-' },
    bass: { sound: 'Synth bass', rhythm: 'x-x--x----x--x--', oct: 37 },
    chords: { inst: 'pad', sound: 'Pump pad', type: 'triad', vol: 44 },
    extra: { inst: 'arp', sound: 'Pluck', type: 'triad', vol: 38 },
    master: { drive: 30, punch: 65, rev: 40 },
  },
];
const beatPro = (b) => !!b.pro && !isPro();
/* the beat's tracks, in a key (tonic, scale): 4 bars of chords, bass and drums, looping through the song */
function beatTracks(b, tonic, scale) {
  const par = PARENT[scale] || scale,
    set = SCALES[par] && SCALES[par].length === 7 ? SCALES[par] : SCALES[b.scale],
    root = (d) => tonic + set[d % 7],
    out = [],
    id = () => S.nextId++;
  const pat = (p, len) => {
    const r = [];
    for (let s = 0; s < len; s++) {
      const ch = p[s % p.length];
      if (ch === 'x' || ch === 'o') r.push({ s, ch });
    }
    return r;
  };
  const drumLen = Math.max(...Object.values(b.drums).map((p) => p.length)),
    hits = [];
  for (const [d, p] of Object.entries(b.drums))
    for (const { s, ch } of pat(p, drumLen))
      hits.push({ s, d: (S.kit.slots.find((x) => x.sound === d) || { id: d }).id, v: ch === 'o' ? 0.5 : d === 'hat' ? 0.7 : 0.95 });
  out.push(
    mkTrack('kit', {
      id: id(),
      len: drumLen / 16,
      sound: b.kit,
      hits: hits.sort((a, c) => a.s - c.s),
      fill: 4,
      vol: b.kitVol || 80,
      name: 'Drums',
    }),
  );
  const rhythmNotes = (rh, p) => {
    const n = [];
    for (let bar = 0; bar < 4; bar++) {
      const r = root(b.prog[bar]);
      let cur = null;
      for (let s = 0; s < 16; s++) {
        const ch = rh[s];
        if (ch === 'x') {
          cur = { s: bar * 16 + s, l: 1, p: p(r), v: 0.85 };
          n.push(cur);
        } else if (ch === '=' && cur) cur.l++;
        else cur = null;
      }
    }
    return n;
  };
  const bass = b.bass;
  out.push(
    mkTrack('bass', {
      id: id(),
      off: 0,
      len: 4,
      rep: true,
      lenSet: true,
      sound: bass.sound,
      vol: 74,
      name: 'Bass',
      notes: rhythmNotes(bass.rhythm, (r) => bass.oct + ((((r - bass.oct) % 12) + 12) % 12)),
    }),
  );
  for (const c of [b.chords, b.extra].filter(Boolean)) {
    const notes = c.rhythm
      ? rhythmNotes(c.rhythm, (r) => 48 + (((r % 12) + 12) % 12))
      : b.prog.map((d, bar) => ({ s: bar * 16, l: 16, p: 48 + (((root(d) % 12) + 12) % 12), v: 0.75 }));
    const t = mkTrack(c.inst, {
      id: id(),
      off: 0,
      len: 4,
      rep: true,
      lenSet: true,
      sound: c.sound,
      vol: c.vol || 55,
      send: c.send ?? 30,
      chordType: c.type || 'triad',
      name: c === b.chords ? 'Chords' : 'Pad',
      notes: notes.map((n) => ({ ...n, x: true })),
    });
    if (c.tfx) t.tfx = { ...c.tfx };
    out.push(t);
  }
  if (b.fx) {
    const f = mkTrack('mix', { id: id(), off: b.fx.bar * 16, len: 1, rep: false, lenSet: true });
    f.mfx = { k: b.fx.k, curve: null, params: {} };
    out.push(f);
  }
  return out;
}
/* try a beat in this song: tracks only for the try (never saved); a song with nothing in it takes the beat's tempo, key and feel */
function beatTry(b) {
  pvEnd(true);
  const fresh = !S.tracks.some((t) => !t.guide && hasContent(t)),
    K = currentKey();
  if (fresh) {
    S._pvOrig = { bpm: S.bpm, key: S.key, scale: S.scale, swing: S.swing, bars: S.bars, master: copyJ(S.master) };
    S.bpm = b.bpm;
    S.key = String(b.tonic);
    S.scale = b.scale;
    S.swing = b.swing;
    S.bars = Math.max(8, S.bars);
    S.master = Object.assign({}, S.master, b.master);
    keyCache = null;
  }
  const tonic = fresh || K.none ? b.tonic : K.tonic,
    scale = fresh || K.none ? b.scale : K.scale;
  const ts = beatTracks(b, tonic, scale);
  ts.forEach((t) => {
    t._pvTemp = true;
    t._dirty = true;
  });
  S.tracks.push(...ts);
  ts.forEach((t) => {
    try {
      autoOct(t);
    } catch (e) {}
  });
  keyCache = null;
  S.tracks.forEach((t) => (t._dirty = true));
  warmSounds();
  renderTracks();
  const hear = ts.find((t) => t.name === 'Chords') || ts[0];
  if (beatPro(b)) pvOpen(b.name + ' (Pro beat)', hear);
  else {
    if (!proPv) proPv = { labels: [] };
    pvPlay(hear);
  }
  return ts;
} /* only a Pro beat is named in the "is Pro" note (a free one was, when the sheet closed) */
/* keep it */
function beatUse() {
  S.tracks.forEach((t) => {
    delete t._pvTemp;
  });
  delete S._pvOrig;
  const p = proPv;
  proPv = null;
  if (p && p.started != null) {
    s2.sec = p.sec;
    s2.loop = p.loop;
  }
  keyCache = null;
  save();
  renderTracks();
  scheduleRender();
}
function beatSheet() {
  let cur = null;
  const styles = [...new Set(BEATS.map((b) => b.style))];
  const draw = () => {
    nxSheet(`<h2>Beats</h2><p style="color:var(--muted);font-size:14px;margin:-4px 0 10px">Tap one to hear it.</p>
    ${styles
      .map(
        (st) =>
          `<div class="s2-sg">${nxEsc(st)}</div><div class="bt-grid">${BEATS.filter((b) => b.style === st)
            .map(
              (b) =>
                `<button class="bt" data-beat="${b.id}" aria-pressed="${cur === b.id}"><b>${nxEsc(b.name)}</b><small>${b.bpm} BPM</small>${b.pro && !isPro() ? PRO_LOCK : ''}</button>`,
            )
            .join('')}</div>`,
      )
      .join('')}
    ${cur ? `<div class="pro-foot">${beatPro(BEATS.find((b) => b.id === cur)) ? pvLine('Previewing ' + BEATS.find((b) => b.id === cur).name) : ''}<button class="nx-primary" id="btUse">${beatPro(BEATS.find((b) => b.id === cur)) ? 'Get Pro to use this beat' : 'Use this beat'}</button></div>` : ''}`);
  }; /* once a beat is picked, the next step is pinned to the bottom (owner, 26 Nov) */
  draw();
  $('nxSheet').onclick = (e) => {
    let x;
    if (e.target.closest('[data-a="pvpro"]')) {
      proSheet();
      return;
    }
    if ((x = e.target.closest('[data-beat]'))) {
      const b = BEATS.find((y) => y.id === x.dataset.beat);
      cur = b.id;
      beatTry(b);
      const sc = $('nxSheet').scrollTop;
      draw();
      $('nxSheet').scrollTop = sc;
      return;
    }
    if (e.target.closest('#btUse') && cur) {
      const b = BEATS.find((y) => y.id === cur);
      if (beatPro(b)) {
        proSheet(b.name + ' and the other Pro beats are part of Noodle Pro.');
        return;
      }
      beatUse();
      nxClose();
      toast(`${b.name} is in your song. Tap record to rap or sing over it, or tap a track to change its sound.`, 6000);
    }
  };
}
/* ---- Finish song (owner, Nov 2026; free): one tap fills in what a song is missing, so it has at least drums, bass, chords (keys or pad),
   a melody (lead, arp or vocals), transitions and a mix effect. Built from a free beat's patterns and sounds, in the song's key and tempo,
   following its own melody when there is one (chords come from the melody, the bass from the chords, an arp plays the chords when there's no
   melody). Every new part is an ordinary part (edit it, change its sound, delete it); one Undo takes them all out; tapping again after
   Undo gives a different combination. ---- */
function songRoles() {
  const real = S.tracks.filter((t) => !t.guide && !t._pvTemp && hasContent(t)),
    has = (f) => real.some(f);
  return {
    any: real.length > 0,
    drums: has((t) => /drum/.test(INST[t.inst].kind)),
    bass: has((t) => t.inst === 'bass'),
    chords: has((t) => t.inst === 'keys' || t.inst === 'pad'),
    melody: has((t) => t.inst === 'lead' || t.inst === 'arp' || (t.inst === 'vox' && t.va != null)),
    fx: has((t) => t.inst === 'fx'),
    mix: has((t) => t.inst === 'mix'),
  };
}
const finishMissing = () => {
  const r = songRoles();
  return r.any ? ['drums', 'bass', 'chords', 'melody', 'fx', 'mix'].filter((k) => !r[k]) : [];
};
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
/* Finish song, round 29 (owner, 26 Nov): it works on the song's real length and its sections. The length is where your own parts end; a song
   shorter than 8 bars grows to 8 (your parts repeat; the second half lifts), empty bars after your parts are never filled. Sections come
   from the Sections row (their types: Intro, Verse, Pre-chorus, Chorus, Drop, Bridge, Solo, Breakdown, Outro), else they're worked out from
   where parts start and stop (and marked there). Each section is filled for its job: energy decides the drums (sparse to full, a fill into
   a chorus), the chords (progressions and harmonic rhythm learned per genre and section type: genre.json), the comping and bass rhythm
   (plain or syncopated: GROOVES), and whether there's a lead (the hook is in the chorus; the same one each time). Transitions go where
   sections change, the mix effect on a real moment. Your own parts are never changed. One Undo takes it all out. */
let GEN = null,
  genLoad = null;
function loadGenre() {
  return (
    genLoad ||
    (genLoad = fetch(new URL('genre.json', location.href))
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        GEN = j;
        return j;
      })
      .catch(() => {
        genLoad = null;
        return null;
      }))
  );
}
const SEC_ROLE = {
  Intro: { k: 'intro', e: 0.3 },
  Verse: { k: 'verse', e: 0.55 },
  'Pre-chorus': { k: 'pre', e: 0.7 },
  Chorus: { k: 'chorus', e: 1 },
  Drop: { k: 'chorus', e: 1 },
  Bridge: { k: 'bridge', e: 0.6 },
  Solo: { k: 'solo', e: 0.8 },
  Breakdown: { k: 'bridge', e: 0.25 },
  Outro: { k: 'outro', e: 0.35 },
};
const STYLE_GENRE = {
  Trap: 'hiphop',
  Drill: 'hiphop',
  'Boom bap': 'hiphop',
  'Lo-fi': 'hiphop',
  Pop: 'pop',
  'R&B': 'rnb',
  Reggaeton: 'latin',
};
const GENRE_DRUMS = { hiphop: 'hiphop', pop: 'pop', rnb: 'funk', latin: 'latin', rock: 'rock', country: 'country', electronic: 'pop' };
/* livelier rhythms (round 29, owner: "a little more lively and less computer generated"): syncopated 1-bar patterns used next to the learned
   ones (which come mostly from hymns and folk tunes, so they sit on the beat). Steps of a 16-step bar. */
const GROOVES = {
  comp: [
    [0, 3, 10],
    [0, 3, 6, 10],
    [0, 3, 8, 11],
    [0, 6, 10],
    [0, 3, 6],
    [0, 3, 6, 8, 11, 14],
    [0, 6, 8, 14],
    [2, 6, 10, 14],
    [0, 3, 10, 12],
  ],
  bass: [
    [0, 3, 6, 10],
    [0, 3, 10],
    [0, 6, 8, 14],
    [0, 3, 6, 8, 11, 14],
    [0, 10],
    [0, 7, 10],
  ],
};
function genProg(K, role, genre, avoid) {
  const md = K.set.includes(3) && !K.set.includes(4) ? 'min' : 'maj',
    rk = (SEC_ROLE[role] || SEC_ROLE.Verse).k;
  const g = GEN && GEN.prog,
    list =
      g &&
      ((g[genre] && g[genre][rk] && g[genre][rk][md]) ||
        (g.pop && g.pop[rk] && g.pop[rk][md]) ||
        (g.pop && g.pop.verse && g.pop.verse[md]));
  if (!list || !list.length) {
    const p = harmProg(K);
    return p || [0, 4, 5, 3].map((d, b) => ({ s: b * 16, l: 16, p: 48 + ((K.tonic + K.set[d % K.set.length]) % 12) }));
  }
  let loop = null;
  for (let k = 0; k < 8; k++) {
    loop = wpick(list, (x) => x[1] * (new Set(x[0].split(',')).size >= 3 ? 1.5 : 1))[0];
    if (!avoid || loop.split(',')[0] !== avoid) break;
  }
  const rl = (GEN.rhythm && (GEN.rhythm[rk] || GEN.rhythm.verse)) || [['0,16,32,48', 1]],
    starts = wpick(rl)[0].split(',').map(Number),
    rs = loop.split(',').map(Number);
  return starts.map((s, i) => ({
    s,
    l: (i < starts.length - 1 ? starts[i + 1] : 64) - s,
    p: 48 + ((K.tonic + rs[i % rs.length]) % 12),
    r: rs[i % rs.length],
  }));
}
/* drums for a section, from the beat's own pattern, by energy: a breakdown has none, an intro only hats, a bridge goes half-time, a chorus is
   full with a crash on its first beat; the last bar before a chorus or drop gets a fill (learned from drummers, else a snare roll) */
function genDrums(b, role, bars, fillInto, genre) {
  const e = (SEC_ROLE[role] || SEC_ROLE.Verse).e,
    slot = (d) => (S.kit.slots.find((x) => x.sound === d) || S.kit.slots.find((x) => x.id === d) || { id: d }).id,
    hits = [];
  if (e < 0.3) return hits;
  const L = Math.max(...Object.values(b.drums).map((p) => p.length));
  for (let s = 0; s < bars * 16; s++)
    for (const [d, p] of Object.entries(b.drums)) {
      const ch = p[s % L];
      if (ch !== 'x' && ch !== 'o') continue;
      const st = s % 16;
      if (role === 'Intro' && d !== 'hat' && !(d === 'kick' && st === 0)) continue;
      if (role === 'Bridge' && (d === 'snare' || d === 'clap') && st !== 8) continue;
      if (role === 'Bridge' && d === 'kick' && st !== 0) continue;
      if (role === 'Outro' && Math.floor(s / 16) === bars - 1 && d !== 'kick' && d !== 'hat') continue;
      if (e < 0.6 && (d === 'openhat' || d === 'clap')) continue;
      hits.push({ s, d: slot(d), v: ch === 'o' ? 0.5 : d === 'hat' ? 0.7 : 0.95 });
    }
  if (e >= 1) {
    for (let s = 0; s < bars * 16; s += 16) if (!hits.some((h) => h.s === s && h.d === 'kick')) hits.push({ s, d: slot('kick'), v: 0.95 });
    hits.push({ s: 0, d: slot('crash'), v: 0.8 });
  }
  if (fillInto && bars >= 1) {
    const f0 = (bars - 1) * 16 + 8;
    for (let i = hits.length - 1; i >= 0; i--) if (hits[i].s >= f0) hits.splice(i, 1);
    const fs = GEN && GEN.drums && GEN.drums[GENRE_DRUMS[genre] || 'pop'] && GEN.drums[GENRE_DRUMS[genre] || 'pop'].fill;
    let used = false;
    if (fs && fs.length) {
      const pat = wpick(fs)[0];
      pat.split('|').forEach((part) => {
        const [d, steps] = part.split(':');
        (steps ? steps.split(',') : [])
          .map(Number)
          .filter((x) => x >= 8)
          .forEach((x) => {
            used = true;
            hits.push({ s: (bars - 1) * 16 + x, d: slot(d === 'k' ? 'kick' : d === 's' ? 'snare' : 'hat'), v: d === 's' ? 0.85 : 0.75 });
          });
      });
    }
    if (hits.filter((h) => h.s >= f0 && h.d === slot('snare')).length < 2)
      used = false; /* learned fills are often on toms (a Noodle kit has none): then a snare roll */
    if (!used)
      for (let x = 8; x < 16; x++)
        if ((x % 2 === 0 || x >= 12) && !hits.some((h) => h.s === (bars - 1) * 16 + x && h.d === slot('snare')))
          hits.push({ s: (bars - 1) * 16 + x, d: slot('snare'), v: +(0.45 + (0.4 * (x - 8)) / 7).toFixed(2) });
  }
  return hits.sort((a, c) => a.s - c.s);
}
/* strike chords in a rhythm: learned (mostly on the beat) or a groove (syncopated); a high-energy section leans on the grooves */
function genComp(chords, bars, e) {
  if (e < 0.45) return chords.map((c) => ({ ...c })); /* calm sections hold */
  if (Math.random() < (e >= 0.9 ? 0.65 : 0.3)) {
    const on = pickOne(GROOVES.comp),
      out = [];
    for (const c of chords) {
      const hits = [];
      for (let s = c.s; s < c.s + c.l; s++) if (on.includes(s % 16) || s === c.s) hits.push(s);
      hits.forEach((s, i) => out.push({ s, l: (i < hits.length - 1 ? hits[i + 1] : c.s + c.l) - s, p: c.p }));
    }
    return out.filter((n) => n.s < bars * 16);
  }
  return harmComp(chords, bars);
}
/* the bass: none in a calm intro or breakdown, held roots in an outro, a learned line in a verse, and in a chorus it locks to the kick
   (a note on each kick, the chord's root) or a syncopated groove */
function genBass(chords, K, bars, oct, role, kicks) {
  const e = (SEC_ROLE[role] || SEC_ROLE.Verse).e,
    root = (c) => oct + ((((Math.round(c.p) - oct) % 12) + 12) % 12),
    at = (st) => chords.find((c) => st >= c.s && st < c.s + c.l);
  if (e < 0.3) return [];
  if (role === 'Intro') return [];
  if (role === 'Outro' || role === 'Bridge') return chords.map((c) => ({ s: c.s, l: c.l, p: root(c), v: 0.8 }));
  let on = null;
  if (e >= 0.9 && kicks && kicks.length >= bars * 2 && Math.random() < 0.6) on = kicks;
  else if (e >= 0.7 || Math.random() < 0.3) {
    const g = pickOne(GROOVES.bass);
    on = [];
    for (let b = 0; b < bars; b++) g.forEach((x) => on.push(b * 16 + x));
  }
  if (!on) {
    const h = harmBass(chords, K, bars, oct);
    if (h && h.length) return h;
    on = [];
    for (let b = 0; b < bars; b++) on.push(b * 16, b * 16 + 8);
  }
  on = [...new Set(on)].sort((a, c) => a - c);
  chords.forEach((c) => {
    if (!on.includes(c.s)) on.push(c.s);
  });
  on.sort((a, c) => a - c); /* a chord change always lands on its root */
  return on
    .filter((s) => s < bars * 16 && at(s))
    .map((s, i, a) => ({ s, l: Math.max(1, Math.min(8, (a[i + 1] ?? bars * 16) - s)), p: root(at(s)), v: s % 4 === 0 ? 0.88 : 0.78 }));
}
/* the song's sections: the ones on the Sections row (gaps count as verses), else worked out from where parts start and stop */
function finishSections(N, E, grown) {
  const typed = (S.secs || [])
    .filter((x) => x && x.a < N && Object.prototype.hasOwnProperty.call(SEC_ROLE, x.name))
    .map((x) => ({ a: x.a, b: Math.min(x.b, N), name: x.name }))
    .sort((x, y) => x.a - y.a);
  if (typed.length) {
    const out = [];
    let at = 0;
    for (const x of typed) {
      if (x.a > at) out.push({ a: at, b: x.a, name: 'Verse', gap: true });
      out.push(x);
      at = Math.max(at, x.b);
    }
    if (at < N) out.push({ a: at, b: N, name: 'Verse', gap: true });
    return { secs: out, marked: false };
  }
  if (grown) {
    const h = Math.max(1, Math.round(N / 2));
    return {
      secs: [
        { a: 0, b: h, name: 'Verse' },
        { a: h, b: N, name: 'Chorus' },
      ],
      marked: true,
    };
  }
  const own = S.tracks.filter((t) => !t.guide && !t._pvTemp && hasContent(t) && t.inst !== 'mix'),
    blk = Math.max(1, Math.min(4, Math.floor(N / 4) || 1)),
    sig = [];
  for (let a = 0; a < N; a += blk) {
    const lanes = new Set();
    own.forEach((t) => {
      const o = (t.off || 0) / 16,
        e = o + pBars(t) * pLoops(t);
      if (o < a + blk && e > a) lanes.add(s2LaneId(t));
    });
    sig.push({ a, b: Math.min(N, a + blk), k: [...lanes].sort().join(','), n: lanes.size });
  }
  const segs = [];
  for (const x of sig) {
    const l = segs[segs.length - 1];
    if (l && l.k === x.k && l.b - l.a < 8) l.b = x.b;
    else segs.push({ ...x });
  }
  const mean = segs.reduce((s, x) => s + x.n * (x.b - x.a), 0) / N,
    top = Math.max(...segs.map((x) => x.n));
  if (segs.length < 2 || segs.every((x) => x.n === segs[0].n)) {
    const out = [],
      step = N >= 16 ? 8 : 4;
    let k = 0;
    for (let a = 0; a < N; a += step, k++) out.push({ a, b: Math.min(N, a + step), name: k % 2 ? 'Chorus' : 'Verse' });
    return { secs: out, marked: true };
  }
  segs.forEach((x, i) => {
    x.name =
      i === 0 && x.n < mean * 0.8 && x.b - x.a <= 4
        ? 'Intro'
        : i === segs.length - 1 && x.n < mean * 0.8
          ? 'Outro'
          : x.n === top
            ? 'Chorus'
            : 'Verse';
  });
  return { secs: segs.map((x) => ({ a: x.a, b: x.b, name: x.name })), marked: true };
}
/* a song that is one short loop (under 8 bars, no sections marked) can always be finished: it becomes a verse and a chorus (owner, 4 Dec) */
const finishOwn = () => S.tracks.filter((t) => !t.guide && !t._pvTemp && hasContent(t));
const finishEnd = (own) =>
  Math.max(1, Math.ceil(Math.max(...own.filter((t) => t.inst !== 'mix').map((t) => (t.off || 0) / 16 + pBars(t) * pLoops(t)), 1) - 1e-6));
const finishTyped = () => (S.secs || []).some((x) => x && Object.prototype.hasOwnProperty.call(SEC_ROLE, x.name));
function finishShort() {
  const own = finishOwn();
  return (
    own.some((t) => t.inst !== 'mix') && finishEnd(own) <= 8 && !finishTyped()
  ); /* up to 8 bars: owner, 5 Dec ("full 4 or 8 bar loops") */
}
const finishCan = () => finishMissing().length > 0 || finishShort();
/* chords held (the verse): each chord lasts until the next different one, so a rhythmic part becomes long chords */
function holdChords(notes, span) {
  const by = new Map();
  notes.forEach((n) => (by.get(n.s) || by.set(n.s, []).get(n.s)).push(n));
  const g = [...by.entries()].sort((a, c) => a[0] - c[0]),
    key = (ns) =>
      ns
        .map((n) => Math.round(n.p) + (n.cq || ''))
        .sort()
        .join(','),
    out = [];
  for (let i = 0; i < g.length; i++) {
    let j = i;
    while (j + 1 < g.length && key(g[j + 1][1]) === key(g[i][1])) j++;
    const end = j + 1 < g.length ? g[j + 1][0] : span;
    g[i][1].forEach((n) => out.push({ ...n, l: Math.max(n.l, Math.min(end, span) - g[i][0]) }));
    i = j;
  }
  return out;
}
/* Finish song on one short loop (owner, 4-5 Dec: "the snippet is a seed from which we make a song"; "would love for this to feel limitless"):
   the loop becomes a song of about 16 bars in one of several shapes, picked at random; Another version tries a different shape and
   different choices (FINISH_SONG.md). Every shape keeps the loop recognisable: it plays as you made it in the first full section, and the
   other sections are copies with less in them (or more, in a chorus). */
const SHAPES = {
  build: {
    units: 2,
    plan: (r) => [
      ['Verse', Math.floor(r / 2)],
      ['Chorus', r - Math.floor(r / 2)],
    ],
  },
  half: {
    units: 2,
    plan: (r) => [
      ['Verse', Math.floor(r / 2)],
      ['Chorus', r - Math.floor(r / 2)],
    ],
    verse: 'half',
  },
  intro: {
    units: 3,
    plan: (r) => {
      const i = Math.max(1, Math.round(r / 8)),
        v = Math.max(1, Math.floor((r - i) / 2));
      return [
        ['Intro', i],
        ['Verse', v],
        ['Chorus', r - i - v],
      ];
    },
  },
  hook: {
    units: 3,
    plan: (r) => {
      const c = Math.max(1, Math.round(r / 4));
      return [
        ['Chorus', c],
        ['Verse', r - 2 * c],
        ['Chorus', c],
      ];
    },
  },
  drop: {
    units: 3,
    plan: (r) => {
      const c = Math.max(1, Math.round((r * 3) / 8)),
        br = Math.max(1, Math.round(r / 4));
      return [
        ['Chorus', c],
        ['Breakdown', br],
        ['Drop', r - c - br],
      ];
    },
  },
};
const finishUnits = (E) => Math.max(3, Math.round(16 / E)); /* about 16 bars; at least three loops (an 8-bar loop: 24 bars) */
/* the shape and the choices inside it: random, avoiding the ones just heard (Another version) */
function finishPick(E, avoid, force) {
  const r = finishUnits(E),
    ids = Object.keys(SHAPES).filter((k) => SHAPES[k].units <= r),
    fresh = ids.filter((k) => !(avoid || []).includes(k)),
    shape = (force && force.shape) || pickOne(fresh.length ? fresh : ids);
  return {
    shape,
    r,
    layer: (force && force.layer) || pickOne(['pad', 'octave', 'arp', 'claps']),
    rise: (force && force.rise) || (Math.random() < 0.55 ? 'riser' : Math.random() < 0.5 ? 'sweepUp' : 'fill'),
    hold: (force && force.hold) || (Math.random() < 0.6 ? 'half' : 'whole'),
  };
}
const SEC_TREAT = { Intro: 'sparse', Verse: 'thin', Chorus: 'full', Drop: 'full', Breakdown: 'break' };
/* the loop's copies, section by section: what each section keeps */
function arrangeSeed(own, secs, E, P) {
  const done = [],
    drum = (t) => /drum/.test(INST[t.inst].kind),
    sndOf = (d) => (S.kit.slots.find((x) => x.id === d) || { sound: d }).sound,
    slot = (d) => (S.kit.slots.find((x) => x.sound === d) || S.kit.slots.find((x) => x.id === d) || { id: d }).id,
    all = own.filter((t) => t.inst !== 'mix'),
    seeds = all.filter((t) => t.inst !== 'fx'),
    len = (x) => (x.len || 1) * 16,
    treat = (sec) => (sec.name === 'Verse' && P.shape === 'half' ? 'half' : SEC_TREAT[sec.name] || 'thin'),
    secAt = (st) => secs.find((x) => st >= x.a * 16 && st < x.b * 16) || secs[secs.length - 1],
    full = secs.find((x) => treat(x) === 'full'),
    F = full ? full.a * 16 : 0,
    kill = (x) => {
      const k = S.tracks.indexOf(x);
      if (k >= 0) S.tracks.splice(k, 1);
    };
  /* your loop itself goes to the first full section (where it plays as you made it) */
  all.forEach((t) => {
    const o = t.off || 0;
    if (o >= E * 16 || !F) return;
    const c = S.tracks.find((x) => x.copyOf === t.id && x.off === o + F && x.len === t.len);
    if (c) [t.off, c.off] = [c.off, o];
  });
  const lane = (t) => S.tracks.filter((x) => s2LaneId(x) === s2LaneId(t)),
    pitch = (t) => {
      const ns = t.notes || [];
      return ns.reduce((s2, n) => s2 + Math.round(n.p), 0) / Math.max(1, ns.length) + 12 * (t.oct || 0);
    },
    hook = seeds.filter((t) => (t.inst === 'lead' || t.inst === 'arp') && t.notes && t.notes.length).sort((a, c) => pitch(c) - pitch(a))[0],
    others =
      seeds.filter((t) => t !== hook && t.inst !== 'vox' && t.inst !== 'bass').length + seeds.filter((t) => t.inst === 'bass').length;
  const thinSet = new Set(['clap', 'openhat', 'crash', 'ride', 'tamb', 'shaker', 'cowbell', 'triangle', 'conga']);
  const seen = new Set();
  [...new Set(all.map((t) => s2LaneId(t)))].forEach((ln) => {
    const t0 = all.find((t) => s2LaneId(t) === ln);
    lane(t0).forEach((x) => {
      if (seen.has(x)) return;
      seen.add(x);
      const o = x.off || 0,
        sec = secAt(o),
        tr = treat(sec),
        rel = (st) => o + st;
      if (x.inst === 'fx') {
        /* your own transitions once per section, not on every repeat (owner, 5 Dec: fewer rises); none in a breakdown */
        if (tr === 'break' || o !== sec.a * 16) {
          kill(x);
          done.push('fx');
        }
        return;
      }
      if (tr === 'full') return;
      if (drum(x)) {
        const n = x.hits.length;
        if (tr === 'break') {
          kill(x);
          done.push('drums');
          return;
        }
        x.hits = x.hits.filter((h) => {
          const k = sndOf(h.d),
            st = h.s % 16;
          if (tr === 'sparse') return (/hat/.test(k) && h.s % 4 === 0) || (k === 'kick' && st === 0);
          if (thinSet.has(k)) return false;
          if (/hat/.test(k)) return h.s % 4 === 0;
          if (tr === 'half') {
            if (k === 'kick') return st === 0 || st === 10;
            if (k === 'snare') return st === 8;
          }
          return true;
        });
        if (tr === 'half')
          for (let b0 = 0; b0 < len(x); b0 += 16)
            if (!x.hits.some((h) => h.s === b0 + 8 && sndOf(h.d) === 'snare')) x.hits.push({ s: b0 + 8, d: slot('snare'), v: 0.9 });
        x.hits.sort((a, c) => a.s - c.s);
        if (x.hits.length !== n) done.push('drums');
        if (!x.hits.length) kill(x);
        return;
      }
      if (x.inst === 'bass') {
        if (tr === 'sparse' || tr === 'break') {
          kill(x);
          done.push('bass');
        }
        return;
      }
      if (hook && (x === hook || x.copyOf === hook.id || s2LaneId(x) === s2LaneId(hook)) && others) {
        /* the hook waits: out of an intro, out of the verse's first half (or all of it) */
        const cut =
          tr === 'break' ? 0 : tr === 'sparse' || P.hold === 'whole' ? sec.b * 16 : (sec.a + Math.floor((sec.b - sec.a) / 2)) * 16;
        const n = x.notes.length;
        x.notes = x.notes.filter((nn) => rel(nn.s) >= cut);
        if (x.notes.length !== n) done.push('hook');
        if (!x.notes.length) kill(x);
        return;
      }
      if (x.inst === 'vox' && tr === 'sparse') {
        kill(x);
        done.push('vox');
        return;
      }
      if ((x.inst === 'keys' || x.inst === 'pad') && x.notes && x.notes.length) {
        const was = JSON.stringify(x.notes);
        x.notes = holdChords(x.notes, len(x));
        if (JSON.stringify(x.notes) !== was) done.push('chords');
      }
    });
  });
  /* into each full section: a fill in the bar before (when drums play there) and a crash on its first beat */
  secs.forEach((sec, i) => {
    if (treat(sec) !== 'full') return;
    const A = sec.a * 16,
      prev = secs[i - 1];
    seeds.filter(drum).forEach((t) => {
      const ls = lane(t),
        last =
          prev && treat(prev) !== 'full' && treat(prev) !== 'break' && ls.find((x) => (x.off || 0) <= A - 16 && (x.off || 0) + len(x) >= A),
        first = ls.find((x) => (x.off || 0) === A);
      if (last) {
        const r = A - 16 - (last.off || 0),
          sn = slot('snare');
        last.hits = last.hits.filter((h) => h.s < r + 8 || h.s >= r + 16);
        for (let x = 8; x < 16; x++)
          if (x % 2 === 0 || x >= 12) last.hits.push({ s: r + x, d: sn, v: +(0.45 + (0.4 * (x - 8)) / 7).toFixed(2) });
        last.hits.sort((a, c) => a.s - c.s);
        done.push('fill');
      }
      if (i > 0 && first && S.kit.slots.some((x) => x.sound === 'crash') && !first.hits.some((h) => h.s === 0 && sndOf(h.d) === 'crash')) {
        first.hits.push({ s: 0, d: slot('crash'), v: 0.8 });
        first.hits.sort((a, c) => a.s - c.s);
        done.push('crash');
      }
    });
  });
  return { done, hook, treat };
}
/* after the parts are in: the chorus layer (one of several), the transitions, the filter */
function arrangeAfter(ar, secs, N, miss, add, ok, P) {
  const { hook, treat } = ar,
    done = ar.done,
    all = () => S.tracks.concat(add),
    fulls = secs.filter((x) => treat(x) === 'full'),
    inSec = (t, sec) => (t.off || 0) >= sec.a * 16 && (t.off || 0) < sec.b * 16,
    chordLane = all().find((t) => (t.inst === 'keys' || t.inst === 'pad') && t.notes && t.notes.length && fulls.some((f) => inSec(t, f))),
    chordNotes = (sec) => {
      const out = [];
      all()
        .filter((t) => chordLane && s2LaneId(t) === s2LaneId(chordLane) && inSec(t, sec))
        .forEach((t) => t.notes.forEach((n) => out.push({ ...n, s: n.s + (t.off || 0) - sec.a * 16 })));
      return out;
    },
    kitClap = S.kit.slots.find((x) => x.sound === 'clap'),
    can = {
      pad: !!chordLane && !all().some((t) => t.inst === 'pad') && ok('Warm pad'),
      octave: !!hook,
      arp: !!chordLane && ['Pluck', 'Bell', 'Glass'].some(ok),
      claps: !!kitClap && all().some((t) => /drum/.test(INST[t.inst].kind) && fulls.some((f) => inSec(t, f))),
    };
  let layer = can[P.layer] ? P.layer : ['pad', 'octave', 'arp', 'claps'].find((k) => can[k]);
  const usedSnd = new Set(all().map((t) => t.sound)),
    arpList = ['Pluck', 'Bell', 'Glass'].filter(ok),
    arpSnd = pickOne(
      arpList.filter((x) => !usedSnd.has(x)).length ? arpList.filter((x) => !usedSnd.has(x)) : arpList,
    ); /* not a sound the song already uses */
  let laneId = null;
  if (layer)
    fulls.forEach((sec) => {
      const span = (sec.b - sec.a) * 16;
      if (layer === 'pad' || layer === 'arp') {
        const ns = chordNotes(sec);
        if (!ns.length) return;
        const t = mkTrack(layer === 'pad' ? 'pad' : 'arp', {
          id: S.nextId++,
          ...(laneId ? { lane: laneId } : {}),
          off: sec.a * 16,
          len: sec.b - sec.a,
          lenSet: true,
          rep: false,
          picked: true,
          sound: layer === 'pad' ? 'Warm pad' : arpSnd,
          vol: layer === 'pad' ? 34 : 36,
          send: layer === 'pad' ? 45 : 35,
          oct: layer === 'pad' ? chordLane.oct || 0 : 0,
          chordType: chordLane.chordType || 'triad',
          notes: holdChords(ns, span).map((n) =>
            layer === 'pad' ? { ...n, v: 0.6 } : { ...n, p: 62 + ((((Math.round(n.p) - 62) % 12) + 12) % 12), v: 0.62 },
          ),
        });
        if (!laneId) laneId = t.id;
        add.push(t);
      } else if (layer === 'octave') {
        S.tracks
          .filter((x) => s2LaneId(x) === s2LaneId(hook) && inSec(x, sec) && x.notes && x.notes.length)
          .forEach((x) => {
            const t = mkTrack(hook.inst, {
              id: S.nextId++,
              ...(laneId ? { lane: laneId } : {}),
              off: x.off,
              len: x.len,
              lenSet: true,
              rep: false,
              picked: true,
              sound: hook.sound,
              vol: Math.round((hook.vol || 60) * 0.55),
              send: hook.send ?? 30,
              oct: hook.oct || 0,
              notes: x.notes.map((n) => ({ ...n, p: n.p + 12 })),
            });
            if (!laneId) laneId = t.id;
            add.push(t);
          });
      } else if (layer === 'claps')
        all()
          .filter((t) => /drum/.test(INST[t.inst].kind) && inSec(t, sec) && t.hits)
          .forEach((t) => {
            for (let s0 = 0; s0 < (t.len || 1) * 16; s0 += 16)
              [4, 12].forEach((x) => {
                if (!t.hits.some((h) => h.s === s0 + x && h.d === kitClap.id)) t.hits.push({ s: s0 + x, d: kitClap.id, v: 0.8 });
              });
            t.hits.sort((a, c) => a.s - c.s);
          });
    });
  if (layer) done.push('layer ' + layer);
  /* transitions, on your own Transitions row if you have one: into a full section a riser or a sweep (or only the drum fill) and an impact;
     into a breakdown a downlifter. At most one rise per change (owner, 5 Dec) */
  const P16 = N * 16,
    fxs = [];
  secs.forEach((sec, i) => {
    const prev = secs[i - 1];
    if (!prev) return;
    const A = sec.a * 16;
    if (treat(sec) === 'full' && treat(prev) !== 'full') {
      if (P.rise !== 'fill') fxs.push({ ...fxNew(P.rise, A - 16, P16), l: 16, v: 0.32 });
      fxs.push({ ...fxNew('impact', A, P16), v: 0.35 });
    } else if (treat(sec) === 'break') fxs.push({ ...fxNew('down', A, P16), l: 16, v: 0.3 });
  });
  if (fxs.length) {
    const mine = S.tracks.find((t) => t.inst === 'fx' && !t.guide),
      t = mkTrack('fx', { id: S.nextId++, ...(mine ? { lane: s2LaneId(mine) } : {}), off: 0, len: N, lenSet: true, rep: false });
    /* on a row with your own parts: only the bars around each change, so they don't overlap */
    if (mine) {
      fxs.forEach((f) => {
        const a0 = Math.floor(f.s / 16) * 16,
          ln = Math.ceil((f.s + f.l - a0) / 16);
        S.tracks
          .filter(
            (x) =>
              x.inst === 'fx' && s2LaneId(x) === s2LaneId(mine) && (x.off || 0) < a0 + ln * 16 && (x.off || 0) + (x.len || 1) * 16 > a0,
          )
          .forEach((x) => S.tracks.splice(S.tracks.indexOf(x), 1));
        add.push(
          Object.assign(mkTrack('fx', { id: S.nextId++, lane: s2LaneId(mine), off: a0, len: ln, lenSet: true, rep: false }), {
            fxs: [{ ...f, s: f.s - a0 }],
          }),
        );
      });
    } else {
      t.fxs = fxs.sort((a, c) => a.s - c.s);
      add.push(t);
    }
    done.push('lift');
  }
  /* the filter: closed in the quieter sections, opening into a full one (a breakdown closes instead) */
  if (miss.includes('mix')) {
    let first = null;
    secs.forEach((sec) => {
      const tr = treat(sec);
      if (tr === 'full') return;
      const nodes =
        tr === 'break'
          ? [
              { t: 0, v: 0.15 },
              { t: 1, v: 0.6 },
            ]
          : tr === 'sparse'
            ? [
                { t: 0, v: 0.55 },
                { t: 1, v: 0.12 },
              ]
            : [
                { t: 0, v: 0.4 },
                { t: 0.75, v: 0.32 },
                { t: 1, v: 0.05 },
              ];
      const t = mkTrack('mix', {
        id: S.nextId++,
        ...(first ? { lane: first } : {}),
        off: sec.a * 16,
        len: sec.b - sec.a,
        lenSet: true,
        rep: false,
      });
      t.mfx = { k: 'lp', curve: { nodes, curves: nodes.slice(1).map(() => null) }, params: {} };
      t.picked = true;
      if (!first) first = t.id;
      add.push(t);
    });
    if (first) done.push('dark');
  }
  return { done, layer };
}
async function finishSong(opts = {}) {
  const miss = finishMissing(),
    short = finishShort();
  if (!miss.length && !short) return false;
  try {
    await Promise.all([loadMusical(), loadHarmony(), loadGenre()]);
  } catch (e) {}
  pvEnd(true);
  flushSave();
  const mem = opts.again && s2.finishMem ? s2.finishMem : { used: [] };
  mem.before = hist.cur; /* what Another version and Undo go back to */
  const own = finishOwn();
  const E = finishEnd(own),
    grown = E < 8,
    arrange = E <= 8 && !finishTyped(),
    P = arrange ? finishPick(E, mem.used, opts.force) : null,
    N = arrange ? P.r * E : grown ? 8 : E; /* arranged: whole loops, about 16 bars (owner, 5 Dec) */
  /* a short song grows: your parts repeat to fill 8 bars (copies, so each can be changed on its own); looping parts simply keep looping,
     except when the loop is arranged into a verse and a chorus: then they are written out too */
  if (grown || arrange) {
    const copyAt = (t, off, len) => {
      const c = JSON.parse(JSON.stringify(t, (kk, v) => (kk[0] === '_' ? undefined : v)));
      c.id = S.nextId++;
      c.lane = s2LaneId(t);
      c.off = off;
      c.len = len;
      c.lenSet = true;
      c.rep = false;
      delete c.sid;
      delete c.sidAt;
      delete c.sidHeard;
      delete c.ed;
      c.copyOf = t.id;
      c._dirty = true;
      if (t._raw) {
        c._raw = t._raw;
        try {
          storeVox(c);
        } catch (e) {}
      }
      S.tracks.push(c);
      return c;
    };
    const base = own.filter((t) => t.inst !== 'mix' && (arrange || !pRep(t))),
      unrolled = [];
    /* arranged: a looping part is written out as copies, up to the next part on its row (or the loop's end) */
    if (arrange)
      for (const t of base.filter((t) => pRep(t))) {
        const o = t.off || 0,
          per = pBars(t) * 16,
          end = Math.min(
            E * 16,
            ...S.tracks.filter((x) => x !== t && s2LaneId(x) === s2LaneId(t) && hasContent(x) && (x.off || 0) > o).map((x) => x.off || 0),
          );
        t.rep = false;
        t.len = Math.min(per, end - o) / 16;
        t.lenSet = true;
        for (let s = o + per; s < end; s += per) unrolled.push(copyAt(t, s, Math.min(per, end - s) / 16));
      }
    /* then your loop repeats as a whole every E bars; each copy as long as the part it copies (round 51 bug: copies were E bars long, so
       several short parts on one row overlapped; owner's screenshots, 5 Dec) */
    for (const t of base.concat(unrolled))
      for (let k = 1; ; k++) {
        const off = (t.off || 0) + k * E * 16;
        if (off >= N * 16) break;
        copyAt(t, off, Math.min(pBars(t), N - off / 16));
      }
  }
  if (S.bars < N) S.bars = N;
  const free = BEATS.filter((b) => !b.pro),
    near = free.filter((b) => Math.abs(b.bpm - S.bpm) <= 20),
    b = pickOne(near.length ? near : free),
    genre = STYLE_GENRE[b.style] || 'pop';
  const pitched = own.some((t) => t.notes && t.notes.length && INST[t.inst].kind === 'pitched');
  let K = currentKey();
  if (K.none || !pitched) {
    S.key = String(b.tonic);
    S.scale = b.scale;
    keyCache = null;
    scaleCache = null;
    K = currentKey();
  }
  K = { ...K, set: SCALES[PARENT[K.scale] || K.scale] || K.set };
  const { secs, marked } = arrange
    ? (() => {
        let a = 0;
        return {
          secs: SHAPES[P.shape].plan(P.r).map(([name, u]) => {
            const x = { a, b: a + u * E, name };
            a = x.b;
            return x;
          }),
          marked: true,
        };
      })()
    : finishSections(N, E, grown);
  const ar = arrange ? arrangeSeed(own, secs, E, P) : null;
  const ok = (snd) => !proLocked(snd),
    add = [],
    got = [],
    lanes = {};
  const part = (key, inst, o, sec, payload) => {
    const first = lanes[key],
      t = mkTrack(inst, {
        id: S.nextId++,
        ...(first ? { lane: first.id } : {}),
        off: sec.a * 16,
        len: sec.b - sec.a,
        lenSet: true,
        rep: false,
        picked: true,
        ...o,
        ...payload,
      });
    if (!first) lanes[key] = t;
    add.push(t);
    return t;
  };
  const mel = own.find((t) => (t.inst === 'lead' || t.inst === 'vox' || t.inst === 'arp') && melodyNotes(t).length),
    chordPart = own.find((t) => (t.inst === 'keys' || t.inst === 'pad') && t.notes && t.notes.length);
  const hasHook = secs.some((x) => ['Chorus', 'Drop', 'Solo'].includes(x.name)),
    progs = {},
    hooks = {};
  const chordsIn = (sec, role) => {
    const bars = sec.b - sec.a;
    if (mel) {
      const ms = melodyNotes(mel)
        .map((n) => ({ ...n, s: n.s + (mel.off || 0) }))
        .filter((n) => n.s >= sec.a * 16 && n.s < sec.b * 16)
        .map((n) => ({ ...n, s: n.s - sec.a * 16 })); /* your melody here: chords that fit it */
      if (ms.length >= 3) {
        const h = harmonize(ms, K, bars * 16, 16);
        if (h && h.length) return h.map((x) => ({ s: x.s, l: x.l, p: x.root }));
      }
    }
    const key = role === 'Drop' ? 'Chorus' : role;
    if (!progs[key]) progs[key] = genProg(K, role, genre, role === 'Bridge' && progs.Chorus ? String(progs.Chorus[0].r) : null);
    const p = progs[key],
      out = [];
    for (let s = 0; s < bars * 16; s += 64)
      p.forEach((c) => {
        if (s + c.s < bars * 16) out.push({ s: s + c.s, l: Math.min(c.l, bars * 16 - s - c.s), p: c.p });
      });
    return out;
  };
  const secChords = secs.map((x) => chordsIn(x, x.name));
  secs.forEach((sec, i) => {
    const role = sec.name,
      e = (SEC_ROLE[role] || SEC_ROLE.Verse).e,
      bars = sec.b - sec.a,
      next = secs[i + 1],
      fillInto = !!next && (SEC_ROLE[next.name] || {}).e >= 1 && e < 1,
      ch = secChords[i];
    let kicks = null;
    if (miss.includes('drums')) {
      const hits = genDrums(b, role, bars, fillInto, genre);
      kicks = hits.filter((h) => h.d === (S.kit.slots.find((x) => x.sound === 'kick') || { id: 'kick' }).id).map((h) => h.s);
      if (hits.length) part('drums', 'kit', { sound: b.kit, vol: b.kitVol || 80 }, sec, { hits });
    }
    if (miss.includes('chords') && ch.length) {
      const c = b.chords,
        notes = (c.inst === 'keys' ? genComp(ch, bars, e) : ch).map((n) => ({
          ...n,
          v: +((n.s % 16 === 0 ? 0.76 : 0.68) * (0.8 + 0.2 * e)).toFixed(2),
          x: true,
        }));
      const t = part('chords', c.inst, { sound: c.sound, vol: c.vol || 55, send: c.send ?? 30, chordType: c.type || 'triad' }, sec, {
        notes,
      });
      if (c.tfx) t.tfx = { ...c.tfx };
    }
    if (miss.includes('bass') && ch.length) {
      const n = genBass(ch, K, bars, b.bass.oct, role, kicks);
      if (n.length) part('bass', 'bass', { sound: b.bass.sound, vol: 74 }, sec, { notes: n });
    }
    if (
      miss.includes('melody') &&
      typeof genMelody === 'function' &&
      MZ &&
      ch.length &&
      (['Chorus', 'Drop', 'Solo'].includes(role) || (!hasHook && role === 'Verse'))
    ) {
      const key = role === 'Drop' ? 'Chorus' : role;
      let notes = hooks[key];
      if (!notes) {
        const span = bars * 16,
          chordAt = (st) => {
            const c = ch.find((n) => st % span >= n.s && st % span < n.s + n.l);
            return c ? new Set(chordTones(Math.round(c.p), 'triad').map((x) => ((x % 12) + 12) % 12)) : null;
          };
        notes = genMelody(K, Math.min(bars, 8), chordAt, role === 'Solo' ? { lo: 67, hi: 86 } : role === 'Verse' ? { lo: 62, hi: 76 } : {});
        if (notes) hooks[key] = notes;
      } /* the hook: the same melody every chorus */
      if (notes && notes.length) {
        const span = Math.min(bars, 8) * 16,
          full = [];
        for (let s = 0; s < bars * 16; s += span)
          notes.forEach((n) => {
            if (s + n.s < bars * 16) full.push({ ...n, s: s + n.s, l: Math.min(n.l, bars * 16 - s - n.s), x: true });
          });
        if (!lanes.lead) {
          const snd = pickOne(['Bell', 'Square', 'Saw', 'Supersaw'].filter(ok));
          lanes._leadSnd = snd;
        }
        part(
          'lead',
          'lead',
          { sound: lanes._leadSnd, vol: lanes._leadSnd === 'Supersaw' || lanes._leadSnd === 'Saw' ? 40 : 48, send: 35 },
          sec,
          { notes: full },
        );
      }
    }
  });
  if (miss.includes('melody') && !lanes.lead) {
    const snd = pickOne(
      ['Pluck', 'Bell', 'Square', 'Glass'].filter(ok),
    ); /* no melody model here: an arp plays the chords where a hook would go */
    secs.forEach((sec, i) => {
      if (!(['Chorus', 'Drop', 'Solo'].includes(sec.name) || (!hasHook && sec.name === 'Verse')) || !secChords[i].length) return;
      const t = part('lead', 'arp', { sound: snd, vol: 42, send: 35, chordType: 'triad' }, sec, {
        notes: secChords[i].map((n) => ({ s: n.s, l: n.l, p: 62 + ((((Math.round(n.p) - 62) % 12) + 12) % 12), v: 0.7, x: true })),
      });
    });
  }
  ['drums', 'chords', 'bass', 'lead'].forEach((k) => {
    if (lanes[k]) got.push({ drums: 'drums', chords: 'chords', bass: 'bass', lead: 'a melody' }[k]);
  });
  if (miss.includes('fx') && !ar) {
    const fxs = [],
      P = N * 16;
    secs.forEach((sec, i) => {
      const e = (SEC_ROLE[sec.name] || SEC_ROLE.Verse).e,
        prev = secs[i - 1];
      if (prev && e >= 1) {
        fxs.push({ ...fxNew('riser', Math.max(prev.a * 16, sec.a * 16 - 16), P), l: Math.min(16, sec.a * 16 - prev.a * 16), v: 0.32 });
        fxs.push({ ...fxNew('impact', sec.a * 16, P), v: 0.35 });
      } /* building into a chorus or drop, a hit on its first beat */ else if (prev)
        fxs.push({ ...fxNew('sweepDown', sec.a * 16, P), l: 8, v: 0.28 });
    });
    if (!fxs.length) fxs.push({ ...fxNew('sweepUp', (N - 1) * 16, P), v: 0.3 });
    const t = mkTrack('fx', { id: S.nextId++, off: 0, len: N, lenSet: true, rep: false });
    t.fxs = fxs.sort((a, c) => a.s - c.s);
    add.push(t);
    got.push('transitions');
  }
  let after = null;
  if (ar) {
    after = arrangeAfter(ar, secs, N, miss, add, ok, P);
    if (miss.includes('fx') && after.done.includes('lift')) got.push('transitions');
    if (miss.includes('mix') && after.done.includes('dark')) got.push('a mix effect');
  } else if (miss.includes('mix')) {
    const intro = secs.find((x) => x.name === 'Intro'),
      outro = secs.find((x) => x.name === 'Outro'); /* on a real moment: an intro opening up, an outro closing, else the last bar */
    const [a, len, nodes] = intro
      ? [
          intro.a,
          intro.b - intro.a,
          [
            { t: 0, v: 0.55 },
            { t: 1, v: 0 },
          ],
        ]
      : outro
        ? [
            outro.a,
            outro.b - outro.a,
            [
              { t: 0, v: 0 },
              { t: 1, v: 0.55 },
            ],
          ]
        : [
            N - 1,
            1,
            [
              { t: 0, v: 0 },
              { t: 0.85, v: 0.28 },
              { t: 1, v: 0 },
            ],
          ];
    const t = mkTrack('mix', { id: S.nextId++, off: a * 16, len, lenSet: true, rep: false });
    t.mfx = { k: 'lp', curve: { nodes, curves: nodes.slice(1).map(() => null) }, params: {} };
    t.picked = true;
    add.push(t);
    got.push('a mix effect');
  }
  if (!add.length && !grown && !arrange) return false;
  /* no Verse / Chorus labels unless they really differ (owner, 4 Dec) */
  const labelled = marked && (!ar || ar.done.length > 0);
  if (labelled) S.secs = secs.map((x) => ({ a: x.a, b: x.b, name: x.name }));
  S.tracks.push(...add);
  keyCache = null;
  S.tracks.forEach((t) => {
    t._dirty = true;
  });
  Object.values(lanes).forEach((t) => {
    if (t && t.id)
      try {
        autoOct(t);
      } catch (e) {}
  });
  warmSounds();
  save();
  flushSave();
  if (P) mem.used = mem.used.concat(P.shape).slice(-(Object.keys(SHAPES).length - 1));
  mem.after = hist.cur; /* Another version shows while the song is still exactly this */
  s2.finishMem = mem;
  renderTracks();
  scheduleRender();
  const list = got.length > 1 ? got.slice(0, -1).join(', ') + ' and ' + got[got.length - 1] : got[0] || 'nothing new',
    names = [...new Set(secs.map((x) => x.name))];
  toast(
    ar && labelled
      ? `Your loop is now a song: ${secs.map((x) => x.name).join(', ')}. Another version tries a different one.`
      : `Added ${list}${labelled ? `, in sections: ${names.join(', ')}` : ''}. Undo takes it out.`,
    5600,
  );
  track(
    'finish_song',
    (opts.again ? ['again'] : [])
      .concat(ar ? ['arranged', P.shape, (after && after.layer) || ''] : [])
      .concat(got)
      .join(' ')
      .replace(/[^A-Za-z ]/g, '')
      .slice(0, 40),
    add.length,
  ); /* usage: what Finish song added, and how many parts (counted from 3 Dec) */
  return true;
}
/* Another version (owner, 5 Dec): back to the song as it was before Finish song, then finished again with a different shape and choices.
   Shown while the finished song is unchanged; Undo still goes back to the song before Finish song. */
const finishAgainOn = () =>
  !!(typeof s2 !== 'undefined' && s2.finishMem && s2.finishMem.after && hist.cur === s2.finishMem.after && !saveTimer);
async function finishAgain() {
  flushSave();
  const mem = s2.finishMem;
  if (!mem || !mem.before || !finishAgainOn()) {
    renderTracks();
    return false;
  } /* the song was changed since: nothing is undone behind your back */
  await restoreSnap(mem.before);
  if (hist.undo[hist.undo.length - 1] === mem.before) hist.undo.pop();
  hist.cur = mem.before;
  hist.redo = [];
  return finishSong({ again: true });
}

/* ---- Chords and bass from data (round 24; owner: "account for rhythm, not just the progression"). noodle/harmony.json is learned from
   ~15,000 public-domain and CC0 songs in 4/4 (PDMX; modern genres weighted up; eval/musical_train/extract_harm.py, train_harm.py):
     prog: 4-bar progressions with their own harmonic rhythm (where each chord starts and how long it lasts), per mode, in semitones above
           the key; only ones Noodle plays exactly as written (a root in the key keeps the key's own chord, one outside is major);
     bass: 1-bar bass patterns: each note's start, length, interval above the chord under it, octave against the bar's first note;
     comp: 1-bar rhythms of where the accompaniment strikes (for keys).
   Picks are spread across each list (weight^0.6), and progressions with 3+ chords are favoured, so it isn't always the plainest one. ---- */
let HARM = null,
  harmLoad = null;
function loadHarmony() {
  return (
    harmLoad ||
    (harmLoad = fetch(new URL('harmony.json', location.href))
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        HARM = j;
        return j;
      })
      .catch(() => {
        harmLoad = null;
        return null;
      }))
  );
}
const wpick = (list, f) => {
  const w = list.map((x) => Math.pow(Math.max(1e-6, f ? f(x) : x[1]), 0.6));
  let t = w.reduce((a, b) => a + b, 0),
    r = Math.random() * t;
  for (let i = 0; i < list.length; i++) {
    if ((r -= w[i]) <= 0) return list[i];
  }
  return list[list.length - 1];
};
/* a 4-bar progression in key K: [{s,l,p}] roots (pitch class in octave 4 for chord parts) */
function harmProg(K) {
  if (!HARM) return null;
  const md = K.set.includes(3) && !K.set.includes(4) ? 'min' : 'maj',
    list = HARM.prog[md];
  if (!list || !list.length) return null;
  const [tpl] = wpick(list, (x) => x[1] * (new Set(x[0].split(',').map((e) => e.split(':')[2])).size >= 3 ? 1.6 : 1));
  return tpl.split(',').map((e) => {
    const [s, l, r] = e.split(':').map(Number);
    return { s, l, p: 48 + ((K.tonic + r) % 12) };
  });
}
/* keys strike in a learned rhythm inside each chord; pads hold */
function harmComp(chords, bars) {
  if (!HARM || !HARM.comp || !HARM.comp.length) return chords;
  const [mask] = wpick(HARM.comp.filter(([m]) => m & 1)),
    on = [];
  for (let i = 0; i < 16; i++) if (mask & (1 << i)) on.push(i);
  const out = [];
  for (const c of chords) {
    const hits = [];
    for (let s = c.s; s < c.s + c.l; s++) if (on.includes(s % 16) || s === c.s) hits.push(s);
    hits.forEach((s, i) => out.push({ s, l: (i < hits.length - 1 ? hits[i + 1] : c.s + c.l) - s, p: c.p }));
  }
  return out.filter((n) => n.s < bars * 16);
}
/* a bass line under chords [{s,l,p}] (roots), from a learned 1-bar pattern (a second one on each phrase's 4th bar); oct: the bass's lowest home */
function harmBass(chords, K, bars, oct) {
  if (!HARM || !HARM.bass) return null;
  const pats = HARM.bass.filter(([k]) => {
    const n = k.split(',').length;
    return n >= 2 && n <= 8;
  });
  if (!pats.length) return null;
  const parse = (k) =>
      k.split(',').map((e) => {
        const [s, l, iv, o] = e.split(':').map(Number);
        return { s, l, iv, o };
      }),
    A = parse(wpick(pats)[0]),
    B = parse(wpick(pats)[0]);
  const ink = (m) => K.set.includes((((m - K.tonic) % 12) + 12) % 12),
    snap = (m) => {
      for (const d of [0, -1, 1, -2, 2]) if (ink(m + d)) return m + d;
      return m;
    };
  const chordAt = (st) => chords.find((c) => st >= c.s && st < c.s + c.l),
    out = [];
  for (let bar = 0; bar < bars; bar++) {
    const pat = bar % 4 === 3 ? B : A;
    for (const n of pat) {
      const st = bar * 16 + n.s,
        c = chordAt(st);
      if (!c) continue;
      const root = oct + ((((Math.round(c.p) - oct) % 12) + 12) % 12);
      let p =
        n.iv === 0 || c.s === st
          ? root
          : n.iv === 7
            ? snap(root + 7)
            : n.iv === 3 || n.iv === 4
              ? ink(root + 4)
                ? root + 4
                : root + 3
              : snap(root + n.iv); /* a chord change always lands on its root */
      p += 12 * Math.max(-1, Math.min(1, n.o));
      if (p < oct - 5) p += 12;
      if (p > oct + 19) p -= 12;
      out.push({ s: st, l: Math.max(1, Math.min(n.l, (bar + 1) * 16 - st)), p, v: n.s % 4 === 0 ? 0.88 : 0.78 });
    }
  }
  return out.sort((a, b) => a.s - b.s).filter((n, i, a) => !i || n.s > a[i - 1].s);
}
/* Ways to record with pads (round 26-27; round 29, owner: they are ways to record into a track, not track types). Record on an instrument
   track asks once how to record into it (Mic or pads; remembered per track as tr.rin, changed with Record with in the track's sheet). A pad
   screen covers the Studio: four count-in clicks, then the song plays from the playhead's bar while you play, until Stop (up to 16 bars).
   Drum pads: one per kit sound, hits on the nearest 16th. Chord pads: the key's six chords, each held until the next tap, on the nearest 8th.
   Note pads: the key's notes over an octave. Tap a rhythm: one pad; the taps are the rhythm and Noodle picks the notes (genMelody), fitted to
   the song's chords. Play pad: across = notes in the key, up = brighter. The take becomes a new part on that track, in its sound and octave;
   nothing is added until Keep (one Undo). */
const TAP_MAX = 16;
const REC_WAYS = {
  kit: ['mic', 'drums'],
  keys: ['mic', 'chords', 'notes'],
  pad: ['mic', 'chords', 'notes'],
  arp: ['mic', 'chords', 'notes'],
  lead: ['mic', 'notes', 'xy'],
  bass: ['mic', 'notes', 'xy'],
}; /* Tap a rhythm removed (owner, 29 Nov: no good use; a different way to come later); a track set to it asks again */
const recWays = (inst) => REC_WAYS[inst] || ['mic'];
/* Keys, Pad and Arp: one "Pads" choice in the lists, opening on Chords; a Chords | Notes switch on the pad screen flips between them
   (owner, 4 Dec: "make sure the UI isn't getting too busy; defaults should be chords"). tr.rin still says which, remembered per track. */
const padBoth = (inst) => recWays(inst).includes('chords') && recWays(inst).includes('notes');
const recChoices = (inst) => recWays(inst).filter((w) => !(w === 'notes' && padBoth(inst)));
const recName = (inst, w) => (padBoth(inst) && (w === 'chords' || w === 'notes') ? 'Pads' : TAP_NAMES[w]);
const recOn = (inst, w, cur) => w === cur || (padBoth(inst) && w === 'chords' && cur === 'notes');
const recPick = (inst, w, cur) =>
  padBoth(inst) && w === 'chords' && cur === 'notes' ? 'notes' : w; /* Pads again keeps Notes if that was last */
const TAP_NAMES = { mic: 'Mic', drums: 'Drum pads', chords: 'Chord pads', notes: 'Note pads', rhythm: 'Tap a rhythm', xy: 'Play pad' };
const TAP_INFO = {
  mic: 'Hum, sing, whistle or beatbox.',
  drums: 'A big pad for each drum in your kit.',
  chords: 'The key’s chords as big pads.',
  pads: 'The key’s chords as big pads. Switch to its notes on the pad screen.',
  notes: 'A pad for each note in the key.',
  rhythm: 'Tap any rhythm. Noodle picks the notes, in the key.',
  xy: 'Slide across for notes, up for a brighter sound.',
};
const TAP_CENTER = { bass: 40, lead: 64, keys: 60, pad: 57, arp: 62 }; /* where each instrument's notes sound best (MIDI) */
let tapIn = null;
function padChords(K, T) {
  const sc = SCALES[PARENT[K.scale] || K.scale] || SCALES.major,
    out = [],
    zone = (CHORD_ZONE[T.inst] || 60) - 12 * T.oct + 12 * (T.po || 0);
  const near = (pc) => zone - 6 + ((((pc - (zone - 6)) % 12) + 12) % 12),
    qual = (ps) => [(((ps[1] - ps[0]) % 12) + 12) % 12, (((ps[2] - ps[0]) % 12) + 12) % 12];
  for (let d = 0; d < 7; d++) {
    const pc = (K.tonic + sc[d]) % 12,
      root = near(pc),
      [third, fifth] = qual(chordTones(root, 'triad'));
    out.push({ root, pc, m: third === 3, name: NOTE_NAMES[pc] + (fifth === 6 ? 'dim' : third === 3 ? 'm' : '') });
  } /* the key's seven chords (owner, 4 Dec: the diminished one too) */
  /* and one common chord from outside the key (owner, 4 Dec), subtly marked: in a major key the major chord a whole step below the key
     chord ("flat seven", B♭ in C), else the one a fourth up minor (iv) or the flat six; in a minor key the fifth as a major chord (E in
     A minor), else the fourth major or the flat seven */
  const tonicMinor = out[0].m,
    cands = tonicMinor
      ? [
          [7, 'M'],
          [5, 'M'],
          [10, 'M'],
        ]
      : [
          [10, 'M'],
          [5, 'm'],
          [8, 'M'],
        ];
  for (const [iv, cq] of cands) {
    const pc = (K.tonic + iv) % 12;
    if (out.some((c) => c.pc === pc && c.m === (cq === 'm'))) continue; /* already one of the key's chords */
    out.push({ root: near(pc), pc, cq, out: true, name: NOTE_NAMES[pc] + (cq === 'm' ? 'm' : '') });
    break;
  }
  const cols = Math.ceil(out.length / 2);
  out.forEach((c, i) => {
    c.row = i < cols ? 2 : 1;
    c.col = i < cols ? i + 1 : i - cols + 1;
  }); /* like the note pads: 4 across, the first four on the bottom row */
  out.cols = cols;
  return out;
}
/* Drum pads: one per drum in your kit, 8 at a time (owner, 29 Nov: two sets of 8, Drums and Percussion, so the pads stay big; a third
   set when the kit has more than 16) */
const PAD_SETS = ['Drums', 'Percussion', 'More'];
/* the main drums always on the first set, whatever you add or remove (owner, 4 Dec: kick and snare ended up on different sets); the
   rest after them, 8 to a set */
const PAD_MAIN = ['kick', 'snare', 'clap', 'hat', 'openhat', 'crash', 'rim', 'ride'];
function padDrumSets() {
  const sl = S.kit.slots,
    main = sl.filter((x) => PAD_MAIN.includes(x.sound)).sort((a, b) => PAD_MAIN.indexOf(a.sound) - PAD_MAIN.indexOf(b.sound)),
    first = main.slice(0, 8),
    rest = sl.filter((x) => !first.includes(x)),
    sets = [first];
  for (let i = 0; i < rest.length; i += 8) sets.push(rest.slice(i, i + 8));
  return sets.filter((x) => x.length).slice(0, PAD_SETS.length);
}
const padSetCount = () => padDrumSets().length;
function tapDrumPads(set = 0) {
  return (padDrumSets()[set] || []).map((sl) => ({
    id: sl.id,
    name: slotLabel(sl.id),
    v: sl.sound === 'kick' ? 1 : sl.sound === 'hat' ? 0.75 : 0.9,
  }));
}
/* the pads in two halves with a thin strip between them (owner, 4 Dec): swiping the strip, or a fast swipe from a pad, moves to the next
   octave (Note and Chord pads) or the next set (Drum pads); the strip shows where you are as dots */
function tapPadsHTML(T) {
  const btn = (c, i) =>
      `<button class="ti-pad${c.out ? ' ti-out' : ''}" data-i="${i}"${c.col ? ` style="grid-column:${c.col}"` : ''} aria-label="${nxEsc(c.name)}${T.kind === 'chords' ? ' chord' : ''}">${nxEsc(c.name)}</button>`,
    all = T.pads.map((c, i) => [c, i]),
    rowed = T.pads.cols != null /* Note and Chord pads: two rows, low on the bottom */,
    cols = rowed ? T.pads.cols : 2,
    rows = Math.ceil(T.pads.length / 2),
    top = rowed ? all.filter(([c]) => c.row === 1) : all.slice(0, 2 * Math.ceil(rows / 2)),
    bot = rowed ? all.filter(([c]) => c.row === 2) : all.slice(2 * Math.ceil(rows / 2)),
    half = (ps) =>
      ps.length
        ? `<div class="ti-half" style="grid-template-columns:repeat(${cols},1fr);flex:${rowed ? 1 : Math.ceil(ps.length / 2)}">${ps.map(([c, i]) => btn(c, i)).join('')}</div>`
        : '';
  return half(top) + padStripHTML(T) + half(bot);
}
/* the pages a swipe moves through: octaves (Note and Chord pads, 2 up and 2 down where the instrument still sounds right) or pad sets */
function padPages(T) {
  if (T.kind === 'drums') return [...Array(padSetCount()).keys()];
  const out = [];
  for (let po = -2; po <= 2; po++) {
    const ps = T.kind === 'notes' ? tapNotePads(T.K, { ...T, po }).map((c) => c.p) : padChords(T.K, { ...T, po }).map((c) => c.root);
    if (!ps.length) continue;
    const lo = Math.min(...ps) + 12 * T.oct,
      hi = Math.max(...ps) + 12 * T.oct + (T.kind === 'chords' ? 7 : 0);
    if (po === 0 || (lo >= (T.inst === 'bass' ? 12 : 23) && hi <= 100)) out.push(po); /* Bass down to octave 0 (owner, 4 Dec) */
  }
  return out;
}
const padPage = (T) => (T.kind === 'drums' ? T.set || 0 : T.po || 0);
function padStripHTML(T) {
  if (T.kind !== 'notes' && T.kind !== 'chords' && T.kind !== 'drums') return '';
  const pg = padPages(T);
  if (pg.length < 2) return '';
  const lbl = T.kind === 'drums' ? 'Swipe for the other pads' : 'Swipe for another octave';
  return `<div class="ti-strip" role="group" aria-label="${lbl}">${pg.map((x) => `<span class="ti-dot${x === padPage(T) ? ' on' : ''}"></span>`).join('')}</div>`;
}
/* one page along: dir +1 = swiped left (higher, or the next set), -1 = swiped right */
function padSwipe(T, dir, still) {
  if (!T || tapIn !== T) return false;
  const pg = padPages(T),
    at = pg.indexOf(padPage(T)),
    nx = pg[at + dir];
  const box = document.querySelector('#tapIn .ti-pads');
  if (nx == null) {
    if (box) {
      box.classList.remove('ti-edge-l', 'ti-edge-r');
      void box.offsetWidth;
      box.classList.add(dir > 0 ? 'ti-edge-l' : 'ti-edge-r');
    }
    return false;
  }
  if (T.kind === 'drums') {
    if (T.state === 'count' || T.state === 'take') return false; /* like the Drums / Percussion buttons */
    padSetSet(T, nx, dir, still);
    track('take', 'drums pad swipe', 1);
    return true;
  }
  T.po = nx;
  S.tracks.filter((t) => s2LaneId(t) === T.L.id).forEach((t) => (t.po = nx)); /* remembered with the track */
  save();
  T.pads = T.kind === 'notes' ? tapNotePads(T.K, T) : padChords(T.K, T);
  if (box) {
    T.pads.forEach((c, i) => {
      const b = box.querySelector(`.ti-pad[data-i="${i}"]`);
      if (b) {
        b.textContent = c.name;
        b.setAttribute('aria-label', c.name + (T.kind === 'chords' ? ' chord' : ''));
      }
    }); /* the same buttons (a finger may be holding one: its note keeps sounding), new notes */
    box.querySelectorAll('.ti-dot').forEach((d, j) => d.classList.toggle('on', pg[j] === nx));
    padLitSync(T);
    if (!still) padSlide(box, dir);
  }
  track('take', T.kind + ' pad octave ' + (nx > 0 ? '+' : '') + nx, 1);
  return true;
}
function padSlide(box, dir) {
  box.classList.remove('ti-in-l', 'ti-in-r', 'ti-edge-l', 'ti-edge-r');
  void box.offsetWidth;
  box.classList.add(dir > 0 ? 'ti-in-l' : 'ti-in-r');
}
/* The pages follow the finger (owner, 4 Dec: "genuinely responsive to the finger movement"): drag sideways on the strip, or on a pad once
   the finger has moved a little (its note keeps sounding), and the pads move with it while the next octave or set comes in from the side;
   drag back and it goes back; let go past a third of the way (or with a quick flick) to land on it, otherwise it springs back. At the
   last page the pads only give a little. One drag at a time. */
let padDrag = null;
const PAD_GAP = 16;
function padDragStart(T, e, fromPad, pad = null) {
  if (!T || T.kind === 'xy') return;
  if (padDrag && (padDrag.on || padDrag.id === e.pointerId)) return; /* a finger already dragging keeps the drag; a finger only
    holding a note doesn't: the newest finger can swipe (owner, 4 Dec: hold a note with one finger, swipe with another) */
  const box = document.querySelector('#tapIn .ti-pads');
  if (!box || !box.querySelector('.ti-strip')) return;
  padDrag = {
    T,
    box,
    id: e.pointerId,
    x0: e.clientX,
    fromPad,
    pad,
    on: false,
    dir: 0,
    nx: null,
    ghost: null,
    pts: [{ t: e.timeStamp, x: e.clientX }],
  };
}
function padGhost(D, dir) {
  if (D.ghost) D.ghost.remove();
  D.ghost = null;
  D.dir = dir;
  const T = D.T,
    pg = padPages(T),
    nx = pg[pg.indexOf(padPage(T)) + dir];
  D.nx = T.kind === 'drums' && (T.state === 'count' || T.state === 'take') ? null : nx; /* drum sets don't change during a take */
  if (D.nx == null) return;
  const F = T.kind === 'drums' ? { ...T, set: D.nx, pads: tapDrumPads(D.nx) } : { ...T, po: D.nx };
  if (T.kind === 'notes') F.pads = tapNotePads(T.K, F);
  else if (T.kind === 'chords') F.pads = padChords(T.K, F);
  const g = document.createElement('div');
  g.className = 'ti-ghost';
  g.innerHTML = tapPadsHTML(F);
  g._pads = F.pads;
  g._pg = D.nx;
  g.querySelectorAll('.ti-pad').forEach((b) => {
    b.dataset.k = 'g' + D.nx + ':' + b.dataset.i;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      tapHit(b, e);
    }); /* the page peeking in plays while it shows (owner, 4 Dec: "any time the buttons are visible, they should be playable");
       its finger is lifted by padLiftPid wherever it ends */
  });
  D.box.appendChild(g);
  D.ghost = g;
  padLitSync(T);
}
function padDragPaint(D, dx, anim) {
  const W = D.box.getBoundingClientRect().width,
    t = anim ? 'transform 0.18s ease-out' : 'none',
    off = D.nx == null ? dx * 0.25 : dx; /* the last page: only a little give */
  D.box.querySelectorAll(':scope > .ti-half').forEach((h) => {
    h.style.transition = t;
    h.style.transform = off ? `translateX(${off}px)` : '';
  });
  if (D.ghost) {
    D.ghost.style.transition = t;
    D.ghost.style.transform = `translateX(${off + (D.dir > 0 ? W + PAD_GAP : -(W + PAD_GAP))}px)`;
  }
}
function padDragMove(e) {
  const D = padDrag;
  if (!D || e.pointerId !== D.id) return;
  const dx = e.clientX - D.x0;
  D.pts.push({ t: e.timeStamp, x: e.clientX });
  while (D.pts.length > 2 && e.timeStamp - D.pts[0].t > 120) D.pts.shift();
  if (!D.on) {
    if (Math.abs(dx) < (D.fromPad ? 14 : 4)) return; /* a pad needs a real sideways move first, so playing never drags by accident */
    D.on = true;
    if (D.fromPad && D.pad != null && D.T.held && [...D.T.held.keys()].some((k) => k !== D.pad))
      padUnhit(
        D.T,
        D.pad,
      ); /* another finger is holding a note: this one was swiping, not playing (alone, a swipe from a pad keeps its note) */
  }
  const dir = dx < 0 ? 1 : -1;
  if (dir !== D.dir) padGhost(D, dir);
  padDragPaint(D, dx, false);
}
function padDragEnd(e) {
  const D = padDrag;
  if (!D || e.pointerId !== D.id) return;
  padDrag = null;
  if (!D.on) return;
  const dx = e.clientX - D.x0,
    W = D.box.getBoundingClientRect().width,
    p0 = D.pts[0],
    v = p0 && e.timeStamp > p0.t ? (e.clientX - p0.x) / (e.timeStamp - p0.t) : 0,
    go = D.nx != null && (Math.abs(dx) > W / 3 || (Math.abs(v) > 0.5 && Math.sign(v) === Math.sign(dx)));
  const done = () => {
    if (D.ghost) D.ghost.remove();
    D.box.querySelectorAll(':scope > .ti-half').forEach((h) => {
      h.style.transition = 'none';
      h.style.transform = '';
    });
  };
  if (!go) {
    padDragPaint(D, 0, true);
    setTimeout(done, 190);
    return;
  }
  D.box.querySelectorAll(':scope > .ti-half').forEach((h) => {
    h.style.transition = 'transform 0.18s ease-out';
    h.style.transform = `translateX(${D.dir > 0 ? -(W + PAD_GAP) : W + PAD_GAP}px)`;
  });
  D.ghost.style.transition = 'transform 0.18s ease-out';
  D.ghost.style.transform = 'translateX(0)';
  setTimeout(() => {
    if (tapIn !== D.T) return;
    padSwipe(D.T, D.dir, true);
    done();
  }, 190);
}
function tapPadsWire(el) {
  el.querySelectorAll('.ti-pad').forEach((b) => {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try {
        b.setPointerCapture(e.pointerId);
      } catch (_) {}
      tapHit(b, e);
      padDragStart(tapIn, e, true, padKey(b));
    });
    b.addEventListener('pointermove', padDragMove);
    const up = (e) => {
      padDragEnd(e);
      dawOff('p' + padKey(b), e);
      padLift(padKey(b), e);
    }; /* sliding off a pad no longer ends its note: lifting does (owner, 4 Dec) */
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
  });
  const st = el.querySelector('.ti-strip');
  if (st) {
    st.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try {
        st.setPointerCapture(e.pointerId);
      } catch (_) {}
      padDragStart(tapIn, e, false);
    });
    st.addEventListener('pointermove', padDragMove);
    st.addEventListener('pointerup', padDragEnd);
    st.addEventListener('pointercancel', padDragEnd);
  }
}
/* The pad screen's Instrument and Sound (owner, 28 Nov; PADS.md): they do what the track's header menu does, for the whole track; only
   instruments this pad records into; a Pro sound is tried on the pad and needs Pro to keep the take; changed before or after a take, not
   during it (the instrument only before: a take is kept or retaken first). The Play pad also has Mod: what moving up changes (owner, 5 Dec:
   the ‹ › sound arrows made way for it; per track; PADS.md) */
const padInsts = (kind) => Object.keys(REC_WAYS).filter((k) => REC_WAYS[k].includes(kind) && INST[k]);
function tapPickHTML(T) {
  const live = T.state === 'count' || T.state === 'take',
    insts = padInsts(T.kind),
    snds = INST[T.inst].sounds,
    off = (b) => (b ? ' disabled' : '');
  return (
    (insts.length > 1
      ? `<select class="nx-txt ti-sel" id="tiInst" aria-label="Instrument"${off(live || T.state === 'review')}>${insts.map((k) => `<option value="${k}"${k === T.inst ? ' selected' : ''}>${nxEsc(INST[k].label)}</option>`).join('')}</select>`
      : '') +
    `<div class="ti-snd"><select class="nx-txt ti-sel" id="tiSnd" aria-label="Sound"${off(live)}>${snds.map((x) => `<option value="${nxEsc(x)}"${x === T.sound ? ' selected' : ''}>${nxEsc(x)}${proLocked(x) ? ' ✦' : ''}</option>`).join('')}</select>` +
    '</div>' +
    (T.kind === 'xy'
      ? `<div class="ti-mod"><span>Mod${s2Inf('What moving your finger up and down changes. ✦ needs Noodle Pro to keep the take.')}</span><select class="nx-txt ti-sel" id="tiMod" aria-label="Mod: what moving up changes"${off(live)}>${XY_MODS.map((m) => `<option value="${m.id}"${m.id === xyModOf(T.xyMod).id ? ' selected' : ''}>${nxEsc(m.label)}${m.pro && !isPro() ? ' ✦' : ''}</option>`).join('')}</select></div>`
      : '')
  );
}
/* the Play pad's Mod (what up changes), for the whole track; a Pro one is tried on the pad and needs Pro to keep the take, as a Pro sound.
   After a take, the take's up-and-down is moved onto the new choice and played again, so you can hear it each way. */
function padSetMod(T, id) {
  const M = xyModOf(id);
  if (T.kind !== 'xy' || T.state === 'count' || T.state === 'take' || M.id === xyModOf(T.xyMod).id) return;
  if (M.pro && !isPro()) {
    T.modTry = M.label;
    track('pro_try', 'mod ' + M.label);
  } else {
    T.modTry = null;
    flushSave();
    S.tracks
      .filter((t) => s2LaneId(t) === T.L.id && t !== T.tr)
      .forEach((t) => {
        if (M.id === 'tn') delete t.xyMod;
        else t.xyMod = M.id;
      });
    save();
  }
  T.xyMod = M.id;
  padBusClose(T);
  track('take', 'play pad mod ' + M.id, 1); /* usage: which Mod the Play pad is used with */
  if (T.state === 'review' && T.tr) {
    const tr = T.tr,
      cur = Object.values(tr.mods || {})[0];
    tr.mods = {};
    if (cur) M.keys.forEach((k) => (tr.mods[k] = cur.map((q) => q.slice())));
    if (M.id === 'tn') tr.xyMod && delete tr.xyMod;
    else tr.xyMod = M.id;
    if (!M.keys.includes('tn')) (tr.notes || []).forEach((n) => delete n.tn);
    tr._dirty = true;
    tapStopPlay();
    tapPlay();
  }
  if (T.xy && T.xy.draw) T.xy.draw();
  tapUI();
}
/* the Chords | Notes switch: remembered for the track (Record with), the pads open again the other way */
function padSetWay(T, way) {
  if (T.state !== 'ready' || !padBoth(T.inst)) return;
  flushSave();
  T.L.tracks.forEach((t) => {
    t.rin = way;
  });
  save();
  track('take', `${T.inst} pads ${way}`, 1);
  tapOpen(way, T.L.id);
}
function tapSetsHTML(T) {
  if ((T.kind === 'chords' || T.kind === 'notes') && padBoth(T.inst)) {
    const off = T.state !== 'ready' ? ' disabled' : ''; /* not during a take or with one waiting for Keep */
    return ['chords', 'notes']
      .map(
        (w) =>
          `<button class="nx-ghost ti-set" data-way="${w}" aria-pressed="${w === T.kind}"${off}>${w === 'chords' ? 'Chords' : 'Notes'}</button>`,
      )
      .join('');
  }
  if (T.kind !== 'drums' || padSetCount() < 2) return '';
  const live = T.state === 'count' || T.state === 'take';
  return PAD_SETS.slice(0, padSetCount())
    .map(
      (n, i) =>
        `<button class="nx-ghost ti-set" data-set="${i}" aria-pressed="${i === (T.set || 0)}"${live ? ' disabled' : ''}>${n}</button>`,
    )
    .join('');
}
/* Your voice on the pad: made from a sung take right away (otherwise the pad would play Choir until the part is first played);
   with no sung take in the song, say so instead of quietly playing Choir */
function padYv(T) {
  if (T.sound !== 'Your voice' || S.yv) return;
  const ok = yvCapture();
  track('take', 'Your voice on pad ' + (ok ? 'made' : 'no take'), 1);
  if (!ok) toast('Sing a take first: Your voice is made from your singing. Until then this part plays Choir.');
}
async function padSetSound(T, x) {
  if (!x || x === T.sound) return;
  if (x === 'Your voice' && !S.yv && !yvCapture()) {
    toast(YV_NEED);
    track('take', 'Your voice on pad no take', 1);
    const sel = $('tiSnd');
    if (sel) sel.value = T.sound; /* stays on the sound you had (owner, 4 Dec) */
    return;
  }
  const lane = S.tracks.filter((t) => s2LaneId(t) === T.L.id);
  if (SAMPLED[x] && !smpReady(x)) await Promise.race([loadSampled(x), new Promise((r) => setTimeout(r, 1500))]);
  if (tapIn !== T) return;
  if (proLocked(x)) {
    T.proTry = x; /* tried on the pad only; the track keeps its sound unless the take is kept with Pro */
    track('pro_try', x);
    if (T.tr) {
      T.tr.sound = x;
      T.tr._dirty = true;
    }
  } else {
    T.proTry = null;
    flushSave();
    lane.forEach((t) => {
      pvForget(t, ['sound']);
      t.picked = true;
      t.sound = x;
      delete t.kp;
      t._dirty = true;
    });
    save();
    renderTracks();
  }
  T.sound = x;
  padBusClose(T);
  padYv(T);
  track('take', T.inst + ' ' + T.kind + ' sound', 1); /* usage: the pad screen's sound picker is used */
  if (T.state === 'review' && T.tr) {
    tapStopPlay();
    tapPlay();
  } else scheduleRender();
  tapUI();
}
async function padSetInst(T, k) {
  if (k === T.inst || T.state !== 'ready') return;
  flushSave();
  S.tracks.filter((t) => s2LaneId(t) === T.L.id).forEach((t) => changeInst(t, k));
  track('take', k + ' ' + T.kind + ' instrument', 1);
  await tapOpen(T.kind, T.L.id); /* the pads for the new instrument (its range, its sounds) */
}
function padSetSet(T, i, dir, still) {
  if (T.state === 'count' || T.state === 'take' || i === (T.set || 0)) return;
  const was = T.set || 0;
  T.set = i;
  T.pads = tapDrumPads(i);
  const box = document.querySelector('#tapIn .ti-pads');
  if (box) {
    box.innerHTML = tapPadsHTML(T);
    tapPadsWire(box);
    if (!still) padSlide(box, dir || (i > was ? 1 : -1));
  }
  tapUI();
}
/* Note pads: the key's notes over an octave (8 pads in a 7-note key), low to high from the bottom left, like a keypad; around where this
   instrument sounds best (a bass's pads are low) */
function tapNotePads(K, T) {
  const c = (TAP_CENTER[T.inst] || 64) - 12 * T.oct + 12 * (T.po || 0),
    base = c - 5 + ((((K.tonic - (c - 5)) % 12) + 12) % 12),
    out = [];
  for (let p = base; out.length < 9 && p <= base + 12; p++)
    if (K.set.includes((((p - K.tonic) % 12) + 12) % 12))
      out.push({ p, name: NOTE_NAMES[((p % 12) + 12) % 12] + (Math.floor((p + 12 * T.oct) / 12) - 1) }); /* with its octave: C4 */
  const cols = Math.ceil(out.length / 2);
  out.forEach((n, i) => {
    n.row = i < cols ? 2 : 1;
    n.col = i < cols ? i + 1 : i - cols + 1;
  });
  out.cols = cols;
  return out;
} /* the low half on the bottom row */
/* one held note on the track's sound: returns a release function */
/* The pads sound like the part they make (owner, 28 Nov: what you play live and what plays back in the timeline didn't sound the same).
   Live notes go through the lane's own volume, pan, reverb and effects (padBus), with its envelope, brightness, chord type, guitar strum,
   glide and loudness for chords exactly as the part is rendered (renderStem), and a lifted finger lets the sound ring out by its own release. */
function padBus(T) {
  liveIn();
  if (T.bus && T.bus.c === ctx) return T.bus.in;
  const f = T.first,
    g = ctx.createGain(),
    pn = ctx.createStereoPanner(),
    sd = ctx.createGain();
  g.channelCount = 2;
  g.channelCountMode = 'explicit';
  g.channelInterpretation =
    'speakers'; /* one-channel sounds made two-channel first, as a rendered part is: the pan would otherwise take 3 dB off them */
  g.gain.value = Math.pow((f.vol ?? 80) / 100, 1.6);
  pn.pan.value = (f.pan || 0) / 100;
  sd.gain.value = Math.pow((f.send ?? 15) / 100, 1.5); /* trackGain without mute or solo: you hear what you play */
  let inp = g;
  const fx = INST[T.inst].kind === 'pitched' ? tfxChain(ctx, f) : null;
  if (fx) {
    fx.output.connect(g);
    inp = fx.input;
  }
  const mods = {},
    extra = [];
  if (T.kind === 'xy')
    for (const k of xyModOf(T.xyMod).keys) {
      const n = MODS[k].make(ctx);
      modOut(n).connect(inp);
      inp = modIn(n);
      mods[k] = n;
      extra.push(modIn(n), modOut(n));
    } /* what the finger moves (the Mod picker), before the effects, as in the part (renderStem) */
  g.connect(pn);
  pn.connect(chain.input);
  pn.connect(sd);
  sd.connect(chain.revIn);
  T.bus = { c: ctx, in: inp, mods, nodes: [g, pn, sd].concat(fx ? [fx.input, fx.output] : [], extra) };
  return inp;
}
/* the take's curves inside the part (steps 0..span); a part made over again by another layer keeps its old curve outside the new one */
function padMods(T, span) {
  const o = {};
  for (const k in T.mod || {}) {
    const L = T.mod[k].filter((q) => q[0] < span);
    if (L.length) o[k] = L;
  }
  return o;
}
function modsMerge(tr, m) {
  for (const k in m) {
    const nw = m[k],
      a = nw[0][0],
      b = nw[nw.length - 1][0],
      old = modPts(tr, k) || [];
    tr.mods = tr.mods || {};
    tr.mods[k] = old
      .filter((q) => q[0] < a || q[0] > b)
      .concat(nw)
      .sort((x, y) => x[0] - y[0]);
  }
}
/* a pad setting moved: heard now, and kept in a take (T.mod: one curve per setting; see MODS) */
function padMod(T, k, v, jump, e) {
  const M = MODS[k];
  padBus(T);
  const n = T.bus.mods[k];
  if (n) {
    const p = M.param(n),
      t = ctx.currentTime;
    p.cancelScheduledValues(t);
    if (jump) p.setValueAtTime(M.map(v), t);
    else p.setTargetAtTime(M.map(v), t, M.tau);
  }
  if ((T.state !== 'take' && T.state !== 'count') || !T.start) return;
  const late = Math.min(0.1, Math.max(0, (performance.now() - ((e && e.timeStamp) || performance.now())) / 1000)),
    at = ctx.currentTime - late - T.lat;
  if (at < T.start - 0.15 || at >= T.end) return;
  const st = Math.max(0, (at - T.start) / stepDur()),
    L = (T.mod[k] = T.mod[k] || []),
    q = L[L.length - 1];
  if (!jump && q && Math.abs(q[1] - v) < 0.01) return;
  if (!jump && q && st - q[0] < 0.05) {
    q[1] = v;
    return;
  } /* about 20 points a beat at most: enough for any sweep */
  L.push([+st.toFixed(3), v, jump ? 1 : 0]);
}
function padBusClose(T) {
  const B = T && T.bus;
  if (!B) return;
  T.bus = null;
  Object.values(B.mods || {}).forEach(modStop);
  setTimeout(
    () =>
      B.nodes.forEach((n) => {
        try {
          n.disconnect();
        } catch (e) {}
      }),
    4000,
  );
}
/* pitches (before the octave) held for up to dur seconds; from: the pitch it slides from (glide sounds). Returns a release function. */
function padVoice(T, ps, v, dur, tone, from = null) {
  ensureCtx();
  const out = ctx.createGain(),
    now = ctx.currentTime + 0.005,
    n = ps.length;
  out.connect(padBus(T));
  ENV_OVR = T.first.adsr || null;
  VOICE_INST = T.inst;
  try {
    ps.forEach((m, j) =>
      voice(
        ctx,
        out,
        T.sound,
        now + (STRUM.has(T.sound) && n > 2 ? j * 0.013 : 0),
        dur,
        m + 12 * T.oct,
        v * (n > 1 ? 1.1 / Math.sqrt(n + 0.2) : 1),
        tone,
        from != null ? from + 12 * T.oct : null,
      ),
    );
  } catch (e) {
  } finally {
    ENV_OVR = null;
    VOICE_INST = null;
  }
  const r = (T.first.adsr || envDefault(T.sound)).r || 0.1;
  const rel = () => {
    const t = ctx.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(out.gain.value, t);
    out.gain.setTargetAtTime(0, t, r / 4);
    setTimeout(
      () => {
        try {
          out.disconnect();
        } catch (e) {}
      },
      (r * 1.5 + 0.5) * 1000,
    );
  };
  rel.duck = (on) => {
    const t = ctx.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(out.gain.value, t);
    out.gain.setTargetAtTime(on ? 0 : 1, t, on ? 0.012 : 0.008);
  }; /* silenced, not ended: a note taken over by a second finger comes back if that finger turns out to be a swipe */
  return rel;
}
const padTone = (T) => (T.first.tone ?? 50) / 100;
const padChord = (T, root, cq) =>
  notePitches(Object.assign({}, T.first, { inst: T.inst, sound: T.sound }), {
    p: root,
    s: 0,
    l: 8,
    v: 0.74,
    x: true,
    ...(cq ? { cq } : {}),
  });
function leadNote(T, p, dur, tone = padTone(T), from = null) {
  return padVoice(T, [p], 0.8, dur, tone, from);
}
/* taps into notes: the nearest 16th, each as long as its pad was held (owner, 4 Dec); two pads at once make a chord, except on Lead and
   Bass (mono): one note at a time, the newest wins, as heard live */
function tapNoteList(taps, span, mono = false) {
  const by = new Map();
  taps.forEach((x) => {
    const s = Math.min(span - 1, Math.round(x.st));
    if (mono) by.delete(s);
    by.set(mono ? s : s + ':' + x.p, { s, p: x.p, en: x.en });
  });
  const ns = [...by.values()].sort((a, b) => a.s - b.s || a.p - b.p),
    starts = [...new Set(ns.map((n) => n.s))];
  return ns.map((n) => {
    const nx = starts.find((s) => s > n.s),
      l =
        n.en != null
          ? Math.max(1, Math.min(span, Math.round(n.en)) - n.s) /* as long as the pad was held, to the nearest 16th (at least one) */
          : Math.max(1, (nx ?? span) - n.s); /* still held when the take ended: to the end */
    return { s: n.s, l: Math.min(l, span - n.s, mono && nx != null ? nx - n.s : span), p: n.p, v: n.s % 4 === 0 ? 0.85 : 0.75, x: true };
  });
}
/* Play pad: across = the key's notes over two octaves (snapped), up = brighter. While a finger is down the note sounds; in a take, each note
   is kept with where it started and ended and how bright it was (nt.tn) */
function xyMount(T) {
  const box = $('tiXY'),
    cv = box.querySelector('canvas');
  const K = T.K,
    c = (TAP_CENTER[T.inst] || 64) - 12 * T.oct,
    lo = c - 9 + ((((K.tonic - (c - 9)) % 12) + 12) % 12),
    ps = [];
  for (let p = lo; p <= lo + 24; p++) if (K.set.includes((((p - K.tonic) % 12) + 12) % 12)) ps.push(p);
  T.xy = { ps, down: false, cur: null, rel: null, ev: [] };
  const draw = (fx, fy) => {
    const r = box.getBoundingClientRect(),
      dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) {
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
    } /* the height too: after a take the buttons below grow and the pad gets shorter (owner, 4 Dec: a second row of note names and a smear) */
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, r.width, r.height);
    const W = r.width / ps.length,
      cs = getComputedStyle(box),
      ink = cs.getPropertyValue('--s2-muted').trim() || '#9299a8',
      amb = cs.getPropertyValue('--s2-amber').trim() || '#f1c75b';
    g.font = '600 11px ' + (cs.getPropertyValue('--f-display').trim() || 'sans-serif');
    g.textAlign = 'center';
    ps.forEach((p, i) => {
      const tonic = (((p - K.tonic) % 12) + 12) % 12 === 0;
      g.fillStyle = tonic ? 'rgba(128,128,128,.16)' : 'rgba(128,128,128,.06)';
      if (i % 2 === 0 || tonic) g.fillRect(i * W, 0, W, r.height);
      g.fillStyle = ink;
      g.fillText(NOTE_NAMES[((p % 12) + 12) % 12], i * W + W / 2, r.height - 8);
    });
    g.textAlign = 'left';
    g.fillText(xyModOf(T.xyMod).up, 8, 16);
    if (fx != null) {
      g.fillStyle = amb;
      g.beginPath();
      g.arc(fx, fy, 18, 0, 7);
      g.globalAlpha = 0.35;
      g.fill();
      g.globalAlpha = 1;
      g.beginPath();
      g.arc(fx, fy, 7, 0, 7);
      g.fill();
    }
  };
  T.xy.draw = draw;
  requestAnimationFrame(() => draw());
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => {
      if (tapIn !== T || !box.isConnected) return ro.disconnect();
      if (!T.xy.down) draw(); /* redrawn clean when the pad changes size */
    });
    ro.observe(box);
  }
  const at = (e) => {
    const r = box.getBoundingClientRect(),
      x = clamp(e.clientX - r.left, 0, r.width - 0.01),
      y = clamp(e.clientY - r.top, 0, r.height);
    return { x, y, p: ps[Math.floor((x / r.width) * ps.length)], tn: +clamp(1 - y / r.height, 0, 1).toFixed(2) };
  };
  /* up and down sweeps the brightness while you play, and the sweep is kept with the part (tr.mods.tn) so it plays back as played; each
     note also starts with the brightness it began with (nt.tn); sliding to the next note glides on glide sounds */
  const play = (c, e, down) => {
    const X = T.xy;
    const MK = xyModOf(T.xyMod).keys,
      tn = MK.includes('tn') ? c.tn : undefined; /* each note starts as bright as the finger was, when up is Brightness */
    X.tn = c.tn;
    MK.forEach((k) => padMod(T, k, c.tn, !!down, e));
    if (X.cur !== c.p) {
      const from = X.cur != null && GLIDE.has(T.sound) ? X.cur : null;
      if (X.rel) X.rel();
      X.cur = c.p;
      X.rel = dawQuiet() ? null : leadNote(T, c.p, 8, tn, from);
      tapMark(T, c.p, tn, e);
      if (dawLive()) dawOn('xy', [c.p + 12 * T.oct], 100, e);
    }
    if (dawLive()) {
      const v = Math.round(c.tn * 127);
      if (v !== DAW.cc) {
        DAW.cc = v;
        MK.forEach((k) => dawSend([0xb0, MODS[k].cc, v])); /* each setting on its own controller, as in MIDI export */
      }
    }
    draw(c.x, c.y);
  };
  box.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    ensureCtx();
    try {
      box.setPointerCapture(e.pointerId);
    } catch (_) {}
    T.xy.down = true;
    T.xy.pid =
      e.pointerId; /* the newest finger plays; another finger already down is ignored until it lifts and lands again (owner, 4 Dec) */
    play(at(e), e, true);
  });
  box.addEventListener('pointermove', (e) => {
    if (!T.xy.down || e.pointerId !== T.xy.pid) return;
    play(at(e), e);
  });
  const up = (e) => {
    if (!T.xy.down || e.pointerId !== T.xy.pid) return;
    T.xy.down = false;
    xyOff(T, e);
    draw();
  };
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', up);
}
/* in a take: a note starts (p) or the finger lifts (p null), at the moment it was heard */
function tapMark(T, p, tn, e) {
  if ((T.state !== 'take' && T.state !== 'count') || !T.start) return;
  const late = Math.min(0.1, Math.max(0, (performance.now() - ((e && e.timeStamp) || performance.now())) / 1000)),
    at = ctx.currentTime - late - T.lat;
  if (at < T.start - 0.15 || at >= T.end) return;
  T.taps.push({ st: Math.max(0, (at - T.start) / stepDur()), p, tn });
}
function xyOff(T, e) {
  dawOff('xy', e);
  const X = T && T.xy;
  if (!X) return;
  if (X.rel) {
    X.rel();
    X.rel = null;
  }
  if (X.cur != null) {
    tapMark(T, null, null, e);
    X.cur = null;
  }
}
function xyNotes(T, span) {
  const out = [];
  let cur = null;
  for (const ev of T.taps) {
    const s = Math.min(span, Math.round(ev.st));
    if (cur) {
      cur.l = s - cur.s;
      if (cur.l < 1 && ev.p == null) cur.l = 1;
      /* a quick tap is a 16th */ if (cur.l >= 1) out.push(cur);
      cur = null;
    }
    if (ev.p != null && s < span) cur = { s, l: 1, p: ev.p, v: 0.8, tn: ev.tn, x: true };
  }
  if (cur) {
    cur.l = Math.max(1, span - cur.s);
    out.push(cur);
  }
  /* fast slides: a note shorter than a 16th gave its step to the next one; same pitch twice in a row is one note */
  const m = [];
  for (const n of out) {
    const pv = m[m.length - 1];
    if (pv && pv.p === n.p && pv.s + pv.l === n.s) {
      pv.l += n.l;
      continue;
    }
    if (pv && pv.s + pv.l > n.s) pv.l = Math.max(1, n.s - pv.s);
    m.push(n);
  }
  return m.filter((n) => n.l >= 1 && n.s < span).map((n) => ({ ...n, l: Math.min(n.l, span - n.s) }));
}
/* Send to computer (noodle/DAW.md): in the iPhone app, the pads also send MIDI, so a DAW on a computer (Ableton, Logic…) records what you
   play, like a keyboard. Notes, chords and the Play pad on channel 1 (the Play pad's up = brightness as CC 74), drums on channel 10 with the
   MIDI export's General MIDI notes. While it's on, the pads are quiet on the phone unless Sound on the phone is on. The app sends the MIDI
   (MidiOut in NoodleWebApp.swift) and says what it's connected to and the touch-to-send delay (window.noodleMidi). */
const dawOk = () => !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.noodleNative);
const DAW = { on: false, here: false, dests: null, med: 0, worst: 0, n: 0, sent: 0, held: new Map(), cc: -1, linked: false, wantMs: false };
try {
  DAW.on = localStorage.getItem('noodle.daw') === '1';
  DAW.here = localStorage.getItem('noodle.dawHere') === '1';
} catch (e) {}
const dawLive = () => dawOk() && DAW.on && !!tapIn && tapIn.kind !== 'rhythm';
const dawQuiet = () => dawLive() && !DAW.here; /* the pad's own sound stays off: the DAW plays it */
function dawSend(b, e) {
  const m = { type: 'midi', b };
  if (e && e.timeStamp) {
    m.sentMs = performance.timeOrigin + performance.now();
    m.lateMs = Math.min(100, Math.max(0, performance.now() - e.timeStamp));
  }
  native(m);
}
function dawOn(key, notes, vel, e, ch = 0) {
  dawOff(key, e);
  DAW.held.set(key, { notes, ch });
  notes.forEach((n) => dawSend([0x90 | ch, clamp(Math.round(n), 0, 127), vel], e));
  DAW.sent += notes.length;
}
function dawOff(key, e) {
  const h = DAW.held.get(key);
  if (!h) return;
  DAW.held.delete(key);
  h.notes.forEach((n) => dawSend([0x80 | h.ch, clamp(Math.round(n), 0, 127), 0], e));
}
function dawAllOff() {
  [...DAW.held.keys()].forEach((k) => dawOff(k));
  DAW.cc = -1;
}
/* a pad pressed: what it sends (the same notes it sounds) */
function dawPad(T, c, i, e) {
  if (!dawLive() || !c) return;
  if (T.kind === 'notes') dawOn('p' + i, [c.p + 12 * T.oct], 100, e);
  else if (T.kind === 'chords')
    dawOn(
      'p' + i,
      padChord(T, c.root, c.cq).map((m) => m + 12 * T.oct),
      92,
      e,
    );
  else if (T.kind === 'drums') dawOn('p' + i, [drumNote(c.id)], Math.round((c.v || 0.9) * 120), e, 9);
}
const dawNames = () => (DAW.dests == null ? 'Checking…' : DAW.dests.length ? DAW.dests.join(', ') : 'Nothing yet');
function dawRowHTML() {
  return `<div class="ti-daw s2-g" id="tiDaw"><div class="ti-dawr"><label class="nx-chk"><input type="checkbox" id="tiDawOn" ${DAW.on ? 'checked' : ''}> <span>Send to computer${s2Inf('Your DAW (Ableton, Logic, FL Studio…) records what you play here, like a keyboard. Set up shows how to connect.')}</span></label><button class="nx-ghost ti-dawset" id="tiDawSet" type="button">Set up</button></div>
    <label class="nx-chk" id="tiDawHereL"${DAW.on ? '' : ' hidden'}><input type="checkbox" id="tiDawHere" ${DAW.here ? 'checked' : ''}> <span>Sound on the phone${s2Inf('Off: only your DAW plays the notes, so you don’t hear them twice.')}</span></label></div>`;
}
function dawRowWire() {
  const on = $('tiDawOn'),
    here = $('tiDawHere');
  if (!on) return;
  on.onchange = () => {
    DAW.on = on.checked;
    try {
      localStorage.setItem('noodle.daw', DAW.on ? '1' : '0');
    } catch (e) {}
    $('tiDawHereL').hidden = !DAW.on;
    if (!DAW.on) dawAllOff();
    else native({ type: 'midiState' });
    track('daw', DAW.on ? 'on' : 'off');
  };
  here.onchange = () => {
    DAW.here = here.checked;
    try {
      localStorage.setItem('noodle.dawHere', DAW.here ? '1' : '0');
    } catch (e) {}
    track('daw', DAW.here ? 'phone sound on' : 'phone sound off');
  };
  $('tiDaw').onclick = (e) => {
    const ib = e.target.closest('[data-info]');
    if (ib) {
      e.preventDefault();
      infoPop(ib);
    }
  };
  $('tiDawSet').onclick = () => dawSetup();
}
function dawMsText() {
  return DAW.n
    ? `Delay on this phone: ${Math.round(DAW.med)} ms (at worst ${Math.round(DAW.worst)} ms)`
    : 'Play a few notes to see the delay on this phone.';
}
/* how to connect: by cable (Mac), by Bluetooth, and a timing test */
function dawSetup() {
  native({ type: 'midiState' });
  track('daw', 'setup');
  nxSheet(`<h2>Connect to a computer</h2><p class="sub">Connected to: <b id="dawStat">${nxEsc(dawNames())}</b></p>
    <h3>By cable (Mac)</h3><ol class="daw-steps"><li>Plug the iPhone into the Mac with a USB cable.</li><li>On the Mac, open Audio MIDI Setup. Window → Show MIDI Studio. Click the iPhone, then Enable.</li><li>In your DAW, turn on the iPhone as a MIDI input and arm a MIDI track. Ableton: Settings → Link, Tempo &amp; MIDI → Track.</li></ol>
    <h3>By Bluetooth</h3><button class="nx-ghost" id="dawBt" type="button">Show Noodle over Bluetooth</button><p class="daw-steps">Then on the Mac: Audio MIDI Setup → MIDI Studio → the Bluetooth button → Connect next to this iPhone.</p>
    <h3>Timing test${s2Inf('Noodle sends 4 bars of 16th notes at 120 BPM. Record them in your DAW, then zoom in: each note should start on the grid.')}</h3><button class="nx-ghost" id="dawTest" type="button">Play a timing test</button>
    <p class="sub" id="dawMs">${dawMsText()}</p>`);
  $('nxSheet').onclick = (e) => {
    const ib = e.target.closest('[data-info]');
    if (ib) {
      e.preventDefault();
      infoPop(ib);
      return;
    }
    if (e.target.closest('#dawBt')) {
      native({ type: 'midiBluetooth' });
      track('daw', 'bluetooth');
    }
    if (e.target.closest('#dawTest')) {
      native({ type: 'midiTest', bpm: 120, bars: 4, note: 60 });
      track('daw', 'timing test');
      toast('Sending 4 bars of 16ths at 120 BPM');
    }
  };
}
/* from the app: what the phone is connected to, and the recent touch-to-send delay */
window.noodleMidi = (st) => {
  try {
    DAW.dests = Array.isArray(st.dests) ? st.dests.map(String) : [];
    DAW.med = +st.med || 0;
    DAW.worst = +st.worst || 0;
    DAW.n = +st.n || 0;
    const a = $('dawStat');
    if (a) a.textContent = dawNames();
    const b = $('dawMs');
    if (b) b.textContent = dawMsText();
    if (!DAW.linked && DAW.dests.some((n) => !/^Network Session/i.test(n))) {
      DAW.linked = true;
      track('daw', DAW.dests.some((n) => /IDAM/i.test(n)) ? 'connected cable' : 'connected other', DAW.dests.length);
    }
    if (DAW.wantMs && DAW.n) {
      DAW.wantMs = false;
      track('daw', 'delay ms', Math.round(DAW.med));
      track('daw', 'delay ms worst', Math.round(DAW.worst));
    }
  } catch (e) {}
};
function tapKeyName(K) {
  return NOTE_NAMES[K.tonic] + ' ' + (K.set.includes(3) && !K.set.includes(4) ? 'minor' : 'major');
}
/* the pad screen for one track (laneId): kind is how it records (drums, chords, notes, rhythm, xy) */
async function tapOpen(kind, laneId) {
  if (tapIn) tapClose();
  const L = s2Lane(laneId);
  if (!L) return;
  audioFresh(); /* a quiet moment: fresh audio if it has been running a while (owner, 4 Dec: the sound fell behind again) */
  ensureCtx();
  pvEnd(true);
  flushSave();
  if (playing) await togglePlay();
  const first = L.tracks[0],
    T = (tapIn = {
      kind,
      L,
      first,
      inst: first.inst,
      sound: first.sound,
      oct: first.oct || 0,
      po: clamp(
        Math.round(first.po != null ? +first.po || 0 : first.inst === 'bass' ? -1 : 0),
        -2,
        2,
      ) /* Bass starts an octave down, where the
        low end is (owner, 4 Dec) */ /* the pads' octave, remembered with the track */,
      state: 'ready',
      taps: [],
      tr: null,
      cur0: s2.cur || 0,
      bars0: S.bars,
      key0: [S.key, S.scale],
      sec0: s2.sec,
      timers: [],
    });
  if (proLocked(T.sound)) T.sound = INST[T.inst].sounds.find((x) => !proLocked(x));
  T.xyMod = xyModOf(first.xyMod).pro && !isPro() ? 'tn' : xyModOf(first.xyMod).id;
  if (SAMPLED[T.sound] && !smpReady(T.sound))
    await Promise.race([
      loadSampled(T.sound),
      new Promise((r) => setTimeout(r, 1500)),
    ]); /* a recorded instrument is loaded before the pads show (1.5 s at most), so the first touch is the real sound; it's normally loaded already (warmSounds) */
  if (tapIn !== T) return; /* closed or replaced while loading */
  {
    const K0 = currentKey(),
      pitched = S.tracks.some((t) => !t.guide && t.notes && t.notes.length && INST[t.inst].kind === 'pitched');
    if (kind !== 'drums' && (K0.none || !pitched)) {
      S.key = String(K0.none ? 0 : K0.tonic);
      S.scale = K0.none ? 'major' : K0.scale;
      keyCache = null;
      scaleCache = null;
    }
  } /* nothing pitched yet: the key is set now, so the chords don't change once notes arrive (kept only with the part) */
  s2.sec = null; /* a looping section must not jump back during the take */
  T.P = clamp(Math.floor((s2.cur || 0) + 1e-6), 0, 63);
  T.max = Math.min(TAP_MAX, 64 - T.P);
  T.nb = T.max;
  const K = currentKey();
  T.K = { ...K, set: SCALES[PARENT[K.scale] || K.scale] || K.set };
  if ((kind === 'notes' || kind === 'chords') && !padPages(T).includes(T.po)) T.po = 0; /* out of range for this key or instrument */
  T.pads = kind === 'drums' ? tapDrumPads() : kind === 'notes' ? tapNotePads(T.K, T) : kind === 'chords' ? padChords(T.K, T) : [];
  let el = $('tapIn');
  if (!el) {
    el = document.createElement('div');
    el.className = 's2-ed tapin';
    el.id = 'tapIn';
    $('s2Ed').insertAdjacentElement('afterend', el);
  }
  el.innerHTML = `<div class="s2-top s2-g"><button class="s2-ib" id="tiBack" aria-label="Back to the timeline"><svg class="nx-ico" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
    <div class="s2-edt"><b>${nxEsc(s2Name(L))}</b><small>${(kind === 'chords' || kind === 'notes') && padBoth(first.inst) ? '' : TAP_NAMES[kind] + ' · '}${kind === 'drums' ? S.bpm + ' BPM' : tapKeyName(T.K)} · from bar ${T.P + 1}</small></div>
    <button class="s2-ib" id="tiPlay" aria-label="Play the take" hidden></button></div>
    <div class="ti-pick s2-g" id="tiPick"></div>
    <div class="ti-sets s2-g" id="tiSets" role="group" aria-label="Pad set"></div><div class="ti-body">${kind === 'xy' ? '<div class="ti-xy" id="tiXY" role="application" aria-label="Play pad: across for notes, up for ${xyModOf(T.xyMod).say}"><canvas></canvas></div>' : kind !== 'rhythm' ? `<div class="ti-pads ti-k-${kind}">${tapPadsHTML(T)}</div>` : '<button class="ti-pad ti-one" id="tiOne" aria-label="Tap pad">Tap</button>'}</div>
    ${dawOk() && kind !== 'rhythm' ? dawRowHTML() : ''}<div class="s2-edh s2-g" id="tiHint"></div><div class="ti-bar s2-g" id="tiBar"></div>`;
  el.hidden = false;
  tapPadsWire(el);
  $('tiPick').onchange = (e) => {
    if (e.target.id === 'tiSnd') padSetSound(T, e.target.value);
    else if (e.target.id === 'tiInst') padSetInst(T, e.target.value);
    else if (e.target.id === 'tiMod') padSetMod(T, e.target.value);
  };
  $('tiPick').onclick = (e) => {
    const ib = e.target.closest('[data-info]');
    if (ib) {
      e.preventDefault();
      infoPop(ib);
    }
  };
  $('tiSets').onclick = (e) => {
    const w = e.target.closest('[data-way]');
    if (w && !w.disabled && w.dataset.way !== T.kind) return padSetWay(T, w.dataset.way);
    const b = e.target.closest('[data-set]');
    if (b && !b.disabled) padSetSet(T, +b.dataset.set);
  };
  dawRowWire();
  if (dawOk() && DAW.on) native({ type: 'midiState' });
  DAW.sent = 0;
  if (kind === 'xy') xyMount(T);
  padYv(T);
  $('tiBack').onclick = () => tapClose();
  $('tiPlay').onclick = () => {
    if (T.playing) tapStopPlay();
    else tapPlay();
  };
  $('tiBar').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'rec') tapRec();
    else if (a === 'stop') tapStopTake();
    else if (a === 'keep') tapKeep();
    else if (a === 'again') tapRec();
    else if (a === 'more') tapRec(true);
    else if (a === 'other') tapOther();
  };
  tapUI();
  if (kind === 'rhythm') {
    try {
      await loadMusical();
    } catch (e) {}
    try {
      await loadHarmony();
    } catch (e) {}
  }
  renderDirty();
}
function tapUI(msg) {
  const T = tapIn;
  if (!T) return;
  const hint = $('tiHint'),
    bar = $('tiBar'),
    pl = $('tiPlay');
  const H = {
    ready:
      T.kind === 'rhythm'
        ? 'Record, then tap a rhythm. Noodle picks the notes.'
        : T.kind === 'xy'
          ? `Slide across for notes, up for ${xyModOf(T.xyMod).say}.`
          : 'Tap a pad to hear it. Record to play along.',
    review: {
      chords: 'Each chord lasts until the next one.',
      rhythm: 'Your rhythm, with notes in the key.',
      drums: 'Add more plays this back while you tap another layer.',
      notes: 'Each note lasts until the next one. Add more for a second line.',
      xy: `Your notes, in the key, with the ${xyModOf(T.xyMod).label.toLowerCase()} you played.`,
    }[T.kind],
  };
  if (msg != null) hint.textContent = msg;
  else if (T.proTry && T.state === 'review' && !isPro())
    hint.textContent = `${T.proTry} is a Pro sound: keeping this take needs Noodle Pro.`;
  else if (T.modTry && T.state === 'review' && !isPro()) hint.textContent = `${T.modTry} is a Pro mod: keeping this take needs Noodle Pro.`;
  else if (H[T.state]) hint.textContent = H[T.state];
  {
    const pk = $('tiPick'),
      ts = $('tiSets');
    if (pk) pk.innerHTML = tapPickHTML(T);
    if (ts) {
      ts.innerHTML = tapSetsHTML(T);
      ts.hidden = !ts.innerHTML;
    }
  }
  const busy = T.state === 'count' || T.state === 'take';
  document.getElementById('tapIn').classList.toggle('live', busy);
  bar.innerHTML = busy
    ? '<button class="nx-ghost" data-a="stop">Stop</button>'
    : T.state === 'review'
      ? `<button class="nx-primary" data-a="keep">Keep</button><div class="ti-row"><button class="nx-ghost" data-a="again">Retake</button>${T.kind === 'rhythm' ? '<button class="nx-ghost" data-a="other">Other notes</button>' : T.kind === 'drums' || T.kind === 'notes' ? '<button class="nx-ghost" data-a="more">Add more</button>' : ''}</div>`
      : '<button class="nx-primary" data-a="rec">Record</button>';
  pl.hidden = T.state !== 'review';
  pl.setAttribute('aria-label', T.playing ? 'Stop' : 'Play the take');
  pl.innerHTML = T.playing
    ? '<svg class="nx-ico" viewBox="0 0 24 24"><path d="M7 5v14M17 5v14" stroke-width="3"/></svg>'
    : '<svg class="nx-ico" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8V4z" fill="currentColor"/></svg>';
}
/* a pad's own sound, on the track's sound: the chord, the note or the drum; a soft click for the rhythm pad (its notes aren't chosen yet) */
function tapSound(c) {
  ensureCtx();
  const T = tapIn,
    now = ctx.currentTime + 0.005;
  if (T.kind === 'notes')
    return INST[T.inst].kind === 'pitched' && chordsOn(Object.assign({}, T.first, { inst: T.inst }))
      ? padVoice(
          T,
          padChord(T, c.p),
          0.8,
          16,
          padTone(T),
        ) /* Keys, Pad, Arp: the chord the part will play (owner, 4 Dec: one note live, chords after) */
      : leadNote(T, c.p, 16); /* held until the finger lifts (padLift), like a MIDI keyboard */
  if (T.kind === 'drums') {
    try {
      drumHit(ctx, padBus(T), c.id, now, c.v, T.sound, padTone(T));
    } catch (e) {}
    return;
  }
  if (T.kind === 'chords')
    return padVoice(T, padChord(T, c.root, c.cq), 0.74, 16, padTone(T)); /* held until the finger lifts, like note pads */
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.frequency.value = 1800;
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.18, now + 0.002);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
  o.connect(g);
  g.connect(liveIn());
  o.start(now);
  o.stop(now + 0.05);
}
function tapHit(b, e) {
  const T = tapIn;
  if (!T) return;
  b.classList.remove('hit');
  void b.offsetWidth;
  b.classList.add('hit');
  const gh = b.closest('.ti-ghost'),
    k = padKey(b),
    c = T.kind === 'rhythm' ? null : ((gh && gh._pads) || T.pads)[+b.dataset.i]; /* a pad of the page peeking in plays too (owner, 4 Dec) */
  padLift(k, e); /* a pad pressed again without a lift seen: end the last press first */
  const stole = [];
  if ((T.kind === 'chords' || (T.kind === 'notes' && PAD_MONO.has(T.inst))) && T.held)
    T.held.forEach((h, j) => {
      if (h.ducked) return;
      h.ducked = true; /* one chord at a time; Bass, Keys and Pad one note (chord) at a time, the newest pad wins (owner, 4-5 Dec; Lead and Arp play several): the older one goes
        quiet (its recorded note ends) while its finger is still down; if the new finger turns out to be a swipe, it comes back (padUnhit) */
      if (h.rel && h.rel.duck) h.rel.duck(true);
      else if (h.rel) {
        h.rel();
        h.rel = null;
      }
      padTapEnd(T, h, e);
      stole.push(j);
    });
  const rel = !dawQuiet() ? tapSound(c) : null;
  if (T.kind === 'notes' || T.kind === 'chords') {
    (T.held || (T.held = new Map())).set(k, {
      rel: typeof rel === 'function' ? rel : null,
      c,
      tap: null,
      stole,
      pid: e && e.pointerId,
      pg: gh ? +String(k).slice(1).split(':')[0] : padPage(T),
      i: +b.dataset.i,
    });
    padLitSync(T); /* lit while held (owner, 4 Dec) */
  }
  dawPad(T, c, k, e);
  if ((T.state !== 'take' && T.state !== 'count') || !T.start) return;
  const late = Math.min(
    0.1,
    Math.max(0, (performance.now() - ((e && e.timeStamp) || performance.now())) / 1000),
  ); /* how long ago the finger landed */
  const at = ctx.currentTime - late - T.lat;
  if (at < T.start - 0.15 || at >= T.end) return;
  const tap = {
    st: Math.max(0, (at - T.start) / stepDur()),
    root: c ? c.root : null,
    cq: c ? c.cq : null,
    d: c ? c.id : null,
    v: c ? c.v : null,
    p: c ? c.p : null,
  };
  T.taps.push(tap);
  const h = T.held && T.held.get(k);
  if (h) h.tap = tap;
}
/* Note pads: a lifted finger ends the note, live and in the take (owner, 4 Dec: "like a standard MIDI controller") */
/* which pads are lit: a held note lights its pad only on the page it was pressed on, wherever that page shows (the pads themselves are
   reused for every page; owner, 4 Dec: after swiping away from a held E5, the E4 in its place lit up though it was never tapped) */
function padLitSync(T) {
  const box = document.querySelector('#tapIn .ti-pads');
  if (!box || !T) return;
  const on = (pg, i) => !!T.held && [...T.held.values()].some((h) => h.pg === pg && h.i === i),
    cur = padPage(T);
  box.querySelectorAll(':scope > .ti-half .ti-pad').forEach((b) => b.classList.toggle('held', on(cur, +b.dataset.i)));
  const g = box.querySelector(':scope > .ti-ghost');
  if (g && g._pg != null) g.querySelectorAll('.ti-pad').forEach((b) => b.classList.toggle('held', on(g._pg, +b.dataset.i)));
}
const padKey = (b) => b.dataset.k || b.dataset.i; /* a pad's key while held: its number, or "g<page>:<number>" on a page peeking in */
function padLift(i, e) {
  const T = tapIn,
    h = T && T.held && T.held.get(i);
  if (!h) return;
  T.held.delete(i);
  padLitSync(T);
  if (h.rel) h.rel();
  if (!h.ducked) {
    padTapEnd(T, h, e); /* a note taken over ended when it was */
    padBringBack(T, e);
  }
}
/* one at a time (Bass, Keys, Pad, chords): lifting the sounding pad brings back the newest pad still held (owner, 5 Dec: "let's bring A
   back"); in a take it starts again as a new note from that moment */
function padBringBack(T, e) {
  if (!T.held || [...T.held.values()].some((g) => !g.ducked)) return;
  const g = [...T.held.values()].filter((x) => x.ducked).pop();
  if (!g) return;
  g.ducked = false;
  if (g.rel && g.rel.duck) g.rel.duck(false);
  else if (!g.rel && g.c && !dawQuiet()) {
    const r = tapSound(g.c);
    g.rel = typeof r === 'function' ? r : null;
  } /* a sound that couldn't be silenced was ended: play it again */
  if (g.tap && T.start && (T.state === 'take' || T.state === 'count')) {
    const late = Math.min(0.1, Math.max(0, (performance.now() - ((e && e.timeStamp) || performance.now())) / 1000)),
      at = ctx.currentTime - late - T.lat;
    if (at < T.end) {
      const tap = { ...g.tap, st: Math.max(0, (at - T.start) / stepDur()) };
      delete tap.en;
      T.taps.push(tap);
      g.tap = tap;
    }
  }
}
/* a finger lifted anywhere ends what it held (its pad may have slid away with a page) */
function padLiftPid(e) {
  const T = tapIn;
  if (!T || !T.held) return;
  [...T.held.entries()]
    .filter(([, h]) => h.pid === e.pointerId)
    .forEach(([k]) => {
      try {
        dawOff('p' + k, e);
      } catch (_) {}
      padLift(k, e);
    });
}
document.addEventListener('pointerup', padLiftPid, true);
document.addEventListener('pointercancel', padLiftPid, true);
/* a finger that landed on a pad turned into a swipe (owner, 4 Dec: hold a note with one finger, swipe with another): its note never
   happened (quiet at once, taken out of the take), and a note it took over sounds again and carries on as one note */
function padUnhit(T, k) {
  const h = T && T.held && T.held.get(k);
  if (!h) return;
  T.held.delete(k);
  padLitSync(T);
  if (h.rel && h.rel.duck) h.rel.duck(true);
  if (h.rel) setTimeout(h.rel, 60);
  if (h.tap) {
    const j = T.taps.indexOf(h.tap);
    if (j >= 0) T.taps.splice(j, 1);
  }
  try {
    dawOff('p' + k);
  } catch (_) {}
  (h.stole || []).forEach((j) => {
    const g = T.held.get(j);
    if (!g || !g.ducked) return;
    g.ducked = false;
    if (g.rel && g.rel.duck) g.rel.duck(false);
    if (g.tap) delete g.tap.en;
  });
}
function padTapEnd(T, h, e) {
  if (h.tap && T.start && (T.state === 'take' || T.state === 'count')) {
    const late = Math.min(0.1, Math.max(0, (performance.now() - ((e && e.timeStamp) || performance.now())) / 1000)),
      at = ctx.currentTime - late - T.lat;
    h.tap.en = Math.max(h.tap.st, (Math.min(at, T.end) - T.start) / stepDur());
  }
}
function padLiftAll() {
  const T = tapIn;
  if (T && T.held) [...T.held.keys()].forEach((i) => padLift(i));
}
function tapClick(when, first) {
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.frequency.value = first ? 2000 : 1500;
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(first ? 0.5 : 0.32, when + 0.002);
  g.gain.exponentialRampToValueAtTime(0.001, when + 0.03);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(when);
  o.stop(when + 0.04);
  return o;
}
function tapClear() {
  const T = tapIn;
  if (!T) return;
  T.timers.forEach(clearTimeout);
  T.timers = [];
  if (T.clicks) {
    T.clicks.forEach((o) => {
      try {
        o.stop();
      } catch (e) {}
    });
    T.clicks = null;
  }
}
/* a take: from the playhead's bar until Stop (up to 16 bars); Add more records over the part you have, as long as it is */
async function tapRec(more) {
  const T = tapIn;
  if (!T || T.state === 'count' || T.state === 'take') return;
  if (!T.playing) audioFresh();
  ensureCtx();
  try {
    await ctx.resume();
  } catch (e) {}
  T.more = !!(more && T.tr);
  tapStopPlay();
  if (!T.more) {
    tapDrop();
    T.nb = T.max;
  }
  /* Add more: the take so far plays while you tap another layer */ T.state = 'count';
  T.taps = [];
  T.mod = {};
  T.start = null;
  T.stopAt = null;
  tapUI('Get ready');
  if (S.bars < T.P + T.nb) S.bars = T.P + T.nb; /* room to keep going (the song's length is put back unless the take is kept) */
  try {
    await renderDirty();
  } catch (e) {}
  if (tapIn !== T || T.state !== 'count') return; /* closed or stopped while the song was being made */
  const bar = (4 * 60) / S.bpm,
    beat = bar / 4,
    when = ctx.currentTime + 0.15;
  T.start = when + bar;
  T.end = T.start + T.nb * bar;
  T.lat = outDelay() + 0.01; /* you tap to what you hear, which comes out a little after it's played */
  T.clicks = [0, 1, 2, 3].map((i) => tapClick(when + i * beat, i === 0));
  startAll(T.start, T.P * bar, { metro: true });
  playing = true;
  if (feelBeat()) metroSchedule(when, beat, 4 + T.nb * 4);
  else
    haptic(
      'medium',
    ); /* with the felt metronome its buzzes say the take is starting: an extra tap here landed off the beat (as on Mic takes, 25 Nov) */
  const at = (t, f) => T.timers.push(setTimeout(f, Math.max(0, (t - ctx.currentTime) * 1000)));
  for (let i = 0; i < 4; i++) at(when + i * beat - 0.02, () => tapUI('Get ready · ' + (4 - i)));
  for (let k = 0; k < T.nb; k++)
    at(T.start + k * bar - 0.02, () => {
      T.state = 'take';
      tapUI(T.more ? `Bar ${k + 1} of ${T.nb}` : `Bar ${k + 1} · tap Stop when you’re done`);
    });
  at(T.end + 0.05, () => tapFinish());
}
function tapHalt() {
  const T = tapIn;
  tapClear();
  if (T) xyOff(T);
  metroStopAll();
  if (playing) {
    stopAll(ctx.currentTime + 0.02);
    playing = false;
  }
  if (T) {
    s2.cur = T.cur0;
    s2.pos = -1;
    playFrom = Math.min(T.cur0, S.bars) * 16 * stepDur();
  }
}
function tapCancelTake() {
  const T = tapIn;
  if (!T) return;
  tapHalt();
  haptic('medium');
  T.state = T.more && T.tr ? 'review' : 'ready';
  T.more = false;
  T.taps = [];
  if (!T.tr) S.bars = T.bars0;
  tapUI();
} /* Stop during the count-in, or during Add more: back to what you had */
function tapStopTake() {
  const T = tapIn;
  if (!T) return;
  if (T.state === 'take' && !T.more) {
    T.stopAt = ctx.currentTime;
    tapFinish();
  } else tapCancelTake();
}
async function tapFinish() {
  const T = tapIn;
  if (!T || T.state !== 'take') return;
  tapHalt();
  haptic('medium');
  if (!T.more) {
    const bar = (4 * 60) / S.bpm,
      beat = bar / 4,
      heard = (T.stopAt ?? T.end) - T.lat - T.start,
      last = T.taps.reduce((m, x) => Math.max(m, x.st), 0);
    T.nb = clamp(Math.max(Math.ceil((heard - 0.5 * beat) / bar), Math.ceil((last + 1) / 16)), 1, T.max);
  } /* the bars you played (a Stop just after a bar line ends at that line) */
  const span = T.nb * 16;
  let notes;
  T.taps = T.taps.filter((x) => x.st < span);
  if (T.kind === 'notes' || T.kind === 'xy') {
    const nw = T.kind === 'xy' ? xyNotes(T, span) : tapNoteList(T.taps, span, PAD_MONO.has(T.inst));
    if (T.more && T.tr) {
      T.more = false;
      if (!nw.length) {
        T.state = 'review';
        tapUI('No taps came in. That layer is left out.');
        return;
      }
      const key = (n) => n.s + ':' + n.p,
        have = new Set(nw.map(key));
      T.tr.notes = T.tr.notes
        .filter((n) => !have.has(key(n)))
        .concat(nw)
        .sort((a, b) => a.s - b.s);
      modsMerge(T.tr, padMods(T, span));
      T.tr._dirty = true;
      T.state = 'review';
      tapUI();
      tapPlay();
      return;
    }
    notes = nw;
  } else if (T.kind === 'drums') {
    const by = new Map();
    T.taps.forEach((x) => {
      const s = Math.min(span - 1, Math.round(x.st));
      by.set(s + ':' + x.d, { s, d: x.d, v: x.v });
    }); /* the nearest 16th; one hit per drum per step */
    if (T.more && T.tr) {
      T.more = false;
      if (!by.size) {
        T.state = 'review';
        tapUI('No taps came in. That layer is left out.');
        return;
      }
      T.tr.hits.forEach((h) => {
        if (!by.has(h.s + ':' + h.d)) by.set(h.s + ':' + h.d, h);
      });
      T.tr.hits = [...by.values()].sort((a, b) => a.s - b.s);
      T.tr._dirty = true;
      T.state = 'review';
      tapUI();
      tapPlay();
      return;
    }
    notes = [...by.values()].sort((a, b) => a.s - b.s);
  } else if (T.kind === 'chords') {
    const by = new Map();
    T.taps.forEach((x) => {
      const s = Math.min(span - 2, Math.round(x.st / 2) * 2);
      by.set(s, { root: x.root, cq: x.cq, en: x.en });
    }); /* the nearest 8th; two taps there: the later one */
    const ss = [...by.keys()].sort((a, b) => a - b);
    /* each chord as long as its pad was held (nearest 16th, at least one; owner, 4 Dec), cut by the next chord; held through Stop = to the end */
    notes = ss.map((s, i) => {
      const nx = i < ss.length - 1 ? ss[i + 1] : span,
        en = by.get(s).en,
        l = en != null ? Math.max(1, Math.round(en) - s) : nx - s;
      return { s, l: Math.max(1, Math.min(l, nx - s)), p: by.get(s).root, v: 0.74, x: true, ...(by.get(s).cq ? { cq: by.get(s).cq } : {}) };
    });
  } else {
    const ons = [...new Set(T.taps.map((x) => Math.min(span - 1, Math.round(x.st))))].sort((a, b) => a - b);
    T.ons = ons;
    notes = ons.length >= 2 ? tapMelody(T) : [];
  }
  if (!notes || !notes.length || (T.kind === 'rhythm' && T.ons.length < 2)) {
    T.state = 'ready';
    S.bars = T.bars0;
    tapUI(T.taps.length ? 'Tap at least two notes, then try again.' : 'No taps came in. Record and tap along with the song.');
    return;
  }
  const f = T.first,
    tr = mkTrack(T.inst, {
      id: S.nextId++,
      lane: T.L.id,
      off: T.P * 16,
      len: T.nb,
      lenSet: true,
      rep: false,
      sound: T.sound,
      vol: f.vol,
      mute: f.mute,
      solo: f.solo,
      send: f.send,
      pan: f.pan || 0,
      tone: f.tone,
      oct: T.oct,
      ...(f.tfx ? { tfx: Object.assign({}, f.tfx) } : {}),
      ...(f.chordType != null ? { chordType: f.chordType } : {}),
      ...(T.kind === 'xy' && T.xyMod && T.xyMod !== 'tn' ? { xyMod: T.xyMod } : {}),
      ...(T.inst === 'kit' ? { hits: notes } : { notes }),
    });
  if (f.adsr) tr.adsr = f.adsr;
  if (f.fx) tr.fx = Object.assign({}, f.fx);
  if (f.octSet) tr.octSet = true;
  if (T.kind === 'xy') {
    const m = padMods(T, span);
    if (Object.keys(m).length) tr.mods = m;
  }
  S.bars = Math.max(T.bars0, T.P + T.nb);
  tr._tapTemp = true;
  S.tracks.push(tr);
  tr._dirty = true;
  keyCache = null;
  T.tr = tr;
  T.state = 'review';
  tapUI();
  tapPlay();
}
/* the chords under the part: the song's own, else a progression learned from real songs, else I V vi IV */
function tapChordAt(T) {
  const CM = songChordMap(),
    base = T.P * 16,
    span = T.nb * 16;
  let any = false;
  for (let s = base; s < base + span; s++)
    if (CM.get(s) && CM.get(s).size) {
      any = true;
      break;
    }
  if (any)
    return (st) => {
      const a = CM.get(base + st);
      return a && a.size ? a : null;
    };
  if (!T.prog) {
    T.prog =
      (HARM && harmProg(T.K)) ||
      [0, 4, 5, 3].map((d, b) => ({ s: b * 16, l: 16, p: 48 + ((T.K.tonic + T.K.set[d % T.K.set.length]) % 12) }));
  }
  return (st) => {
    const q = st % 64,
      c = T.prog.find((n) => q >= n.s && q < n.s + n.l);
    return c ? new Set(chordTones(Math.round(c.p), 'triad').map((x) => ((x % 12) + 12) % 12)) : null;
  };
}
function tapMelody(T) {
  const c = (TAP_CENTER[T.inst] || 64) - 12 * T.oct,
    lo = T.inst === 'bass' ? c - 4 : c,
    hi = T.inst === 'bass' ? c + 12 : c + 17; /* a bass line stays low */
  if (typeof genMelody !== 'function' || !MZ)
    return T.ons.map((s, i, a) => ({ s, l: Math.max(1, Math.min(8, (a[i + 1] ?? T.nb * 16) - s)), p: lo + 8, v: 0.8, x: true }));
  const ns = genMelody(T.K, T.nb, tapChordAt(T), { onsets: T.ons, lo, hi });
  return (ns || []).map((n) => ({ ...n, x: true }));
}
async function tapPlay() {
  const T = tapIn;
  if (!T || !T.tr) return;
  ensureCtx();
  try {
    await ctx.resume();
  } catch (e) {}
  try {
    await renderDirty();
  } catch (e) {}
  if (tapIn !== T || T.state !== 'review') return;
  const bar = (4 * 60) / S.bpm,
    when = ctx.currentTime + 0.05;
  startAll(when, T.P * bar);
  playing = true;
  T.playing = true;
  tapUI();
  T.timers.push(
    setTimeout(
      () => {
        if (tapIn === T && T.playing) tapStopPlay();
      },
      (T.nb * bar + 0.1) * 1000,
    ),
  );
}
function tapStopPlay() {
  const T = tapIn;
  if (!T) return;
  const was = T.playing;
  T.playing = false;
  if (was) tapHalt();
  if (T.state === 'review') tapUI();
}
async function tapOther() {
  const T = tapIn;
  if (!T || !T.tr || T.kind !== 'rhythm') return;
  tapStopPlay();
  const ns = tapMelody(T);
  if (!ns.length) return;
  T.tr.notes = ns;
  T.tr._dirty = true;
  tapPlay();
}
function tapDrop() {
  const T = tapIn;
  if (!T || !T.tr) return;
  const i = S.tracks.indexOf(T.tr);
  if (i >= 0) S.tracks.splice(i, 1);
  try {
    disposeTrack(T.tr);
  } catch (e) {}
  T.tr = null;
  keyCache = null;
}
function tapKeep() {
  const T = tapIn;
  if (!T || !T.tr) return;
  if ((T.proTry && proLocked(T.proTry)) || (T.modTry && !isPro())) {
    proSheet(); /* a take on a Pro sound or Pro mod: kept with Pro (the try is free) */
    return;
  }
  tapStopPlay();
  const tr = T.tr;
  if (T.proTry)
    S.tracks
      .filter((t) => s2LaneId(t) === T.L.id)
      .forEach((t) => {
        t.sound = T.proTry;
        t.picked = true;
        t._dirty = true;
      }); /* Pro since: the whole track takes the sound, as the header menu would */
  if (T.modTry)
    S.tracks
      .filter((t) => s2LaneId(t) === T.L.id)
      .forEach((t) => {
        if (T.xyMod === 'tn') delete t.xyMod;
        else t.xyMod = T.xyMod;
      });
  try {
    const mv = Object.keys(MODS).reduce((a, k) => a + (modPts(tr, k) || []).length, 0);
    track('take', tr.inst + ' ' + T.kind, T.kind === 'xy' ? mv : (tr.notes || tr.hits || []).length);
  } catch (e) {}
  /* usage: a pad take kept (for the Play pad, how many sweep points: is the sweep used?) */ delete tr._tapTemp;
  T.tr = null;
  T.kept = true;
  S.activeId = tr.id;
  s2.selId = tr.id;
  keyCache = null;
  save();
  haptic('light');
  tapClose();
  toast(`Added a part to ${s2Name(T.L)}. Undo takes it out.`, 3500);
}
function tapClose() {
  const T = tapIn;
  if (!T) return;
  tapClear();
  xyOff(T);
  padLiftAll();
  padDrag = null;
  dawAllOff();
  padBusClose(T);
  if (DAW.sent) {
    track('daw', 'notes ' + T.kind, DAW.sent);
    DAW.sent = 0;
    DAW.wantMs = true;
    native({ type: 'midiState' });
  }
  if (T.state === 'count' || T.state === 'take' || T.playing) {
    T.playing = false;
    tapHalt();
  }
  tapDrop();
  if (!T.kept) {
    S.bars = T.bars0;
    S.key = T.key0[0];
    S.scale = T.key0[1];
    keyCache = null;
    scaleCache = null;
  }
  s2.sec = T.sec0;
  tapIn = null;
  const el = $('tapIn');
  if (el) {
    el.hidden = true;
    el.innerHTML = '';
  }
  renderTracks();
  scheduleRender();
}
/* Record on an instrument track: the first time, how to record into it (Mic or pads); afterwards straight in. Record with in the track's sheet changes it. */
function recWaySheet(L, then) {
  const ws = recWays(L.tracks[0].inst),
    cur = L.tracks[0].rin;
  nxSheet(
    `<h2>How do you want to record?</h2><div class="sh-list">${recChoices(L.tracks[0].inst)
      .map((w) => {
        const on = recOn(L.tracks[0].inst, w, cur);
        return `<div class="sh-row"><button class="nx-act sh-a" data-rin="${w}" aria-pressed="${on}"><span>${recName(L.tracks[0].inst, w)}</span>${on ? '<svg class="nx-ico pk-ok" viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>' : ''}</button>${s2Inf(TAP_INFO[recName(L.tracks[0].inst, w) === 'Pads' ? 'pads' : w])}</div>`;
      })
      .join('')}</div>`,
  );
  $('nxSheet').onclick = (e) => {
    const ib = e.target.closest('[data-info]');
    if (ib) {
      e.preventDefault();
      infoPop(ib);
      return;
    }
    const b = e.target.closest('[data-rin]');
    if (!b) return;
    flushSave();
    L.tracks.forEach((t) => {
      t.rin = recPick(t.inst, b.dataset.rin, t.rin);
    });
    save();
    nxClose();
    if (then) then();
  };
}
/* Continue this (round 27): a short part (up to 4 bars) grows to four times its length, as a phrase: the part, a variation (the same
   rhythm, new notes in its second half), an answer (the same rhythm, new notes: the melody model, fitted to the chords there) and the part
   again with an ending on the key's home note. Chord parts repeat and end on the home chord. Less room after it: 3 (part, answer, ending)
   or 2 (part, ending). One Undo. */
const continueOk = (tr) =>
  !!tr && INST[tr.inst].kind === 'pitched' && tr.inst !== 'vox' && !tr.guide && !!tr.notes && tr.notes.length > 0 && pSteps(tr) <= 64;
async function continuePart(tr) {
  if (!continueOk(tr)) return false;
  try {
    await loadMusical();
  } catch (e) {}
  try {
    await loadHarmony();
  } catch (e) {}
  const L = pSteps(tr),
    off = tr.off || 0,
    lane = s2LaneId(tr),
    next = S.tracks
      .filter((t) => t !== tr && s2LaneId(t) === lane && (t.off || 0) > off)
      .reduce((m, t) => Math.min(m, t.off || 0), 64 * 16);
  const reps = Math.min(4, Math.floor((next - off) / L));
  if (reps < 2) {
    toast('No room after this part. Move the next part along first.');
    return false;
  }
  const K0 = currentKey(),
    K = { ...K0, set: SCALES[PARENT[K0.scale] || K0.scale] || K0.set };
  if (K0.none) {
    toast('Set a key first (Key at the top).');
    return false;
  }
  flushSave();
  const A = inWin(tr.notes, L)
      .map((n) => ({ ...n }))
      .sort((a, b) => a.s - b.s),
    chordy = chordsOn(tr),
    plan = { 2: 'AE', 3: 'ABE', 4: 'AVBE' }[reps];
  const ps = A.map(pitchOf),
    lo = Math.min(...ps) - 2,
    hi = Math.max(Math.max(...ps) + 2, lo + 12),
    ons = [...new Set(A.map((n) => n.s))];
  const CM = songChordMap();
  let prog = null;
  const chordAt = (k) => (st) => {
    const a = CM.get(off + k * L + st);
    if (a && a.size && !chordy) return a;
    if (!prog)
      prog =
        (HARM && harmProg(K)) || [0, 4, 5, 3].map((d, b) => ({ s: b * 16, l: 16, p: 48 + ((K.tonic + K.set[d % K.set.length]) % 12) }));
    const q = (k * L + st) % 64,
      c = prog.find((n) => q >= n.s && q < n.s + n.l);
    return c ? new Set(chordTones(Math.round(c.p), 'triad').map((x) => ((x % 12) + 12) % 12)) : null;
  };
  const fresh = (k) => {
    const g = typeof genMelody === 'function' && MZ ? genMelody(K, Math.max(1, L / 16), chordAt(k), { onsets: ons, lo, hi }) : null;
    const m = new Map((g || []).map((n) => [n.s, n.p]));
    return m;
  };
  const home = (p) => {
    let best = p,
      d = 99;
    for (let q = p - 6; q <= p + 6; q++)
      if ((((q - K.tonic) % 12) + 12) % 12 === 0 && Math.abs(q - p) < d) {
        d = Math.abs(q - p);
        best = q;
      }
    return best;
  };
  const out = [];
  [...plan].forEach((kind, k) => {
    let seg = A.map((n) => ({ ...n }));
    if (!chordy && (kind === 'V' || kind === 'B')) {
      const m = fresh(k);
      seg = seg.map((n) => {
        const q = m.get(n.s);
        return q != null && (kind === 'B' || n.s >= L / 2) ? { ...n, p: q, x: true } : n;
      });
    }
    if (kind === 'E' && seg.length) {
      const last = seg[seg.length - 1],
        fs = seg.filter((n) => n.s === last.s);
      fs.forEach((n) => {
        n.p = home(pitchOf(n));
        n.x = true;
      });
    } /* it ends at home */
    seg.forEach((n) => {
      n.s += k * L;
      out.push(n);
    });
  });
  tr.notes = out;
  tr.len = (reps * L) / 16;
  tr.lenSet = true;
  tr.rep = false;
  if (S.bars < Math.ceil((off + reps * L) / 16)) S.bars = Math.ceil((off + reps * L) / 16);
  tr._dirty = true;
  keyCache = null;
  logEdit(tr, { k: 'continue', n: reps });
  save();
  renderTracks();
  scheduleRender();
  toast(
    `Now ${(reps * L) / 16} bars: ${{ 2: 'the part and an ending', 3: 'the part, an answer and an ending', 4: 'a repeat, a variation, an answer and an ending' }[reps]}. Undo puts it back.`,
    4500,
  );
  return true;
}
