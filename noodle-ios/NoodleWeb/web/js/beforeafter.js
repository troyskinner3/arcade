'use strict';
/* ============================== before → after video ==============================
   The share video that sells Noodle (noodle/SHARE_VIDEO.md): one bar of what you put in (your hum, beatbox or singing as the mic
   heard it; for a part you drew or played, that part alone), then a hard cut on the next downbeat to the whole song picking up at
   the next bar, so it flows straight on. Captions: "From this" then "To this" (owner, 5 Dec). */
const BA_BEFORE = 'From this',
  BA_AFTER = 'To this',
  BA_MAX_S = 15;

/* A part's own recording, kept on the phone so the video can play it after Noodle closes (vocals already keep theirs). Saved under
   'src'+id: not in song links or backups (only 'vox' recordings travel), so nothing new leaves the phone. */
function keepSource(tr) {
  try {
    if (!tr || !tr._raw || tr.inst === 'vox' || !tr._an || !(tr._an.align >= 0)) return false;
    const { x, sr } = tr._raw,
      pcm = new Int16Array(x.length);
    for (let i = 0; i < x.length; i++) pcm[i] = Math.max(-32767, Math.min(32767, Math.round(x[i] * 32767)));
    tr.srcAlign = +tr._an.align.toFixed(4);
    tr.srcBpm = S.bpm;
    takeStore.put('src' + tr.id, { sr, pcm });
    return true;
  } catch (e) {
    return false;
  }
}
/* the recording behind a part, with `at` = the second in it where the part's first step is, and the tempo it was recorded at */
async function baSource(tr, depth = 0) {
  if (tr.inst === 'vox') {
    if (!tr._raw && tr.va != null) {
      try {
        await loadVox(tr);
      } catch (e) {}
    }
    return tr._raw ? { x: tr._raw.x, sr: tr._raw.sr, at: tr.va || 0, bpm: S.bpm } : null;
  }
  if (tr._raw && tr._an && tr._an.align >= 0) return { x: tr._raw.x, sr: tr._raw.sr, at: tr._an.align, bpm: tr.srcBpm || S.bpm };
  if (tr.srcAlign != null) {
    const r = await takeStore.get('src' + tr.id);
    if (r && r.pcm && r.pcm.length && r.sr > 0) {
      const x = new Float32Array(r.pcm.length);
      for (let i = 0; i < x.length; i++) x[i] = r.pcm[i] / 32767;
      return { x, sr: r.sr, at: tr.srcAlign, bpm: tr.srcBpm || S.bpm };
    }
  }
  const o = tr.copyOf != null && depth < 4 && S.tracks.find((t) => t.id === tr.copyOf);
  return o ? baSource(o, depth + 1) : null;
} /* a copy plays the same recording */
/* what kind of "before" a part gives: hummed, sang, beatboxed (from the mic), or just the part ("part": drawn, Play Pad, typed) */
const baType = (tr, src) => (!src ? 'part' : tr.inst === 'vox' ? 'sing' : INST[tr.inst].kind === 'pitched' ? 'hum' : 'beatbox');
/* ---- Where the cut goes (owner, 5 Dec: "the best case is the lead right before the chorus drop, then it switches right when the chorus
   drops"). The drop: the first Chorus or Drop section that isn't at the very start; with no sections, the bar where the most tracks come
   in at once (at least 2 more than the bar before). With neither, the cut follows the part (its first bar, then the next bar). ---- */
