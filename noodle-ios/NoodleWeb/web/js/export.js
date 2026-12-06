'use strict';
/* ============================== export ============================== */
function wavBytes(ab, bits = 16) {
  const ch = ab.numberOfChannels,
    n = ab.length,
    sr = ab.sampleRate,
    B = bits / 8,
    out = new DataView(new ArrayBuffer(44 + n * ch * B));
  const ws = (o, s2) => {
    for (let i = 0; i < s2.length; i++) out.setUint8(o + i, s2.charCodeAt(i));
  };
  ws(0, 'RIFF');
  out.setUint32(4, 36 + n * ch * B, true);
  ws(8, 'WAVE');
  ws(12, 'fmt ');
  out.setUint32(16, 16, true);
  out.setUint16(20, 1, true);
  out.setUint16(22, ch, true);
  out.setUint32(24, sr, true);
  out.setUint32(28, sr * ch * B, true);
  out.setUint16(32, ch * B, true);
  out.setUint16(34, bits, true);
  ws(36, 'data');
  out.setUint32(40, n * ch * B, true);
  const data = [];
  for (let c = 0; c < ch; c++) data.push(ab.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i++)
    for (let c = 0; c < ch; c++) {
      const v = clamp(data[c][i], -1, 1);
      if (bits === 24) {
        let q = Math.round(v < 0 ? v * 0x800000 : v * 0x7fffff);
        out.setUint8(o, q & 255);
        out.setUint8(o + 1, (q >> 8) & 255);
        out.setUint8(o + 2, (q >> 16) & 255);
        o += 3;
      } else {
        out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true);
        o += 2;
      }
    }
  return new Uint8Array(out.buffer);
}
/* MIDI: type 1, 96 ticks per beat, tempo + 4/4 + key signature, one named track per part (drums on channel 10, General MIDI notes) */
function keySigBytes() {
  const K = currentKey();
  if (K.none) return [0xff, 0x59, 0x02, 0, 0];
  const fifths = { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 1: -5, 8: -4, 3: -3, 10: -2, 5: -1 };
  const R = SCALE_REL[K.scale] || [0, 0],
    rel = (K.tonic + R[0]) % 12;
  const sf = fifths[rel];
  return [0xff, 0x59, 0x02, (sf + 256) & 255, R[1]];
}
function midiBytes(list) {
  const SP = spotRanges(),
    keepM = (e) => !SP.length || !inSpot(e.s !== undefined ? e.s : e.x, SP);
  const PPQ = 96,
    tick16 = 24,
    n = steps(),
    loops = S.loops;
  list = (list || S.tracks).filter(
    (tr) => INST[tr.inst].kind !== 'audio' && INST[tr.inst].kind !== 'mix',
  ) /* no MIDI for audio or Mix effects */;
  const vlq = (v) => {
    const b = [v & 0x7f];
    while ((v >>= 7)) b.unshift((v & 0x7f) | 0x80);
    return b;
  };
  const trk = (events) => {
    events.sort((a, b) => a.t - b.t || a.o - b.o);
    let last = 0;
    const bytes = [];
    for (const e of events) {
      bytes.push(...vlq(e.t - last), ...e.b);
      last = e.t;
    }
    bytes.push(0, 0xff, 0x2f, 0);
    return [
      0x4d,
      0x54,
      0x72,
      0x6b,
      (bytes.length >>> 24) & 255,
      (bytes.length >>> 16) & 255,
      (bytes.length >>> 8) & 255,
      bytes.length & 255,
      ...bytes,
    ];
  };
  const name = (s2) => {
    const b = [...new TextEncoder().encode(s2)];
    return [0xff, 0x03, ...vlq(b.length), ...b];
  };
  const us = Math.round(60000000 / S.bpm);
  const tracks = [
    trk([
      { t: 0, o: 0, b: name(songTitle()) },
      { t: 0, o: 0, b: [0xff, 0x51, 0x03, (us >> 16) & 255, (us >> 8) & 255, us & 255] },
      { t: 0, o: 0, b: [0xff, 0x58, 0x04, 4, 2, 24, 8] },
      { t: 0, o: 0, b: keySigBytes() },
    ]),
  ];
  const sw = (s2) => Math.round((s2 % 2 === 1 ? (S.swing / 100) * 0.5 : 0) * tick16);
  let chan = 0;
  list.forEach((tr) => {
    const ev = [{ t: 0, o: 0, b: name(partName(tr) + ' (' + tr.sound + ')') }];
    const pitched = INST[tr.inst].kind === 'pitched';
    const ch = pitched ? chan++ % 9 : 9;
    for (let L = 0; L < loops; L++) {
      const base = L * n * tick16;
      if (pitched && tr.inst === 'arp')
        songEvents(tr, arpEvents(tr))
          .filter(keepM)
          .map((e) => (SP.length ? spotClip(e, SP, 'x') : e))
          .forEach((e) => {
            const t = base + Math.round(e.x * tick16) + sw(Math.floor(e.x)),
              p = clamp(e.p + 12 * tr.oct, 0, 127);
            ev.push(
              { t, o: 1, b: [0x90 | ch, p, Math.round(e.v * 120)] },
              { t: t + Math.max(2, Math.round(e.l * tick16)), o: 0, b: [0x80 | ch, p, 0] },
            );
          });
      else if (pitched) {
        const NE = songEvents(tr, tr.notes)
            .filter(keepM)
            .map((e) => (SP.length ? spotClip(e, SP) : e)),
          joined = new Set(
            TAP_MONO.has(tr.inst) ? NE.filter((e) => e.lg).map((e) => e.s) : [],
          ); /* joined notes overlap a little, so a DAW's mono legato ties them */
        NE.forEach((nt) => {
          const t = base + nt.s * tick16 + sw(nt.s),
            end = joined.has(nt.s + nt.l) ? t + nt.l * tick16 + Math.round(tick16 / 4) : t + nt.l * tick16 - 2;
          notePitches(tr, nt).forEach((pp) => {
            const p = clamp(pp + 12 * tr.oct, 0, 127);
            ev.push({ t, o: 1, b: [0x90 | ch, p, Math.round(nt.v * 120)] }, { t: end, o: 0, b: [0x80 | ch, p, 0] });
          });
        });
      }
      if (pitched)
        for (const k of Object.keys(MODS)) {
          const P = modPts(tr, k),
            cc = MODS[k].cc;
          if (!P || cc == null) continue; /* the pad's sweep as a MIDI controller (Brightness: CC 74, as Send to computer sends it live) */
          let lastV = -1;
          songEvents(
            tr,
            P.map(([s, v]) => ({ s, v })),
          ).forEach((e) => {
            const v = Math.round(e.v * 127);
            if (v === lastV) return;
            lastV = v;
            ev.push({ t: base + Math.round(e.s * tick16), o: 0, b: [0xb0 | ch, cc, v] });
          });
        }
      else
        withFills(tr, songEvents(tr, tr.hits))
          .filter(keepM)
          .forEach((h) => {
            const t = base + h.s * tick16 + sw(h.s);
            ev.push({ t, o: 1, b: [0x99, drumNote(h.d), Math.round(h.v * 120)] }, { t: t + 12, o: 0, b: [0x89, drumNote(h.d), 0] });
          });
    }
    tracks.push(trk(ev));
  });
  const head = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, tracks.length, 0, PPQ];
  return new Uint8Array([...head, ...tracks.flat()]);
}
const drumNote = (d) => {
  const snd = soundOf(d);
  const m = (SOUNDS[snd] || {}).midi;
  if (m) return m;
  const i = S.kit.slots.findIndex((x) => x.id === d);
  return 84 + Math.max(0, i);
};
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(u) {
  let c = 0xffffffff;
  for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function zip(files) {
  const parts = [],
    cd = [];
  let off = 0;
  for (const f of files) {
    const nm = new TextEncoder().encode(f.name),
      crc = crc32(f.data),
      sz = f.data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(10, 0, true);
    h.setUint16(12, 33, true);
    h.setUint32(14, crc, true);
    h.setUint32(18, sz, true);
    h.setUint32(22, sz, true);
    h.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(h.buffer), nm, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(14, 33, true);
    c.setUint32(16, crc, true);
    c.setUint32(20, sz, true);
    c.setUint32(24, sz, true);
    c.setUint16(28, nm.length, true);
    c.setUint32(42, off, true);
    cd.push(new Uint8Array(c.buffer), nm);
    off += 30 + nm.length + sz;
  }
  const cdSize = cd.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, cdSize, true);
  e.setUint32(16, off, true);
  return new Blob([...parts, ...cd, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
/* the full mix through the master bus, K loops long, with a short fade so shared clips end cleanly */
/* opt.only: a Set of part ids to play (the rest stay silent; Mix effects and the master still apply), opt.until: stop rendering at this second */
async function renderMix(K, fade, opt = {}) {
  await renderDirty();
  const sr = ctx.sampleRate,
    L = loopLen(),
    n = Math.round(L * sr),
    len = opt.until ? Math.max(1, Math.min(n * K + Math.round(2.5 * sr), Math.round(opt.until * sr))) : n * K + Math.round(2.5 * sr);
  const oc = new OfflineAudioContext(2, len, sr);
  const ch = buildChain(oc, false);
  if (mfxParts().some((p) => p.mfx.k === 'crush')) await fxWorklet(oc);
  mfxOffline(oc, ch, K);
  S.tracks.forEach((tr) => {
    if (!tr._buf || (opt.only && !opt.only.has(tr.id))) return;
    const g = oc.createGain(),
      p = oc.createStereoPanner(),
      s2 = oc.createGain();
    g.gain.value = trackGain(tr);
    p.pan.value = tr.pan / 100;
    s2.gain.value = Math.pow(tr.send / 100, 1.5);
    g.connect(p);
    p.connect(ch.input);
    p.connect(s2);
    s2.connect(ch.revIn);
    const src = oc.createBufferSource();
    src.buffer = tr._buf;
    src.loop = true;
    src.connect(g);
    src.start(0);
    src.stop((n * K) / sr);
    if (tr._buf._cut) {
      const c = oc.createBufferSource();
      c.buffer = tr._buf._cut;
      c.connect(g);
      c.start(0);
    }
  }); /* no ring-over before the first note (startSrc) */
  const mix = await oc.startRendering();
  if (fade) {
    const f0 = n * K,
      f1 = Math.min(mix.length, f0 + Math.round(2.2 * sr));
    for (let c = 0; c < 2; c++) {
      const d = mix.getChannelData(c);
      for (let i = f0; i < mix.length; i++) d[i] *= i < f1 ? Math.pow(1 - (i - f0) / (f1 - f0), 2) : 0;
    }
  }
  return mix;
}
const songTitle = () => {
  if (S.title) return S.title;
  const K = currentKey();
  return `Noodle ${S.bpm} BPM${K.none ? '' : ' ' + NOTE_NAMES[K.tonic].replace('♯', '#').replace('♭', 'b') + ' ' + (SCALE_LABEL[PARENT[K.scale] || K.scale] || K.scale)}`;
};
const fileSafe = (t) => t.replace(/[\/\\:*?"<>|]/g, '-');
/* Producer pack: a folder you can drop into any DAW */
async function exportZip() {
  pvEnd(true);
  ensureCtx();
  if (!S.tracks.length) {
    toast('Add a part first');
    return;
  }
  try {
    const sr = ctx.sampleRate,
      L = loopLen(),
      n = Math.round(L * sr),
      K = S.loops,
      len = n * K + Math.round(2.5 * sr),
      top = fileSafe(songTitle()) + '/';
    const mix = await renderMix(K, false);
    const files = [{ name: top + 'Audio/00 Full mix.wav', data: wavBytes(mix, 24) }];
    const midiFiles = [];
    const parts = S.tracks.filter((tr) => tr._buf);
    parts.forEach((tr, i) => {
      const num = String(i + 1).padStart(2, '0'),
        nm = fileSafe(partName(tr));
      const b = ctx.createBuffer(2, len, sr);
      for (let c = 0; c < 2; c++) {
        const s2 = tr._buf.getChannelData(c),
          d = b.getChannelData(c);
        for (let k = 0; k < K; k++) d.set(s2, k * n);
        const C = tr._buf._cut;
        if (C) {
          const cc = C.getChannelData(c);
          for (let i = 0; i < cc.length && i < len; i++) d[i] += cc[i];
        }
      }
      files.push({ name: `${top}Audio/${num} ${nm} (${tr.sound}).wav`, data: wavBytes(b, 24) });
      if (tr.inst === 'vox' && tr._raw) {
        const { x, sr: rs } = tr._raw,
          va = tr.va || 0,
          rb = ctx.createBuffer(1, len, sr),
          d = rb.getChannelData(0);
        for (let k = 0; k < K; k++)
          for (let i = 0; i < n; i++) {
            const p = (va + i / sr) * rs,
              i0 = Math.floor(p),
              fr = p - i0;
            d[k * n + i] = (x[i0] || 0) * (1 - fr) + (x[i0 + 1] || 0) * fr;
          }
        files.push({ name: `${top}Audio/${num} ${nm} (raw take, no effects).wav`, data: wavBytes(rb, 24) });
      }
      if (INST[tr.inst].kind !== 'audio') midiFiles.push({ name: `${top}MIDI/${num} ${nm}.mid`, data: midiBytes([tr]) });
    });
    if (midiFiles.length) files.push({ name: top + 'MIDI/All parts.mid', data: midiBytes() }, ...midiFiles);
    files.push({ name: top + 'READ ME - how to import.txt', data: new TextEncoder().encode(packReadme(parts, K)) });
    await offerFile(fileSafe(songTitle()) + '.zip', zip(files));
    track('export', 'daw');
    trackOnce('first_export', 'daw');
    statsParts();
  } catch (e) {
    toast('Export failed: ' + ((e && e.message) || e));
  } finally {
  }
}
function packReadme(parts, K) {
  const Kk = currentKey(),
    kR = SCALE_REL[Kk.scale],
    kSame =
      !Kk.none && kR && !['major', 'minor', 'pent-major', 'pent-minor', 'blues'].includes(Kk.scale)
        ? ` (set your DAW's key to ${NOTE_NAMES[(Kk.tonic + kR[0]) % 12]} major${['harm-minor', 'mel-minor', 'phryg-dom'].includes(Kk.scale) ? ', the closest match; one note of this scale sits outside it' : ', which has the same notes'})`
        : '',
    key = Kk.none ? 'no fixed key' : NOTE_NAMES[Kk.tonic] + ' ' + (SCALE_LABEL[Kk.scale] || Kk.scale) + kSame,
    bars = S.bars * K;
  const drums = parts.filter((t) => INST[t.inst].kind !== 'pitched' && INST[t.inst].kind !== 'audio' && INST[t.inst].kind !== 'mix');
  const map = [...new Set(drums.flatMap((t) => t.hits.map((h) => h.d)))].map((d) => `  note ${drumNote(d)}  ${slotLabel(d)}`).join('\n');
  return `${songTitle()}
Made with Noodle

Tempo: ${S.bpm} BPM   Time signature: 4/4   Key: ${key}   Length: ${bars} bars${S.swing ? `   Swing: ${S.swing}% (already in the audio and MIDI timing)` : ''}

WHAT'S INSIDE
Audio/  Every part as a 24-bit, ${ctx.sampleRate / 1000} kHz WAV. All files start at bar 1 and are the same length, so they line up when placed at the start of a session. "00 Full mix" is the whole song with the master effects. Part files are dry: no master effects, volume or pan, so you can mix them yourself.
${parts.some((t) => t.inst === 'vox') ? '        Vocals come twice: processed (tuning, EQ, compression, doubling, echo) and the raw take with no effects.\n' : ''}MIDI/   "All parts.mid" has every part on its own named track, plus the tempo, time signature and key. There's also one file per part for dragging single clips. (Vocals are audio only.)

LOGIC PRO
1. File > Open "MIDI/All parts.mid". Opening (not importing) brings in the tempo, key and track names.
2. Drag the WAVs from Audio/ into the tracks area at bar 1. If Logic asks to use tempo information from the file, choose No.
3. Pick instruments for the MIDI tracks (drums use General MIDI notes, so a Drum Kit works right away).

ABLETON LIVE
1. Set the tempo to ${S.bpm}.
2. In Settings > Record, Warp & Launch, turn off "Auto-Warp Long Samples" so the files aren't stretched.
3. Drag the WAVs to bar 1 (in Arrangement view, drop them together to get one track each).
4. Drag the .mid files onto MIDI tracks; for drums use a Drum Rack.

FL STUDIO
1. Set the tempo to ${S.bpm}.
2. Drag "MIDI/All parts.mid" into the window and choose to import it. Drag the WAVs into the Playlist at bar 1.

GARAGEBAND (Mac or iPhone)
1. Set the tempo to ${S.bpm} and the key to ${key}.
2. Drag the WAVs and .mid files into the tracks area at bar 1.
${
  map
    ? `
DRUM NOTES (General MIDI)
${map}
`
    : ''
}`;
}
/* ---- share your song: audio (WAV) or a vertical video, through the phone's share sheet ---- */
let shareFile = null,
  shareMsg = '',
  shareCan = false,
  shareUrl = null,
  shareKind = '';
/* kind: 'audio', 'video' (the whole song) or 'ba' (before and after, beforeafter.js) */
async function prepareShare(kind, onProg) {
  pvEnd(true);
  ensureCtx();
  if (!S.tracks.length) {
    toast('Add a part first');
    return;
  }
  try {
    const ba = kind === 'ba',
      mix = ba ? (await renderDirty(), await baMix()) : await renderMix(S.loops, true),
      base = fileSafe(songTitle()) + (ba ? ' before and after' : '');
    if (kind === 'audio') {
      shareFile = new File([wavBytes(mix, 16)], base + '.wav', { type: 'audio/wav' });
    } else {
      const blob = await recordVideo(
        mix,
        (sec) => {
          if (onProg) onProg(sec);
        },
        ba ? baPainter : videoPainter,
      );
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      shareFile = new File([blob], base + '.' + ext, { type: blob.type });
    }
    /* usage: which video (before and after: what the before was, hum / beatbox / sing / part) and how long, in seconds */
    shareKind = ba ? 'video ba ' + mix._ba.type : kind;
    track('export', shareKind, kind === 'audio' ? 0 : Math.round(mix.duration + (isPro() ? 0 : END_CARD_S)));
    if (ba)
      track(
        'export',
        'video ba cut ' + mix._ba.drop,
      ); /* where the cut went: section (a Chorus or Drop), jump (most tracks come in), none */
    trackOnce('first_export', ba ? 'video ba' : kind);
    statsParts();
    const canShare = nativeShareOk(shareFile) || !!(navigator.canShare && navigator.canShare({ files: [shareFile] }));
    shareCan = canShare;
    shareMsg =
      `Your ${kind === 'audio' ? 'audio' : 'video'} is ready (${(shareFile.size / 1048576).toFixed(1)} MB, ${Math.round(mix.duration + (kind !== 'audio' && !isPro() ? END_CARD_S : 0))} s). ` +
      (canShare
        ? kind !== 'audio'
          ? 'Tap Share to save it to Photos or send it to Messages, CapCut, TikTok and more.'
          : 'Tap Share to send it to Messages, CapCut, TikTok and more.'
        : 'Save it, then add it to any app.');
  } catch (e) {
    toast((kind !== 'audio' ? 'Video export' : 'Export') + ' didn’t work here: ' + ((e && e.message) || e));
  }
}
/* After a song is shared (a happy moment), the iPhone app may ask for a rating with Apple's own prompt: at most once every 120 days from here,
   and Apple shows it at most 3 times a year. Never on the web. */
/* a finished song (exported or shared): which part types and sounds it uses, and how many parts */
function statsParts() {
  try {
    emailAskDue();
  } catch (e) {}
  const ps = S.tracks.filter((t) => hasContent(t) && !t.guide && !t.mfx && !t._pvTemp);
  track('song_parts', '', ps.length);
  ps.slice(0, 12).forEach((t) => track('part_used', t.inst + ' ' + (t.sound || '')));
}
function askRating() {
  try {
    if (!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.noodleNative)) return;
    const k = 'noodle.rateAt',
      last = +localStorage.getItem(k) || 0;
    if (Date.now() - last < 120 * 864e5) return;
    localStorage.setItem(k, String(Date.now()));
    setTimeout(() => native({ type: 'rate' }), 1200);
  } catch (e) {}
}
async function shareNow() {
  if (shareUrl) {
    try {
      await navigator.share({ url: shareUrl, title: songTitle(), text: 'I made this with Noodle. Open it to add your own part:' });
      askRating();
    } catch (e) {}
    return;
  }
  if (!shareFile) return;
  if (nativeShareOk(shareFile)) {
    /* the iPhone app: Apple's own share sheet, which lists Save Video (Photos); the web one doesn't (noodle/SHARE_VIDEO.md) */
    try {
      native({ type: 'shareFile', name: shareFile.name, b64: await blobB64(shareFile) });
    } catch (e) {
      toast('Sharing didn’t open. Try again.');
    }
    return;
  }
  try {
    /* a video goes alone: with text beside it, iPhone's share sheet drops Save Video (Photos), the main place videos go (owner, 5 Dec) */
    const vid = /^video\//.test(shareFile.type);
    await navigator.share(vid ? { files: [shareFile] } : { files: [shareFile], title: songTitle(), text: 'Made with Noodle' });
    track('export', 'shared ' + shareKind);
    toast(sharedMsg(''), 3000);
    askRating();
  } catch (e) {
    if (e && e.name !== 'AbortError') toast('Sharing didn’t open. Tap Save to Files instead.');
  }
}
/* The iPhone app shares MP4 videos itself (builds that set NOODLE_SHARE); older builds and the web use the web share sheet */
const nativeShareOk = (f) =>
  !!(
    f &&
    f.type === 'video/mp4' &&
    window.NOODLE_SHARE &&
    window.webkit &&
    window.webkit.messageHandlers &&
    window.webkit.messageHandlers.noodleNative
  );
const blobB64 = (b) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).slice(String(r.result).indexOf(',') + 1));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });
/* After the share sheet closes, say where it went (owner, 6 Dec: after Save Video the sheet just closes, so it wasn't clear the video was
   in Photos). `to` is the app's word for the place; with none (the web's share sheet doesn't say), just "Shared". */
