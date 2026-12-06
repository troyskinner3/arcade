/* Beatbox and Hum / sing / whistle: the maths, in plain Swift (no Apple frameworks), so it is tested on Linux too
   (noodle-ios/NoodleWeb/voice_check.swift). Voice.swift feeds it the mic and sends what it says. See Voice.swift for the method. */
import Foundation

/* a running low-pass that keeps its state between buffers */
struct Biquad {
  private var b0 = 0.0, b1 = 0.0, b2 = 0.0, a1 = 0.0, a2 = 0.0, x1 = 0.0, x2 = 0.0, y1 = 0.0, y2 = 0.0
  init(f0: Double, sr: Double, q: Double = 0.707, high: Bool = false) {
    let w = 2 * Double.pi * f0 / sr, cs = cos(w), al = sin(w) / (2 * q), a0 = 1 + al
    if high { b0 = (1 + cs) / 2 / a0; b1 = -(1 + cs) / a0 } else { b0 = (1 - cs) / 2 / a0; b1 = (1 - cs) / a0 }
    b2 = b0; a1 = -2 * cs / a0; a2 = (1 - al) / a0
  }
  mutating func run(_ x: Double) -> Double {
    let y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
    x2 = x1; x1 = x; y2 = y1; y1 = y
    return y
  }
}

enum VoiceMode: Int { case voice, whistle, beatbox }

struct VoiceCfg { var mode = VoiceMode.voice, key = 0, steps = [0, 2, 4, 5, 7, 9, 11], shift = 0, snap = true, ch: UInt8 = 0, gate = -42.0 }

/* one reader's state: used from one thread at a time (the audio thread) */
final class VoiceCore {
  var send: ([UInt8]) -> Void = { _ in }
  var onNote: (Int?) -> Void = { _ in }   // a note started (nil: it ended)
  var onHit: (Int) -> Void = { _ in }   // a drum was sent
  var onLevel: (Double) -> Void = { _ in }   // input level 0...1, a few times a second
  private var sr = 48000.0
  // pitch
  private var lp1 = Biquad(f0: 1000, sr: 48000), lp2 = Biquad(f0: 1000, sr: 48000)
  private var z: [Float] = []   // 16 kHz
  private var phase = 0.0, prevX = 0.0, newZ = 0
  private var d = [Double](repeating: 0, count: 300)
  private var cur: Int?, cand: Int?, candN = 0, offN = 0, frameN = 0, lpMode = VoiceMode.voice
  // beatbox
  private var low = Biquad(f0: 150, sr: 48000), hiss = Biquad(f0: 3000, sr: 48000, high: true)
  private var hist: [Double] = []
  private var since = 1000, collecting = 0, fE = 0.0, fLow = 0.0, fHi = 0.0, lastS = 0.0
  private var drumOff: [(UInt8, Int)] = []   // note, blocks left

  func reset(sr r: Double, mode: VoiceMode) {
    sr = r; z = []; phase = 0; prevX = 0; newZ = 0; cur = nil; cand = nil; candN = 0; offN = 0
    setFilters(mode)
    low = Biquad(f0: 150, sr: r); hiss = Biquad(f0: 3000, sr: r, high: true); hist = []; since = 1000; collecting = 0; drumOff = []
  }
  /* every note still sounding, off */
  func allOff(_ c: VoiceCfg) {
    if let n = cur { send([0x80 | c.ch, UInt8(n), 0]) }
    for (n, _) in drumOff { send([0x89, n, 0]) }
    cur = nil; drumOff = []
  }
  private func setFilters(_ m: VoiceMode) {
    let f = m == .whistle ? 4500.0 : 1000.0
    lp1 = Biquad(f0: f, sr: sr); lp2 = Biquad(f0: f, sr: sr); lpMode = m
  }
  func process(_ x: UnsafeBufferPointer<Float>, _ c: VoiceCfg) {
    if c.mode == .beatbox { beats(x, c) } else { pitch(x, c) }
  }

  // MARK: Hum / sing / whistle