const BA_DROP_SECS = ['Chorus', 'Drop'];
const baBars = () => Math.max(1, Math.round(steps() / 16));
const baBeforeBars = () => (16 * stepDur() < 2 ? 2 : 1); /* a bar shorter than 2 s (fast songs): 2 bars, so there's time to hear it */
/* does this part make sound in bar b (0-based, in the song)? */
function baPlaysIn(tr, b) {
  const a = b * 16,
    z = a + 16;
  if (tr.inst === 'vox') {
    const off = tr.off || 0;
    return off < z && off + pSteps(tr) * pLoops(tr) > a;
  }
  const evs = songEvents(tr, (tr.notes && tr.notes.length ? tr.notes : tr.hits) || []);
  return evs.some((e) => e.s < z && e.s + (e.l || 1) > a);
}
const baLaneParts = () =>
  S.tracks.filter(
    (t) =>
      hasContent(t) &&
      !t.guide &&
      !t.mfx &&
      !t._pvTemp &&
      INST[t.inst].kind !== 'mix' &&
      t.inst !== 'fx' &&
      (t.inst === 'vox' || (t.notes && t.notes.length) || (t.hits && t.hits.length)),
  );
function baDrop() {
  const nb = baBeforeBars(),
    bars = baBars();
  if (bars < nb + 2) return null;
  const sec = (S.secs || []).filter((x) => BA_DROP_SECS.includes(x.name) && x.a >= nb && x.a <= bars - 2).sort((p, q) => p.a - q.a)[0];
  if (sec) return { bar: sec.a, how: 'section' };
  const lanes = new Map();
  baLaneParts().forEach((t) => {
    const k = s2LaneId(t);
    if (!lanes.has(k)) lanes.set(k, []);
    lanes.get(k).push(t);
  });
  const act = (b) => [...lanes.values()].filter((ts) => ts.some((t) => baPlaysIn(t, b))).length;
  let best = null;
  for (let b = nb; b <= bars - 2; b++) {
    const up = act(b) - act(b - 1);
    if (up >= 2 && (!best || up > best.up)) best = { bar: b, up };
  }
  return best ? { bar: best.bar, how: 'jump' } : null;
}
/* What the video can start with: one choice per track (owner, 5 Dec: the list showed every part, so names repeated). Each choice says which
   bars it plays (B) and where the cut is: right before the drop when the track plays there, else its first part with sound. Best first:
   tracks that play into the drop, then (owner, 28 Nov) tracks recorded with the mic, hummed, then sung, then beatboxed; with none, Lead, then
   Keys and other tune parts, then Bass, then drums. Picked in Share before the video is made (S.baPart: the part's id). */
const BA_TYPE_RANK = { hum: 0, sing: 1, beatbox: 2 },
  BA_INST_RANK = (t) => (t.inst === 'lead' ? 0 : t.inst === 'keys' ? 1 : t.inst === 'bass' ? 3 : INST[t.inst].kind === 'pitched' ? 2 : 4);
async function baChoices() {
  const nb = baBeforeBars(),
    bars = baBars(),
    drop = baDrop(),
    byLane = new Map();
  for (const t of baLaneParts()) {
    const k = s2LaneId(t);
    if (!byLane.has(k)) byLane.set(k, []);
    byLane.get(k).push(t);
  }
  const mic = [],
    other = [];
  for (const [lane, ts] of byLane) {
    ts.sort((a, b) => (a.off || 0) - (b.off || 0));
    const into = drop && ts.find((t) => baPlaysIn(t, drop.bar - 1)),
      first = (t) => Math.floor((t.off || 0) / 16) % bars;
    let got = null;
    /* with the mic: its recording, at the drop if a recorded part plays there, else its first recorded part */
    const recs = [];
    for (const t of ts) {
      const src = await baSource(t);
      if (src) recs.push({ t, src });
    }
    const recInto = drop && recs.find((r) => baPlaysIn(r.t, drop.bar - 1));
    if (recInto) got = { tr: recInto.t, src: recInto.src, B: drop.bar - nb, cut: drop.bar, drop: drop.how };
    else if (recs.length) got = { tr: recs[0].t, src: recs[0].src, B: first(recs[0].t), cut: first(recs[0].t) + nb };
    if (got) {
      mic.push({ ...got, lane, type: baType(got.tr, got.src) });
      continue;
    }
    if (ts[0].inst === 'vox') continue;
    other.push(
      into
        ? { tr: into, lane, src: null, type: 'part', B: drop.bar - nb, cut: drop.bar, drop: drop.how }
        : { tr: ts[0], lane, src: null, type: 'part', B: first(ts[0]), cut: first(ts[0]) + nb },
    );
  }
  const atDrop = (a, b) => (b.drop ? 1 : 0) - (a.drop ? 1 : 0);
  if (mic.length) return mic.sort((a, b) => atDrop(a, b) || BA_TYPE_RANK[a.type] - BA_TYPE_RANK[b.type] || a.B - b.B);
  return other.sort((a, b) => atDrop(a, b) || BA_INST_RANK(a.tr) - BA_INST_RANK(b.tr) || a.B - b.B);
}
/* the chosen one: S.baPart, or the track it's on (a part may since have been split or moved), else the best */
const baCur = (cs) => {
  const t = S.tracks.find((x) => x.id === S.baPart);
  return (t && cs.find((c) => c.lane === s2LaneId(t))) || cs[0] || null;
};
async function baPick() {
  return baCur(await baChoices());
}
const baLabel = (c) =>
  (typeof s2Name === 'function' && s2Lane(c.lane) ? s2Name(s2Lane(c.lane)) : partName(c.tr)) +
  ({ hum: ' (hummed)', sing: ' (sung)', beatbox: ' (beatboxed)' }[c.type] || '');