const SHARED_TO = {
  photos: 'Video saved to Photos',
  files: 'Saved to Files',
  copy: 'Copied',
  airdrop: 'Sent with AirDrop',
  messages: 'Sent in Messages',
  mail: 'Sent by Mail',
  tiktok: 'Sent to TikTok',
  instagram: 'Sent to Instagram',
  youtube: 'Sent to YouTube',
  capcut: 'Sent to CapCut',
  whatsapp: 'Sent in WhatsApp',
  snapchat: 'Sent to Snapchat',
  facebook: 'Sent to Facebook',
  discord: 'Sent in Discord',
  telegram: 'Sent in Telegram',
};
const sharedMsg = (to) => SHARED_TO[to] || 'Shared';
/* the app's share sheet closed: done = shared or saved; to = where, as a plain word the app picks from a short list (photos, messages,
   tiktok, instagram, files, other...), never a name or anything from the phone */
window.noodleShared = (done, to, failed) => {
  if (failed) {
    /* it didn't save or send (owner, 6 Dec: say so when it didn't work) */
    toast(
      to === 'photos'
        ? 'The video didn’t save to Photos. Check that Noodle can add to Photos in Settings, then try again.'
        : 'That didn’t go through. Try again.',
      6000,
    );
    track(
      'export',
      'share failed ' +
        shareKind +
        (to
          ? ' ' +
            String(to)
              .replace(/[^a-z]/g, '')
              .slice(0, 12)
          : ''),
    );
    return;
  }
  if (!done) return;
  toast(sharedMsg(to), 3000);
  track(
    'export',
    'shared ' +
      shareKind +
      (to
        ? ' ' +
          String(to)
            .replace(/[^a-z]/g, '')
            .slice(0, 12)
        : ''),
  );
  askRating();
};
/* real-time render of a 720x1280 clip: the parts as lanes with a moving playhead, pulsing on each beat */
/* Video export. Preferred: encode frame by frame (WebCodecs) into a regular MP4: faster than real time, silent, and the
   file has a correct length everywhere (Photos included). Fallback: record the canvas and audio in real time (MediaRecorder). */