  private func pitch(_ x: UnsafeBufferPointer<Float>, _ c: VoiceCfg) {
    if c.mode != lpMode { setFilters(c.mode); z = [] }
    let step = sr / 16000
    for v in x {   // low-pass twice, then 16 kHz by linear interpolation
      let y = lp2.run(lp1.run(Double(v)))
      while phase <= 1 { z.append(Float(prevX + (y - prevX) * phase)); phase += step; newZ += 1 }
      phase -= 1; prevX = y
    }
    let win = c.mode == .whistle ? 256 : 400, tMin = c.mode == .whistle ? 4 : 16, tMax = c.mode == .whistle ? 40 : 280
    let need = win + tMax + 1
    if z.count > need * 3 { z.removeFirst(z.count - need * 2) }
    while newZ >= 160 && z.count >= need {   // a frame every 10 ms
      newZ -= 160
      let f = yin(Array(z.suffix(need)), win, tMin, tMax)
      frame(f.db, f.conf, f.midi, c)
    }
  }
  private func yin(_ z: [Float], _ win: Int, _ tMin: Int, _ tMax: Int) -> (db: Double, conf: Double, midi: Double) {
    var e = 0.0
    for j in 0..<win { let v = Double(z[j]); e += v * v }
    let db = 10 * log10(e / Double(win) + 1e-12)
    var run = 0.0
    d[0] = 1
    z.withUnsafeBufferPointer { zp in
      for tau in 1...tMax {
        var sum: Float = 0
        for j in 0..<win { let df = zp[j] - zp[j + tau]; sum += df * df }
        run += Double(sum)
        d[tau] = run > 0 ? Double(sum) * Double(tau) / run : 1
      }
    }
    var tb = -1, tau = tMin
    while tau <= tMax {
      if d[tau] < 0.12 { while tau + 1 <= tMax && d[tau + 1] < d[tau] { tau += 1 }; tb = tau; break }
      tau += 1
    }
    if tb < 0 { var mv = 9.0; for k in tMin...tMax where d[k] < mv { mv = d[k]; tb = k } }
    var tI = Double(tb)
    if tb > tMin && tb < tMax {
      let a = d[tb - 1], b = d[tb], cc = d[tb + 1], den = a - 2 * b + cc
      if abs(den) > 1e-9 { tI = Double(tb) + 0.5 * (a - cc) / den }
    }
    return (db, d[tb], 69 + 12 * log2((16000 / tI) / 440))
  }
  private func snapped(_ m: Double, _ c: VoiceCfg) -> Int {
    let r = Int(m.rounded())
    guard c.snap else { return r }
    var best = r, bd = 99.0
    for n in (r - 2)...(r + 2) where c.steps.contains(((n - c.key) % 12 + 12) % 12) && abs(Double(n) - m) < bd { best = n; bd = abs(Double(n) - m) }
    return best
  }
  private func frame(_ db: Double, _ conf: Double, _ midi: Double, _ c: VoiceCfg) {
    frameN += 1
    let voiced = conf < (c.mode == .whistle ? 0.15 : 0.2) && db > c.gate && midi.isFinite
    if voiced {
      offN = 0
      let m = midi + Double(c.shift), t = max(0, min(127, snapped(m, c)))
      if t == cur { cand = nil; candN = 0 } else {
        if t == cand { candN += 1 } else { cand = t; candN = 1 }
        let moved = cur == nil ? candN >= 2 : candN >= 3 && abs(m - Double(cur!)) > 0.7
        if moved {
          if let o = cur { send([0x80 | c.ch, UInt8(o), 0]) }
          let vel = UInt8(max(30, min(127, (db - c.gate) * 3 + 50)))
          send([0x90 | c.ch, UInt8(t), vel])
          cur = t; cand = nil; candN = 0
          onNote(t)
        }
      }
    } else if cur != nil {
      offN += 1
      if offN >= 4 {
        send([0x80 | c.ch, UInt8(cur!), 0])
        cur = nil
        onNote(nil)
      }
    }
    if frameN % 3 == 0 { onLevel(max(0, min(1, (db + 70) / 60))) }
  }

  // MARK: Beatbox

  private func beats(_ x: UnsafeBufferPointer<Float>, _ c: VoiceCfg) {
    let B = 128   // ~2.7 ms blocks
    var i = 0
    while i + B <= x.count {
      var e = 0.0, le = 0.0, he = 0.0
      for j in i..<(i + B) {
        let v = Double(x[j])
        e += v * v
        let l = low.run(v), h = hiss.run(v)
        le += l * l
        he += h * h
      }
      i += B
      block(10 * log10(e / Double(B) + 1e-12), e, le, he, c)
    }
  }
  /* one block: a hit starts when it is 10 dB over the quietest of the last ~27 ms (and ~70 ms after the last hit); its first ~16 ms
     are then sorted: mostly below 150 Hz → kick; mostly above 3 kHz → hat; else snare */
  private func block(_ db: Double, _ e: Double, _ le: Double, _ he: Double, _ c: VoiceCfg) {
    since += 1
    drumOff = drumOff.compactMap { item -> (UInt8, Int)? in
      if item.1 <= 1 { send([0x89, item.0, 0]); return nil }
      return (item.0, item.1 - 1)
    }
    let floor = hist.min() ?? db
    hist.append(db)
    if hist.count > 10 { hist.removeFirst() }
    if collecting > 0 {
      fE += e; fLow += le; fHi += he; collecting -= 1
      if collecting == 0 {
        let lowR = fLow / max(1e-12, fE), hiR = fHi / max(1e-12, fE)
        let note: UInt8 = lowR > 0.4 ? 36 : hiR > 0.6 ? 42 : 38   // kick, hat, snare
        let vel = UInt8(max(40, min(127, (lastS - c.gate) * 2.5 + 60)))
        send([0x99, note, vel])
        drumOff.append((note, 18))   // off ~50 ms later
        onHit(Int(note))
      }
    } else if db > c.gate && db - floor > 10 && since > 26 {
      since = 0; collecting = 6; fE = e; fLow = le; fHi = he; lastS = db
    }
    if since % 6 == 0 { onLevel(max(0, min(1, (db + 70) / 60))) }
  }
}