const baBar = (c) => c.B + 1;
const baRms = (d, a, b) => {
  let s = 0,
    n = 0;
  for (let i = Math.max(0, a); i < Math.min(d.length, b); i += 4) {
    s += d[i] * d[i];
    n++;
  }
  return n ? Math.sqrt(s / n) : 0;
};
/* The audio: [bars B.. of the chosen track] then the whole song from the cut (right on the drop when it can). The before is turned up to sit
   just under the song, so the cut hits harder without dropping in energy. The after ends at the song's end when 2+ bars fit, else carries on
   from bar 1 (a song made to loop). */
async function baMix() {
  const pick = await baPick();
  if (!pick) throw new Error('nothing to show yet');
  const { tr, type, B } = pick,
    cutBar = pick.cut,
    nb = cutBar - B,
    sr = ctx.sampleRate,
    bar = 16 * stepDur(),
    n16 = steps(),
    songBars = baBars();
  let after = Math.max(2, Math.min(8, Math.floor((BA_MAX_S - nb * bar) / bar))); /* about 15 s in all */
  if (cutBar + after > songBars && songBars - cutBar >= 2) after = songBars - cutBar; /* end with the song, not back at its start */
  const K = cutBar + after <= songBars ? 1 : 2;
  const mix = await renderMix(K, false),
    barN = Math.round(bar * sr),
    beforeN = nb * barN,
    tailN = Math.round(0.8 * sr),
    afterN = Math.min(after * barN + tailN, mix.length - cutBar * barN);
  const out = new AudioBuffer({ numberOfChannels: 2, length: beforeN + afterN, sampleRate: sr }),
    bf = await baBefore(pick, beforeN, barN, B, K);
  const mL = mix.getChannelData(0),
    mR = mix.getChannelData(1),
    a0 = cutBar * barN,
    ref = Math.max(baRms(mL, a0, a0 + 2 * barN), baRms(mR, a0, a0 + 2 * barN), 1e-4),
    have = Math.max(baRms(bf.L, 0, beforeN), baRms(bf.R, 0, beforeN));
  let gain = have > 1e-5 ? Math.min(24, (0.8 * ref) / have) : 1;
  let pk = 0;
  for (let i = 0; i < beforeN; i++) pk = Math.max(pk, Math.abs(bf.L[i] * gain), Math.abs(bf.R[i] * gain));
  if (pk > 0.95) gain *= 0.95 / pk;
  const fadeN = Math.round(0.012 * sr),
    oL = out.getChannelData(0),
    oR = out.getChannelData(1);
  for (let i = 0; i < beforeN; i++) {
    const k = gain * (i > beforeN - fadeN ? (beforeN - i) / fadeN : 1); /* no click at the cut */
    oL[i] = bf.L[i] * k;
    oR[i] = bf.R[i] * k;
    bf.mono[i] *= k;
  }
  oL.set(mL.subarray(a0, a0 + afterN), beforeN);
  oR.set(mR.subarray(a0, a0 + afterN), beforeN);
  const f0 = beforeN + after * barN;
  for (let i = f0; i < out.length; i++) {
    const k = Math.pow(Math.max(0, 1 - (i - f0) / tailN), 2);
    oL[i] *= k;
    oR[i] *= k;
  } /* ends on a bar line, the last notes ringing out */
  out._ba = {
    cut: beforeN / sr,
    w0: cutBar * 16,
    w1: (cutBar + after) * 16,
    n16,
    type,
    partId: tr.id,
    before: bf.mono,
    beforeBars: nb,
    afterBars: after,
    drop: pick.drop || 'none',
  };
  return out;
}
/* The before as it sounds (not yet turned up), as L, R and mono (for the picture). A part recorded with the mic: those bars of the
   recording exactly as the mic heard it (light clean-up, never sped up or tuned: it's the "from this"). A part made any other way: the
   track on its own with everything the song does to it in those bars, its sound, effects, Mix effects and the master (owner, 5 Dec: without
   the effects, the before sounded flat and the cut lost energy). */