async function videoEncodeConfig(sr) {
  if (!window.VideoEncoder || !window.AudioEncoder || !window.VideoFrame || !window.AudioData) return null;
  try {
    const a = { codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: 2, bitrate: 160000 };
    if (!(await AudioEncoder.isConfigSupported(a)).supported) return null;
    /* 1080x1920 (what TikTok, Reels and Shorts expect) when this phone can encode it, else 720x1280 */
    for (const [codec, width, height, bitrate] of [
      ['avc1.640028', 1080, 1920, 8000000],
      ['avc1.4d0028', 1080, 1920, 8000000],
      ['avc1.42002a', 1080, 1920, 8000000],
      ['avc1.42001f', 720, 1280, 3000000],
    ]) {
      const v = { codec, width, height, bitrate, framerate: 30 };
      try {
        if ((await VideoEncoder.isConfigSupported(v)).supported) return { v, a };
      } catch (e) {}
    }
    return null;
  } catch (e) {
    return null;
  }
}
let muxerLoad = null;
function loadMuxer() {
  return (
    muxerLoad ||
    (muxerLoad = new Promise((res, rej) => {
      if (window.Mp4Muxer) return res();
      const sc = document.createElement('script');
      sc.src = new URL('vendor/mp4-muxer.min.js', location.href).href;
      sc.onload = res;
      sc.onerror = () => {
        muxerLoad = null;
        rej(new Error('couldn’t load the video maker'));
      };
      /* mp4-muxer 5.1.3 (MIT), bundled */ document.head.appendChild(sc);
    }))
  );
}
/* The AAC settings the MP4 needs (AudioSpecificConfig). iPhone Safari hands over a whole MP4 ES descriptor instead, which the muxer
   wraps again: players then read "0 channels" and the video plays silent (owner's TestFlight video, 5 Dec). Unwrap it, or build it. */
