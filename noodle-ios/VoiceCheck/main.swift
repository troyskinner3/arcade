// Checks VoiceCore (NoodleWeb/VoiceCore.swift) with made-up sounds, on Linux or a Mac:
//   swiftc -O ../NoodleWeb/VoiceCore.swift main.swift -o /tmp/voicecheck && /tmp/voicecheck
// Prints what it sent and when, and ends "VOICE OK" if every case did what it should.
import Foundation

let sr = 48000.0
var ok = true
func run(_ name: String, _ cfg: VoiceCfg, _ x: [Float], expect: (([(Double, [UInt8])]) -> Bool)) {
  let c = VoiceCore(); var t = 0.0, sent: [(Double, [UInt8])] = []
  c.send = { sent.append((t, $0)) }
  c.reset(sr: sr, mode: cfg.mode)
  var i = 0
  while i < x.count {
    let n = min(256, x.count - i)
    t = Double(i + n) / sr
    x[i..<(i + n)].withUnsafeBufferPointer { c.process($0, cfg) }
    i += n
  }
  let pass = expect(sent)
  if !pass { ok = false }
  print((pass ? "ok   " : "FAIL ") + name + ": " + sent.map { String(format: "%.0fms %@", $0.0 * 1000, $0.1.map { String($0) }.joined(separator: ",")) }.joined(separator: " | "))
}
func silence(_ s: Double) -> [Float] { [Float](repeating: 0, count: Int(s * sr)) }
func tone(_ hz: Double, _ s: Double, _ a: Float = 0.3) -> [Float] { (0..<Int(s * sr)).map { a * Float(sin(2 * .pi * hz * Double($0) / sr)) } }
func voice(_ hz: Double, _ s: Double) -> [Float] {   // a hum: fundamental plus harmonics
  var out: [Float] = []
  for i in 0..<Int(s * sr) {
    let p: Double = 2 * Double.pi * hz * Double(i) / sr
    let v: Double = 0.25 * sin(p) + 0.12 * sin(2 * p) + 0.06 * sin(3 * p)
    out.append(Float(v))
  }
  return out
}
var rng = SystemRandomNumberGenerator()
func noise(_ s: Double, _ a: Float) -> [Float] { (0..<Int(s * sr)).map { _ in a * Float.random(in: -1...1, using: &rng) } }
func decay(_ x: [Float], _ tau: Double) -> [Float] { x.enumerated().map { $0.1 * Float(exp(-Double($0.0) / sr / tau)) } }
func hp(_ x: [Float]) -> [Float] { var p: Float = 0; return x.map { let y = $0 - p; p = $0; return y } }   // first difference: hiss
func kick() -> [Float] {   // a falling low thump
  var out: [Float] = [], ph = 0.0
  for i in 0..<Int(0.12 * sr) {
    let f: Double = 55 + 60 * exp(-Double(i) / sr / 0.02)
    ph += 2 * Double.pi * f / sr
    out.append(Float(0.8 * sin(ph)))
  }
  return decay(out, 0.05)
}
func hat() -> [Float] { decay(hp(hp(noise(0.06, 0.6))), 0.015) }
func lp(_ x: [Float]) -> [Float] { var p: Float = 0; return x.map { p += 0.25 * ($0 - p); return p } }   // dull: a "k" or "pf"
func snare() -> [Float] { decay(zip(lp(noise(0.12, 0.8)), tone(190, 0.12, 0.25)).map { $0 + $1 }, 0.04) }
let ons = { (s: [(Double, [UInt8])]) in s.filter { $0.1[0] & 0xF0 == 0x90 } }

let hum = VoiceCfg(mode: .voice, key: 0, steps: [0, 2, 4, 5, 7, 9, 11], shift: 0, snap: true, ch: 0, gate: -42)
run("hum A3 (220 Hz) → 57, on within 80 ms, off after", hum, silence(0.2) + voice(220, 0.5) + silence(0.3)) { s in
  let o = ons(s); return o.count == 1 && o[0].1[1] == 57 && o[0].0 < 0.28 && s.last!.1 == [0x80, 57, 0] }
run("hum A3 then C4 → 57 then 60", hum, silence(0.1) + voice(220, 0.4) + voice(261.63, 0.4) + silence(0.2)) { s in
  ons(s).map { $0.1[1] } == [57, 60] }
run("hum B♭3 (233 Hz) snapped in C major → A or B", hum, silence(0.1) + voice(233.08, 0.4) + silence(0.2)) { s in
  let o = ons(s); return o.count == 1 && (o[0].1[1] == 57 || o[0].1[1] == 59) }
var free = hum; free.snap = false
run("hum B♭3, snap off → 58", free, silence(0.1) + voice(233.08, 0.4) + silence(0.2)) { s in ons(s).map { $0.1[1] } == [58] }
var up = hum; up.shift = 12
run("hum A3, Oct +1 → 69", up, silence(0.1) + voice(220, 0.4) + silence(0.2)) { s in ons(s).map { $0.1[1] } == [69] }
run("silence and quiet hiss → nothing", hum, silence(0.2) + noise(0.5, 0.002)) { s in s.isEmpty }
var wh = hum; wh.mode = .whistle
run("whistle 1760 Hz → A6 (93)", wh, silence(0.1) + tone(1760, 0.4, 0.2) + silence(0.2)) { s in ons(s).map { $0.1[1] } == [93] }
run("whistle 1046.5 then 1318.5 Hz → C6, E6", wh, silence(0.1) + tone(1046.5, 0.3, 0.2) + tone(1318.5, 0.3, 0.2) + silence(0.2)) { s in
  ons(s).map { $0.1[1] } == [84, 88] }

let bb = VoiceCfg(mode: .beatbox, gate: -42)
let gap = silence(0.25)
run("beatbox kick, hat, snare → 36, 42, 38 on channel 10", bb, gap + kick() + gap + hat() + gap + snare() + gap) { s in
  ons(s).map { $0.1[1] } == [36, 42, 38] && ons(s).allSatisfy { $0.1[0] == 0x99 } }
run("beatbox: each hit sent within 30 ms", bb, gap + kick() + gap) { s in let o = ons(s); return o.count == 1 && o[0].0 - 0.25 < 0.03 }
run("beatbox: quiet hiss → nothing", bb, noise(1, 0.003)) { s in s.isEmpty }
print(ok ? "VOICE OK" : "VOICE FAILED")