async function baBefore(pick, beforeN, barN, B, K = 1) {
  const { tr, src } = pick,
    sr = ctx.sampleRate;
  if (src) {
    const m = new Float32Array(beforeN),
      ps = pSteps(tr),
      st = B * 16 - (tr.off || 0),
      rel = (st >= ps ? st % ps : st) * (60 / src.bpm / 4),
      x = biquad(src.x, 'hp', 80, 0.707, src.sr); /* no rumble */
    for (let i = 0; i < beforeN; i++) {
      const p = (src.at + rel + i / sr) * src.sr,
        i0 = Math.floor(p),
        fr = p - i0;
      m[i] = (x[i0] || 0) * (1 - fr) + (x[i0 + 1] || 0) * fr;
    }
    return { L: m, R: m, mono: new Float32Array(m) };
  }
  const only = new Set(S.tracks.filter((t) => s2LaneId(t) === pick.lane).map((t) => t.id)),
    r = await renderMix(K, false, { only, until: (B * barN + beforeN) / sr + 0.05 }),
    L = r.getChannelData(0).slice(B * barN, B * barN + beforeN),
    R = r.getChannelData(1).slice(B * barN, B * barN + beforeN),
    mono = new Float32Array(beforeN);
  for (let i = 0; i < beforeN; i++) mono[i] = 0.5 * ((L[i] || 0) + (R[i] || 0));
  return { L, R, mono };
}
/* Share → Starts with: play a choice's before, turned up like in the video, so you can hear which is best */
let baPrevSrc = null,
  baPrevN = 0;