function aacConfig(desc, sr) {
  const b = desc ? new Uint8Array(desc.buffer ? desc.buffer.slice(desc.byteOffset, desc.byteOffset + desc.byteLength) : desc) : null;
  if (b && b.length && b[0] !== 0x03) return b;
  if (b && b.length) {
    /* find the DecoderSpecificInfo (tag 5) inside the descriptor */
    for (let i = 0; i < b.length - 2; i++) {
      if (b[i] !== 0x05) continue;
      let j = i + 1,
        len = 0,
        k = 0;
      while (k < 4 && j < b.length) {
        const v = b[j++];
        len = (len << 7) | (v & 0x7f);
        k++;
        if (!(v & 0x80)) break;
      }
      if (len >= 2 && len <= 8 && j + len <= b.length && b[j] >> 3 === 2) return b.slice(j, j + len);
    }
  }
  const rates = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000],
    fi = Math.max(0, rates.indexOf(sr));
  /* AAC-LC (2), the rate's index, 2 channels */
  return new Uint8Array([(2 << 3) | (fi >> 1), ((fi & 1) << 7) | (2 << 3)]);
}
function aacMeta(m, sr) {
  if (!m || !m.decoderConfig) return m;
  return { ...m, decoderConfig: { ...m.decoderConfig, description: aacConfig(m.decoderConfig.description, sr) } };
}
async function encodeVideo(mix, cfg, onProgress, painter) {
  await loadMuxer();
  const FPS = 30,
    sr = mix.sampleRate,
    { cv, draw, W, H } = painter(mix, cfg.v.width);
  const muxer = new Mp4Muxer.Muxer({
    target: new Mp4Muxer.ArrayBufferTarget(),
    video: { codec: 'avc', width: W, height: H, frameRate: FPS },
    audio: { codec: cfg.a.codec.startsWith('mp4a') ? 'aac' : 'opus', sampleRate: sr, numberOfChannels: 2 },
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  });
  let err = null;
  const fail = (e) => {
    err = err || e;
  };
  const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: fail });
  ve.configure(cfg.v);
  const ae = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, aacMeta(m, sr)), error: fail });
  ae.configure(cfg.a);
  const L = mix.getChannelData(0),
    R = mix.numberOfChannels > 1 ? mix.getChannelData(1) : L,
    N = mix.length,
    B = 1024;
  for (let i = 0; i < N; i += B) {
    const n = Math.min(B, N - i),
      d = new Float32Array(n * 2);
    d.set(L.subarray(i, i + n), 0);
    d.set(R.subarray(i, i + n), n);
    const ad = new AudioData({
      format: 'f32-planar',
      sampleRate: sr,
      numberOfFrames: n,
      numberOfChannels: 2,
      timestamp: Math.round((i * 1e6) / sr),
      data: d,
    });
    ae.encode(ad);
    ad.close();
  }
  const frames = Math.ceil(mix.duration * FPS);
  for (let f = 0; f < frames; f++) {
    if (err) throw err;
    draw(f / FPS);
    const vf = new VideoFrame(cv, { timestamp: Math.round((f * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
    ve.encode(vf, { keyFrame: f % 60 === 0 });
    vf.close();
    if (ve.encodeQueueSize > 8 || f % 15 === 0) {
      onProgress && onProgress((frames - f) / FPS);
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  await ve.flush();
  await ae.flush();
  if (err) throw err;
  ve.close();
  ae.close();
  muxer.finalize();
  return new Blob([muxer.target.buffer], { type: 'video/mp4' });
}
/* Free videos end on a card (1.5 s after the music; owner, 28 Nov): the Noodle name and "Free on the App Store". Pro videos end with the music. */
const END_CARD_S = 1.5;
function withEndCard(mix) {
  if (isPro()) return mix;
  const n = mix.length + Math.round(END_CARD_S * mix.sampleRate),
    out = new AudioBuffer({ numberOfChannels: mix.numberOfChannels, length: n, sampleRate: mix.sampleRate });
  for (let c = 0; c < mix.numberOfChannels; c++) out.copyToChannel(mix.getChannelData(c), c);
  out._songEnd = mix.duration;
  out._ba = mix._ba;
  return out;
}
async function recordVideo(mix, onProgress, painter = videoPainter) {
  mix = withEndCard(mix);
  const cfg = await videoEncodeConfig(mix.sampleRate);
  if (cfg) {
    try {
      return await encodeVideo(mix, cfg, onProgress, painter);
    } catch (e) {
      console.warn('frame-by-frame video failed, recording in real time instead', e);
    }
  }
  return recordVideoRT(mix, onProgress, painter);
}
/* the video's picture at time tt: the parts as lanes with a moving playhead, pulsing on each beat */
/* a canvas for video frames: drawn in 720x1280 units, stored at the encoder's size (1080x1920 on most phones) */
function videoCanvas(px) {
  px = px || 720;
  const cv = document.createElement('canvas');
  cv.width = px;
  cv.height = Math.round((px * 16) / 9);
  const g = cv.getContext('2d');
  g.scale(px / 720, px / 720);
  return { cv, g, W: cv.width, H: cv.height };
}
/* the Noodle word mark: "oo" in amber */
function vLogo(g, x, y, size, center) {
  g.font = `700 ${size}px Unbounded, Arial Black, sans-serif`;
  g.textAlign = 'left';
  const w1 = g.measureText('N').width,
    w2 = g.measureText('oo').width,
    w3 = g.measureText('dle').width,
    tx = center ? x - (w1 + w2 + w3) / 2 : x;
  const a = g.globalAlpha;
  g.fillStyle = '#eceef2';
  g.fillText('N', tx, y);
  g.fillText('dle', tx + w1 + w2, y);
  g.fillStyle = '#f1c75b';
  g.fillText('oo', tx + w1, y);
  g.globalAlpha = a;
  g.textAlign = 'center';
}
/* free videos: a small see-through Noodle mark in the top left, clear of TikTok's, Reels' and Shorts' buttons (owner, 28 Nov); Pro has none */
function vWatermark(g) {
  if (isPro()) return;
  g.save();
  g.globalAlpha = 0.45;
  vLogo(g, 44, 122, 26, false);
  g.restore();
}
/* the end card of free videos (after the music, see withEndCard) */
function vEndCard(g, mix, tt) {
  if (mix._songEnd == null || tt <= mix._songEnd) return;
  const W = 720,
    H = 1280,
    a = Math.min(1, (tt - mix._songEnd) / 0.3);
  g.globalAlpha = a;
  g.fillStyle = '#121418';
  g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(241,199,91,0.14)';
  g.beginPath();
  g.arc(W / 2, H * 0.42, 190, 0, 7);
  g.fill();
  g.globalAlpha = a;
  vLogo(g, W / 2, H * 0.42 + 36, 104, true);
  g.textAlign = 'center';
  g.fillStyle = '#c9ced6';
  g.font = '500 36px Barlow, sans-serif';
  g.fillText('Make the song in your head.', W / 2, H * 0.42 + 120); /* noodle/BRAND.md (owner, 5 Dec: not a humming app) */
  g.fillStyle = '#eceef2';
  g.font = '700 34px Barlow, sans-serif';
  g.fillText('Free on the App Store', W / 2, H * 0.42 + 250);
  g.globalAlpha = 1;
}
/* The videos' picture of the song, drawn like the project's timeline (owner, 5 Dec): one row per track with its name on the left, each part as a
   box in the track's colour with its notes, hits or waveform inside, bar numbers on top, about 8 bars on screen. The playhead moves to the
   middle, then stays there while the song scrolls past, then moves to the end (16 bars: bars 1-4 it moves, 5-12 the song scrolls, the last 4 it
   moves again). The song is drawn `reps` times in a row (a song that loops). */
const V_VIEW_BARS = 8;
function vLanes() {
  return s2Lanes()
    .map((L) => ({ L, ts: L.tracks.filter((t) => hasContent(t) && !t.guide && !t._pvTemp) }))
    .filter((x) => x.ts.length && x.L.tracks[0].inst !== 'mix' && INST[x.L.tracks[0].inst].kind !== 'mix');
}
function vTimeline(g, o) {
  const { x, y, w, h, ph } = o,
    lanes = o.lanes,
    n16 = steps(),
    end = n16 * (o.reps || 1),
    view = Math.min(end, V_VIEW_BARS * 16),
    v0 = Math.max(0, Math.min(end - view, ph - view / 2)),
    HW = 150,
    RH = (S.secs || []).length ? 64 : 40,
    tx = x + HW,
    tw = w - HW,
    X = (s) => tx + ((s - v0) / view) * tw,
    laneH = Math.min(120, (h - RH) / Math.max(1, lanes.length)),
    rows = Math.max(1, lanes.length);
  g.save();
  /* bar numbers, every bar (every 2nd when there's no room), and the sections' names */
  g.font = '600 20px Barlow, sans-serif';
  g.textAlign = 'left';
  for (let b = Math.floor(v0 / 16); b * 16 < v0 + view; b++) {
    const xb = X(b * 16);
    if (xb < tx - 1) continue;
    g.fillStyle = '#2a2e36';
    g.fillRect(xb, y + RH - 6, 1.5, rows * laneH + 6);
    g.fillStyle = '#8a919c';
    g.fillText(String((b % (n16 / 16)) + 1), xb + 5, y + RH - 16);
  }
  for (const sc of S.secs || []) {
    for (let k = 0; k < (o.reps || 1); k++) {
      const a = sc.a * 16 + k * n16;
      if (a + 1 < v0 || a >= v0 + view) continue;
      const xa = Math.max(tx, X(a)),
        xe = Math.min(tx + tw, X(sc.b * 16 + k * n16));
      if (xe - xa < 30) continue;
      g.fillStyle = '#2a2e36';
      g.fillRect(xa + 2, y, xe - xa - 4, 26);
      g.fillStyle = '#c9ced6';
      g.font = '700 18px Barlow, sans-serif';
      if (typeof secLabel === 'function') g.fillText(secLabel(sc), xa + 10, y + 19, xe - xa - 20);
    }
  }
  lanes.forEach(({ L, ts }, i) => {
    const ly = y + RH + i * laneH,
      col = INST[ts[0].inst].color,
      bh = laneH - 10,
      by = ly + 4;
    g.fillStyle = '#181b21';
    g.fillRect(x, ly, w, laneH - 2);
    /* the track's name on the left, like the project */
    g.fillStyle = col;
    g.beginPath();
    g.arc(x + 16, ly + laneH / 2, 7, 0, 7);
    g.fill();
    g.fillStyle = '#eceef2';
    g.font = `700 ${Math.max(15, Math.min(24, laneH * 0.32))}px Barlow, sans-serif`;
    g.textBaseline = 'middle';
    let nm = typeof s2Name === 'function' ? s2Name(L) : partName(ts[0]);
    while (nm.length > 2 && g.measureText(nm).width > HW - 40) nm = nm.slice(0, -2).trimEnd() + '…';
    g.fillText(nm, x + 30, ly + laneH / 2);
    g.textBaseline = 'alphabetic';
    g.save();
    g.beginPath();
    g.rect(tx, ly, tw, laneH);
    g.clip();
    /* one pitch range per track, so its parts line up */
    const allP = [];
    ts.forEach((t) => t.notes && INST[t.inst].kind === 'pitched' && t.notes.forEach((nt) => allP.push(pitchOf(nt))));
    const lo = allP.length ? Math.min(...allP) : 0,
      span = allP.length ? Math.max(6, Math.max(...allP) - lo) : 6;
    for (const tr of ts) {
      const ps = pSteps(tr),
        off = tr.off || 0;
      for (let k = 0; k < (o.reps || 1); k++)
        for (let r = 0; r < pLoops(tr); r++) {
          const a = off + r * ps + k * n16,
            b = Math.min(a + ps, (k + 1) * n16);
          if (b <= v0 || a >= v0 + view) continue;
          const xa = X(a) + 1.5,
            xb = X(b) - 1.5,
            u = (xb - xa) / ps,
            played = ph >= b ? 1 : ph >= a ? 0.5 : 0;
          g.globalAlpha = 0.22 + 0.1 * played;
          g.fillStyle = col;
          g.beginPath();
          if (g.roundRect) g.roundRect(xa, by, xb - xa, bh, 7);
          else g.rect(xa, by, xb - xa, bh);
          g.fill();
          g.globalAlpha = 0.95;
          g.strokeStyle = col;
          g.lineWidth = 2;
          g.stroke();
          const pad = Math.min(8, bh * 0.12),
            iy = by + pad,
            ih = bh - 2 * pad;
          g.fillStyle = col;
          const lit = (s0, s1) => (ph >= s0 && ph < s1 ? 1 : ph >= s1 ? 0.8 : 0.5);
          if (tr.inst === 'fx') {
            /* Transitions: the same shapes as in the project (risers, sweeps, impacts), lit while they play */
            for (const e of tr.fxs || []) {
              if (e.s < 0 || e.s >= ps) continue;
              const s0 = a + e.s,
                s1 = Math.min(a + e.s + e.l, b),
                x0 = xa + e.s * u,
                w2 = Math.max(4, (s1 - s0) * u - 2),
                y0 = iy + ih;
              g.globalAlpha = lit(s0, s1);
              g.fillStyle = ph >= s0 && ph < s1 ? '#ffffff' : col;
              g.beginPath();
              g.moveTo(x0, y0);
              for (let j = 0; j <= 24; j++) g.lineTo(x0 + (w2 * j) / 24, y0 - ih * (0.12 + 0.88 * fxShape(e, j / 24)));
              g.lineTo(x0 + w2, y0);
              g.closePath();
              if (e.k === 'sweepUp' || e.k === 'sweepDown') {
                const ga = g.globalAlpha;
                g.globalAlpha = ga * 0.5;
                g.fill();
                g.globalAlpha = ga;
                g.strokeStyle = g.fillStyle;
                g.lineWidth = 2;
                g.stroke();
              } else g.fill();
            }
          } else if (tr.notes && INST[tr.inst].kind === 'pitched') {
            const nh = Math.max(3, Math.min(10, ih / (span + 1)));
            for (const nt of tr.notes) {
              if (nt.s < 0 || nt.s >= ps) continue;
              const s0 = a + nt.s,
                s1 = Math.min(a + nt.s + nt.l, b);
              g.globalAlpha = lit(s0, s1);
              g.fillStyle = ph >= s0 && ph < s1 ? '#ffffff' : col;
              g.fillRect(xa + nt.s * u, iy + (ih - nh) * (1 - (pitchOf(nt) - lo) / span), Math.max(3, (s1 - s0) * u - 2), nh);
            }
          } else if (tr.hits && tr.hits.length) {
            const rws = [...new Set(tr.hits.map((q) => q.d))],
              hh = Math.max(3, Math.min(10, ih / Math.max(3, rws.length)));
            for (const q of tr.hits) {
              if (q.s < 0 || q.s >= ps) continue;
              const s0 = a + q.s,
                ri = rws.indexOf(q.d);
              g.globalAlpha = lit(s0, s0 + 1.5);
              g.fillStyle = ph >= s0 && ph < s0 + 1.5 ? '#ffffff' : col;
              g.fillRect(
                xa + q.s * u,
                iy + (ih - hh) * (rws.length > 1 ? ri / (rws.length - 1) : 0.5),
                Math.max(3, Math.min(u - 1, 10)),
                hh,
              );
            }
          } else if (tr.inst === 'vox' && tr._raw && tr._raw.x) {
            const raw = tr._raw,
              N = Math.max(8, Math.floor((xb - xa) / 4)),
              a0 = (tr.va || 0) * raw.sr,
              spn = ps * stepDur() * raw.sr;
            for (let j = 0; j < N; j++) {
              const i0 = Math.floor(a0 + (j / N) * spn),
                i1 = Math.floor(a0 + ((j + 1) / N) * spn);
              let m = 0;
              for (let q = i0; q < i1; q += 16) m = Math.max(m, Math.abs(raw.x[q] || 0));
              const hh = Math.max(2, Math.min(1, m * 2) * ih);
              g.globalAlpha = a + (j / N) * ps < ph ? 0.95 : 0.5;
              g.fillRect(xa + ((xb - xa) * j) / N, iy + (ih - hh) / 2, 2.5, hh);
            }
          }
          g.globalAlpha = 1;
        }
    }
    g.restore();
  });
  /* the playhead */
  const px = X(Math.min(ph, end));
  g.fillStyle = '#eceef2';
  g.fillRect(px - 1.5, y + RH - 10, 3, rows * laneH + 10);
  g.beginPath();
  g.moveTo(px - 9, y + RH - 14);
  g.lineTo(px + 9, y + RH - 14);
  g.lineTo(px, y + RH - 2);
  g.fill();
  g.restore();
  return y + RH + rows * laneH;
}
function videoPainter(mix, px) {
  const W = 720,
    H = 1280,
    { cv, g } = videoCanvas(px);
  const lanes = vLanes(),
    L = loopLen(),
    beat = 60 / S.bpm,
    title = S.title ? S.title : songTitle().replace('Noodle ', '');
  const draw = (tt) => {
    g.fillStyle = '#121418';
    g.fillRect(0, 0, W, H);
    const pulse = Math.max(0, 1 - ((tt % beat) / beat) * 3);
    g.fillStyle = `rgba(241,199,91,${0.08 + 0.12 * pulse})`;
    g.beginPath();
    g.arc(W / 2, H * 0.2, 120 + 30 * pulse, 0, 7);
    g.fill();
    g.font = '700 56px Unbounded, Arial Black, sans-serif';
    g.textAlign = 'left';
    const w1 = g.measureText('N').width,
      w2 = g.measureText('oo').width,
      w3 = g.measureText('dle').width,
      tx = (W - w1 - w2 - w3) / 2;
    g.fillStyle = '#eceef2';
    g.fillText('N', tx, H * 0.2 + 20);
    g.fillText('dle', tx + w1 + w2, H * 0.2 + 20);
    g.fillStyle = '#f1c75b';
    g.fillText('oo', tx + w1, H * 0.2 + 20);
    g.textAlign = 'center';
    g.fillStyle = '#9aa1ad';
    g.font = '500 30px Barlow, sans-serif';
    g.fillText(title, W / 2, H * 0.2 + 80);
    const songEnd = S.loops * L,
      ph = tt >= songEnd ? S.loops * steps() : tt / stepDur();
    vTimeline(g, { x: 30, y: H * 0.36, w: W - 60, h: H * 0.5, ph, lanes, reps: S.loops });
    g.fillStyle = '#2f343d';
    g.fillRect(60, H - 120, W - 120, 6);
    g.fillStyle = '#ef4a3c';
    g.fillRect(60, H - 120, (W - 120) * Math.min(1, tt / mix.duration), 6);
    vWatermark(g);
    vEndCard(g, mix, tt);
  };
  return { cv, draw, W: cv.width, H: cv.height };
}
async function recordVideoRT(mix, onProgress, painter = videoPainter) {
  audioBusy++;
  try {
    return await recordVideoRT1(mix, onProgress, painter);
  } finally {
    audioBusy--;
  }
}
async function recordVideoRT1(mix, onProgress, painter) {
  const mime = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(
    (m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m),
  );
  if (!mime) throw new Error('this browser can’t record video');
  const { cv, draw } = painter(mix, 720);
  const dest = ctx.createMediaStreamDestination(),
    src = ctx.createBufferSource(),
    mon = ctx.createGain();
  src.buffer = mix;
  src.connect(dest);
  mon.gain.value = 0;
  src.connect(mon);
  mon.connect(ctx.destination); // silent: keeps the graph running, nothing plays out loud
  const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3000000 });
  const chunks = [];
  rec.ondataavailable = (e) => {
    if (e.data && e.data.size) chunks.push(e.data);
  };
  const stopped = new Promise((r) => (rec.onstop = r));
  draw(0);
  rec.start(250);
  const startAt = ctx.currentTime + 0.15;
  src.start(startAt);
  await new Promise((res) => {
    const step = () => {
      const tt = ctx.currentTime - startAt;
      draw(Math.max(0, tt));
      onProgress && onProgress(Math.max(0, mix.duration - tt));
      if (tt >= mix.duration + 0.15) {
        res();
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  rec.stop();
  await stopped;
  try {
    mon.disconnect();
  } catch (e) {}
  return new Blob(chunks, { type: mime.split(';')[0] });
}
async function offerFile(filename, blob) {
  let dl = null;
  try {
    if (window.claude && window.claude.use) dl = await window.claude.use('downloads');
  } catch (e) {}
  if (dl && !/\.(gif|png|jpe?g|webp|mp4|webm|mov|txt|json|md|docx|pptx|epub|csv|ttf|html|svg|pdf|xlsx|zip|fig)$/i.test(filename)) {
    const u = new Uint8Array(await blob.arrayBuffer());
    blob = zip([{ name: filename, data: u }]);
    filename = filename.replace(/\.[^.]+$/, '') + '.zip';
  }
  if (dl) {
    try {
      await dl.save({ filename, data: blob });
      toast('Saved ' + filename);
    } catch (e) {
      if (e && e.code === 'declined') toast('Download cancelled');
      else toast('The download couldn’t start here (' + ((e && e.code) || 'error') + ').');
    }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 4000);
}
init();