async function baPreview(c) {
  const me = ++baPrevN;
  try {
    ensureCtx();
    if (baPrevSrc) {
      try {
        baPrevSrc.stop();
      } catch (e) {}
      baPrevSrc = null;
    }
    await renderDirty();
    const sr = ctx.sampleRate,
      barN = Math.round(16 * stepDur() * sr),
      n = (c.cut - c.B) * barN,
      d = await baBefore(c, n, barN, c.B, c.B + (c.cut - c.B) > baBars() ? 2 : 1);
    if (me !== baPrevN) return; /* another row was tapped meanwhile */
    let pk = 1e-4;
    for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d.L[i]), Math.abs(d.R[i]));
    const g = Math.min(12, 0.8 / pk),
      ab = ctx.createBuffer(2, n, sr),
      oL = ab.getChannelData(0),
      oR = ab.getChannelData(1);
    for (let i = 0; i < n; i++) {
      oL[i] = d.L[i] * g;
      oR[i] = d.R[i] * g;
    }
    const s0 = ctx.createBufferSource();
    s0.buffer = ab;
    s0.connect(ctx.destination);
    s0.start();
    baPrevSrc = s0;
  } catch (e) {}
}
/* the picture: the caption, the before as a waveform drawn while you hear it, a flash on the cut, then the song's parts as lanes */
function baPainter(mix, px) {
  const W = 720,
    H = 1280,
    { cv, g } = videoCanvas(px),
    A = mix._ba,
    beat = 60 / S.bpm,
    bar = 4 * beat;
  const lanes = vLanes(),
    win = A.w1 - A.w0,
    reps = A.w1 > A.n16 ? 2 : 1;
  const COLS = 120,
    peaks = new Float32Array(COLS);
  {
    const d = A.before,
      per = Math.floor(d.length / COLS);
    let mx = 1e-4;
    for (let c = 0; c < COLS; c++) {
      let m = 0;
      for (let i = c * per; i < (c + 1) * per; i += 8) m = Math.max(m, Math.abs(d[i] || 0));
      peaks[c] = m;
      mx = Math.max(mx, m);
    }
    for (let c = 0; c < COLS; c++) peaks[c] = Math.pow(peaks[c] / mx, 0.7);
  }
  const lead = S.tracks.find((t) => t.id === A.partId),
    leadCol = lead ? INST[lead.inst].color : '#f1c75b';
  const caption = (t, y) => {
    g.textAlign = 'center';
    g.fillStyle = '#eceef2';
    g.font = '700 64px "Barlow Semi Condensed", Barlow, sans-serif';
    g.fillText(t, W / 2, y);
  };
  const draw = (tt) => {
    g.fillStyle = '#121418';
    g.fillRect(0, 0, W, H);
    if (tt < A.cut) {
      const f = tt / A.cut,
        pulse = Math.max(0, 1 - ((tt % beat) / beat) * 3);
      caption(BA_BEFORE, H * 0.27);
      const x0 = 60,
        lw = W - 120,
        cy = H * 0.5,
        hh = 200,
        cw = lw / COLS;
      for (let c = 0; c < COLS; c++) {
        const on = c / COLS < f,
          h = Math.max(4, peaks[c] * hh * (on ? 1 : 0.9));
        g.globalAlpha = on ? 1 : 0.25;
        g.fillStyle = on ? leadCol : '#5d6470';
        g.fillRect(x0 + c * cw, cy - h / 2, Math.max(2, cw - 2), h);
      }
      g.globalAlpha = 1;
      g.fillStyle = '#eceef2';
      g.fillRect(x0 + f * lw - 1.5, cy - hh / 2 - 30, 3, hh + 60);
      g.fillStyle = `rgba(241,199,91,${0.25 + 0.5 * pulse})`;
      for (let b = 0; b < 4 * A.beforeBars; b++) {
        g.beginPath();
        g.arc(x0 + ((b + 0.5) / (4 * A.beforeBars)) * lw, cy + hh / 2 + 70, b === Math.floor(tt / beat) ? 9 : 5, 0, 7);
        g.fill();
      } /* the beats of the bar */
    } else {
      const ta = tt - A.cut,
        ph = Math.min(1, ta / ((A.w1 - A.w0) * stepDur())),
        sp = A.w0 + ph * win;
      caption(BA_AFTER, H * 0.27);
      vTimeline(g, { x: 30, y: H * 0.36, w: W - 60, h: H * 0.5, ph: sp, lanes, reps });
      const fl = Math.max(0, 1 - ta / 0.22);
      if (fl > 0) {
        g.fillStyle = `rgba(255,255,255,${0.55 * fl})`;
        g.fillRect(0, 0, W, H);
      } /* the cut */
    }
    vWatermark(g);
    vEndCard(g, mix, tt);
  };
  return { cv, draw, W: cv.width, H: cv.height };
}
