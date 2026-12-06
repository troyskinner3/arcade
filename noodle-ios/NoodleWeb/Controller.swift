/* Controller tab (noodle/DAW.md, owner 6 Dec): the phone as a MIDI controller for a DAW on a computer. Built natively (owner: lowest
   delay; touches go straight to MidiOut, no web page in between), shown above the page's bottom bar when the page's Controller tab is
   picked ({type: 'controller', show, navH} on the noodleNative bridge). Home: a 2-column grid of controllers, settings in the gear menu.
   Each controller opens full screen. Notes on the MIDI channel in Settings; drums on channel 10 (General MIDI). Copy is terse and
   mechanical (noodle/STYLE.md). Usage goes to the page's window.noodleDaw (labels and counts, never device names). */
import SwiftUI
import UIKit
import CoreAudioKit

// MARK: colours (the page's: noodle/app.css)

extension UIColor {
  static let ctlBg = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.094, green: 0.098, blue: 0.106, alpha: 1) : UIColor(red: 0.949, green: 0.953, blue: 0.961, alpha: 1) }
  static let ctlCard = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.15, green: 0.155, blue: 0.17, alpha: 1) : UIColor.white }
  static let ctlInk = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.894, green: 0.898, blue: 0.906, alpha: 1) : UIColor(red: 0.086, green: 0.09, blue: 0.102, alpha: 1) }
  static let ctlMuted = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.557, green: 0.565, blue: 0.592, alpha: 1) : UIColor(red: 0.365, green: 0.38, blue: 0.412, alpha: 1) }
  static let ctlPad = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.2, green: 0.205, blue: 0.22, alpha: 1) : UIColor(red: 0.86, green: 0.87, blue: 0.885, alpha: 1) }
  static let ctlAcc = UIColor(red: 0.949, green: 0.702, blue: 0.239, alpha: 1)   // --lcd-ink
}
extension Color {
  static let ctlBg = Color(UIColor.ctlBg), ctlCard = Color(UIColor.ctlCard), ctlInk = Color(UIColor.ctlInk)
  static let ctlMuted = Color(UIColor.ctlMuted), ctlAcc = Color(UIColor.ctlAcc)
}

// MARK: music

let noteNames = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"]
struct CtlScale: Identifiable { let id: String, name: String, steps: [Int] }
let ctlScales = [
  CtlScale(id: "major", name: "Major", steps: [0, 2, 4, 5, 7, 9, 11]),
  CtlScale(id: "minor", name: "Minor", steps: [0, 2, 3, 5, 7, 8, 10]),
  CtlScale(id: "dorian", name: "Dorian", steps: [0, 2, 3, 5, 7, 9, 10]),
  CtlScale(id: "mixo", name: "Mixolydian", steps: [0, 2, 4, 5, 7, 9, 10]),
  CtlScale(id: "pmaj", name: "Major pentatonic", steps: [0, 2, 4, 7, 9]),
  CtlScale(id: "pmin", name: "Minor pentatonic", steps: [0, 3, 5, 7, 10]),
  CtlScale(id: "blues", name: "Blues", steps: [0, 3, 5, 6, 7, 10]),
  CtlScale(id: "chrom", name: "Chromatic", steps: Array(0..<12)),
]
/* the DAWs in Settings, each with its steps (researched 6 Dec 2026; sources in noodle/DAW.md). Cable to a Mac first: Audio MIDI Setup. */
struct CtlDaw: Identifiable { let id: String, name: String, steps: String }
let ctlDaws = [
  CtlDaw(id: "ableton", name: "Ableton Live", steps: "Settings → Link, Tempo & MIDI → iPhone → Track: On.\nArm a MIDI track."),
  CtlDaw(id: "logic", name: "Logic Pro", steps: "Select a Software Instrument track.\nInput is automatic. If set per track: Track inspector → MIDI In Port → iPhone."),
  CtlDaw(id: "garageband", name: "GarageBand", steps: "Select a Software Instrument track.\nInput is automatic."),
  CtlDaw(id: "fl", name: "FL Studio", steps: "Connect the iPhone before opening FL Studio.\nOptions → MIDI Settings → Input → iPhone → Enable.\nMissing: Rescan MIDI devices."),
  CtlDaw(id: "bitwig", name: "Bitwig Studio", steps: "Settings → Controllers → Add Controller → Generic → MIDI Keyboard.\nInput: iPhone."),
  CtlDaw(id: "studioone", name: "Studio One", steps: "Settings → External Devices → Add → New Keyboard.\nReceive From: iPhone.\nTurn on Monitor on the track."),
  CtlDaw(id: "reaper", name: "Reaper", steps: "Settings → MIDI Devices → iPhone → Enable input.\nTrack input: MIDI → All. Arm the track."),
  CtlDaw(id: "cubase", name: "Cubase", steps: "Studio → Studio Setup → MIDI Port Setup → iPhone → In 'All MIDI Inputs'.\nArm an instrument track."),
  CtlDaw(id: "protools", name: "Pro Tools", steps: "Setup → MIDI → MIDI Input Devices → iPhone.\nArm an instrument track."),
]
enum CtlKind: String, CaseIterable, Identifiable {
  case xy, notes, chords, drums, keys, faders, beatbox, hum
  var id: String { rawValue }
  var title: String {
    switch self {
    case .xy: return "Play pad"
    case .notes: return "Note pads"
    case .chords: return "Chord pads"
    case .drums: return "Drum pads"
    case .keys: return "Keyboard"
    case .faders: return "Faders"
    case .beatbox: return "Beatbox"
    case .hum: return "Hum / sing"
    }
  }
  var sub: String {
    switch self {
    case .xy: return "Slide for notes. Up for CC."
    case .notes: return "16 notes in key."
    case .chords: return "8 chords in key."
    case .drums: return "16 drums. Channel 10."
    case .keys: return "2 octaves."
    case .faders: return "8 CCs. For MIDI mapping."
    case .beatbox, .hum: return "Soon."
    }
  }
  var icon: String {
    switch self {
    case .xy: return "scribble"
    case .notes: return "square.grid.4x3.fill"
    case .chords: return "square.grid.2x2.fill"
    case .drums: return "circle.grid.3x3.fill"
    case .keys: return "pianokeys"
    case .faders: return "slider.vertical.3"
    case .beatbox: return "waveform"
    case .hum: return "music.mic"
    }
  }
  var ready: Bool { self != .beatbox && self != .hum }
  var octaves: Bool { self == .xy || self == .notes || self == .chords || self == .keys }
}

// MARK: state

@MainActor
final class Ctl: ObservableObject {
  static let shared = Ctl()
  @Published var shown = false
  @Published var navH: CGFloat = 0
  @Published var dests: [String] = []   // MIDI destinations other than the phone's own network session
  @Published var open: CtlKind?
  @Published var key: Int { didSet { put("key", key) } }
  @Published var scale: String { didSet { put("scale", scale) } }
  @Published var octave: Int { didSet { put("octave", octave) } }
  @Published var channel: Int { didSet { put("channel", channel) } }   // 1...16
  @Published var velocity: Int { didSet { put("velocity", velocity) } }
  @Published var yCC: Int { didSet { put("ycc", yCC) } }   // the Play pad's up: 74 brightness or 1 mod wheel
  @Published var daw: String { didSet { put("daw", daw); if daw != oldValue { track("setup " + daw) } } }
  private let ud = UserDefaults.standard
  private var linked = false
  var sent = 0   // notes sent since the controller opened
  private init() {
    let u = UserDefaults.standard
    key = u.object(forKey: "ctl.key") as? Int ?? 0
    scale = u.string(forKey: "ctl.scale") ?? "major"
    octave = u.object(forKey: "ctl.octave") as? Int ?? 0
    channel = u.object(forKey: "ctl.channel") as? Int ?? 1
    velocity = u.object(forKey: "ctl.velocity") as? Int ?? 100
    yCC = u.object(forKey: "ctl.ycc") as? Int ?? 74
    daw = u.string(forKey: "ctl.daw") ?? "ableton"
  }
  private func put(_ k: String, _ v: Any) { ud.set(v, forKey: "ctl." + k) }
  var steps: [Int] { (ctlScales.first { $0.id == scale } ?? ctlScales[0]).steps }
  var base: Int { 48 + key + 12 * octave }   // C3 + key, moved by octave
  var ch: UInt8 { UInt8(clamping: max(1, min(16, channel)) - 1) }
  var vel: UInt8 { UInt8(clamping: max(1, min(127, velocity))) }

  /* the page's Controller tab came or went */
  func show(_ on: Bool, navH h: CGFloat) {
    if on { MidiOut.shared.setUp(); refresh(); track("open") }
    if !on { close() }
    navH = h
    shown = on
  }
  func refresh() {
    dests = MidiOut.shared.names().filter { !$0.hasPrefix("Network Session") }
    if !linked && !dests.isEmpty {
      linked = true
      track(dests.contains { $0.contains("IDAM") } ? "connected cable" : "connected other", dests.count)
    }
  }
  func start(_ k: CtlKind) {
    guard k.ready else { return }
    MidiOut.shared.setUp()
    sent = 0
    open = k
    UIApplication.shared.isIdleTimerDisabled = true   // no screen lock mid-take
    track("open " + k.rawValue)
  }
  func close() {
    Notes.shared.allOff()
    if let k = open, sent > 0 { track("notes " + k.rawValue, sent) }
    sent = 0
    open = nil
    UIApplication.shared.isIdleTimerDisabled = false
  }
  /* usage, through the page (its usage-stats switch and daily cap apply): fixed labels only */
  func track(_ label: String, _ v: Int = 0) {
    let l = label.filter { $0.isLetter || $0.isNumber || $0 == " " }
    NativeBridge.shared.web?.evaluateJavaScript("window.noodleDaw && window.noodleDaw('\(l)', \(v))")
  }
}

/* held notes, counted, so two pads sharing a note don't cut each other off; everything off when a controller closes */
@MainActor
final class Notes {
  static let shared = Notes()
  private var held: [Int: Int] = [:]   // channel << 8 | note → fingers holding it
  func on(_ ch: UInt8, _ n: Int, _ vel: UInt8) {
    guard (0...127).contains(n) else { return }
    let k = Int(ch) << 8 | n
    held[k, default: 0] += 1
    MidiOut.shared.send([0x90 | ch, UInt8(n), vel])
    Ctl.shared.sent += 1
  }
  func off(_ ch: UInt8, _ n: Int) {
    let k = Int(ch) << 8 | n
    guard let c = held[k] else { return }
    if c > 1 { held[k] = c - 1; return }
    held[k] = nil
    MidiOut.shared.send([0x80 | ch, UInt8(n), 0])
  }
  func allOff() {
    for k in held.keys { MidiOut.shared.send([0x80 | UInt8(k >> 8), UInt8(k & 0x7f), 0]) }
    held = [:]
  }
}

// MARK: pads (UIKit: every finger is its own touch, sent at once)

struct Pad { var label: String; var notes: [Int]; var ch: UInt8; var tint = false }

final class PadsView: UIView {
  var pads: [Pad] = [] { didSet { setNeedsDisplay() } }
  var cols = 4
  var vel: UInt8 = 100
  private var touchPad: [ObjectIdentifier: Int] = [:]
  private var lit: [Int: Int] = [:]
  override init(frame: CGRect) { super.init(frame: frame); isMultipleTouchEnabled = true; backgroundColor = .clear; contentMode = .redraw }
  required init?(coder: NSCoder) { fatalError() }
  private var rows: Int { max(1, (pads.count + cols - 1) / cols) }
  /* pad 0 at the bottom left, rising left to right then up, like a hardware pad grid */
  private func rect(_ i: Int) -> CGRect {
    let gap: CGFloat = 8, w = (bounds.width - gap * CGFloat(cols + 1)) / CGFloat(cols), h = (bounds.height - gap * CGFloat(rows + 1)) / CGFloat(rows)
    let c = i % cols, r = rows - 1 - i / cols
    return CGRect(x: gap + CGFloat(c) * (w + gap), y: gap + CGFloat(r) * (h + gap), width: w, height: h)
  }
  private func pad(at p: CGPoint) -> Int? { pads.indices.first { rect($0).insetBy(dx: -4, dy: -4).contains(p) } }
  override func draw(_ r: CGRect) {
    for (i, p) in pads.enumerated() {
      let on = (lit[i] ?? 0) > 0
      (on ? UIColor.ctlAcc : (p.tint ? UIColor.ctlPad.withAlphaComponent(0.6) : UIColor.ctlPad)).setFill()
      UIBezierPath(roundedRect: rect(i), cornerRadius: 10).fill()
      let a: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 15, weight: .semibold), .foregroundColor: on ? UIColor.black : UIColor.ctlInk]
      let s = p.label as NSString, sz = s.size(withAttributes: a), b = rect(i)
      s.draw(at: CGPoint(x: b.minX + 10, y: b.maxY - sz.height - 8), withAttributes: a)
    }
  }
  private func press(_ i: Int) { pads[i].notes.forEach { Notes.shared.on(pads[i].ch, $0, vel) }; lit[i, default: 0] += 1; setNeedsDisplay() }
  private func release(_ i: Int) {
    guard i < pads.count else { return }
    pads[i].notes.forEach { Notes.shared.off(pads[i].ch, $0) }
    lit[i] = max(0, (lit[i] ?? 0) - 1); setNeedsDisplay()
  }
  override func touchesBegan(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts { if let i = pad(at: t.location(in: self)) { touchPad[ObjectIdentifier(t)] = i; press(i) } }
  }
  /* sliding onto another pad plays it (a glissando); the old one stops */
  override func touchesMoved(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts {
      let id = ObjectIdentifier(t), now = pad(at: t.location(in: self)), was = touchPad[id]
      guard let n = now, n != was else { continue }
      if let w = was { release(w) }
      touchPad[id] = n; press(n)
    }
  }
  override func touchesEnded(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts { if let i = touchPad.removeValue(forKey: ObjectIdentifier(t)) { release(i) } }
  }
  override func touchesCancelled(_ ts: Set<UITouch>, with e: UIEvent?) { touchesEnded(ts, with: e) }
  func releaseAll() { touchPad.values.forEach { release($0) }; touchPad = [:]; lit = [:]; setNeedsDisplay() }
}

/* Play pad: across = the key's notes over 2 octaves (newest finger plays), up = one CC (74 brightness or 1 mod wheel) */
final class XYView: UIView {
  var notes: [Int] = [] { didSet { setNeedsDisplay() } }
  var ch: UInt8 = 0, vel: UInt8 = 100, cc: UInt8 = 74
  private var finger: UITouch?, cur: Int?, lastCC = -1, dot: CGPoint?
  override init(frame: CGRect) { super.init(frame: frame); isMultipleTouchEnabled = true; backgroundColor = .clear; contentMode = .redraw }
  required init?(coder: NSCoder) { fatalError() }
  private func lane(_ x: CGFloat) -> Int { max(0, min(notes.count - 1, Int(x / max(1, bounds.width) * CGFloat(notes.count)))) }
  override func draw(_ r: CGRect) {
    UIColor.ctlPad.setFill()
    UIBezierPath(roundedRect: bounds.insetBy(dx: 8, dy: 8), cornerRadius: 12).fill()
    let w = bounds.width / CGFloat(max(1, notes.count))
    let a: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 11, weight: .semibold), .foregroundColor: UIColor.ctlMuted]
    for (i, n) in notes.enumerated() {
      if i > 0 { UIColor.ctlBg.setFill(); UIRectFill(CGRect(x: CGFloat(i) * w, y: 8, width: 1, height: bounds.height - 16)) }
      if cur == n { UIColor.ctlAcc.withAlphaComponent(0.35).setFill(); UIRectFill(CGRect(x: CGFloat(i) * w + 1, y: 8, width: w - 1, height: bounds.height - 16)) }
      let s = noteNames[((n % 12) + 12) % 12] as NSString, sz = s.size(withAttributes: a)
      s.draw(at: CGPoint(x: CGFloat(i) * w + (w - sz.width) / 2, y: bounds.height - sz.height - 14), withAttributes: a)
    }
    if let d = dot { UIColor.ctlAcc.setFill(); UIBezierPath(ovalIn: CGRect(x: d.x - 22, y: d.y - 22, width: 44, height: 44)).fill() }
  }
  private func play(_ p: CGPoint) {
    guard !notes.isEmpty else { return }
    let v = Int((1 - max(0, min(1, p.y / max(1, bounds.height)))) * 127)
    if v != lastCC { lastCC = v; MidiOut.shared.send([0xB0 | ch, cc, UInt8(v)]) }   // the CC first, so a new note starts with it
    let n = notes[lane(p.x)]
    if n != cur { if let c = cur { Notes.shared.off(ch, c) }; Notes.shared.on(ch, n, vel); cur = n }
    dot = p; setNeedsDisplay()
  }
  override func touchesBegan(_ ts: Set<UITouch>, with e: UIEvent?) { if let t = ts.first { finger = t; play(t.location(in: self)) } }
  override func touchesMoved(_ ts: Set<UITouch>, with e: UIEvent?) { if let f = finger, ts.contains(f) { play(f.location(in: self)) } }
  override func touchesEnded(_ ts: Set<UITouch>, with e: UIEvent?) {
    guard let f = finger, ts.contains(f) else { return }
    finger = nil; stop()
  }
  override func touchesCancelled(_ ts: Set<UITouch>, with e: UIEvent?) { touchesEnded(ts, with: e) }
  func stop() { if let c = cur { Notes.shared.off(ch, c) }; cur = nil; dot = nil; setNeedsDisplay() }
}

/* Keyboard: 2 octaves of piano keys, the lower octave at the bottom; slide between keys */
final class KeysView: UIView {
  var base = 48 { didSet { setNeedsDisplay() } }
  var ch: UInt8 = 0, vel: UInt8 = 100
  private var touchKey: [ObjectIdentifier: Int] = [:]
  private var lit: [Int: Int] = [:]
  private static let white = [0, 2, 4, 5, 7, 9, 11], black: [(Int, CGFloat)] = [(1, 1), (3, 2), (6, 4), (8, 5), (10, 6)]
  override init(frame: CGRect) { super.init(frame: frame); isMultipleTouchEnabled = true; backgroundColor = .clear; contentMode = .redraw }
  required init?(coder: NSCoder) { fatalError() }
  private func row(_ o: Int) -> CGRect { let h = (bounds.height - 24) / 2; return CGRect(x: 8, y: 8 + CGFloat(1 - o) * (h + 8), width: bounds.width - 16, height: h) }
  private func whiteRect(_ o: Int, _ i: Int) -> CGRect { let r = row(o), w = r.width / 7; return CGRect(x: r.minX + CGFloat(i) * w, y: r.minY, width: w - 2, height: r.height) }
  private func blackRect(_ o: Int, _ at: CGFloat) -> CGRect { let r = row(o), w = r.width / 7; return CGRect(x: r.minX + at * w - w * 0.3, y: r.minY, width: w * 0.6, height: r.height * 0.58) }
  private func note(at p: CGPoint) -> Int? {
    for o in 0..<2 {
      for (s, at) in Self.black where blackRect(o, at).contains(p) { return base + 12 * o + s }
      for (i, s) in Self.white.enumerated() where whiteRect(o, i).contains(p) { return base + 12 * o + s }
    }
    return nil
  }
  override func draw(_ r: CGRect) {
    let a: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 11, weight: .semibold), .foregroundColor: UIColor.darkGray]
    for o in 0..<2 {
      for (i, s) in Self.white.enumerated() {
        let n = base + 12 * o + s
        ((lit[n] ?? 0) > 0 ? UIColor.ctlAcc : UIColor.white).setFill()
        UIBezierPath(roundedRect: whiteRect(o, i), cornerRadius: 5).fill()
        if s == 0 { ("C\(n / 12 - 1)" as NSString).draw(at: CGPoint(x: whiteRect(o, i).minX + 6, y: whiteRect(o, i).maxY - 20), withAttributes: a) }
      }
      for (s, at) in Self.black {
        ((lit[base + 12 * o + s] ?? 0) > 0 ? UIColor.ctlAcc : UIColor(white: 0.12, alpha: 1)).setFill()
        UIBezierPath(roundedRect: blackRect(o, at), cornerRadius: 4).fill()
      }
    }
  }
  private func press(_ n: Int) { Notes.shared.on(ch, n, vel); lit[n, default: 0] += 1; setNeedsDisplay() }
  private func release(_ n: Int) { Notes.shared.off(ch, n); lit[n] = max(0, (lit[n] ?? 0) - 1); setNeedsDisplay() }
  override func touchesBegan(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts { if let n = note(at: t.location(in: self)) { touchKey[ObjectIdentifier(t)] = n; press(n) } }
  }
  override func touchesMoved(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts {
      let id = ObjectIdentifier(t)
      guard let n = note(at: t.location(in: self)), n != touchKey[id] else { continue }
      if let w = touchKey[id] { release(w) }
      touchKey[id] = n; press(n)
    }
  }
  override func touchesEnded(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts { if let n = touchKey.removeValue(forKey: ObjectIdentifier(t)) { release(n) } }
  }
  override func touchesCancelled(_ ts: Set<UITouch>, with e: UIEvent?) { touchesEnded(ts, with: e) }
}

/* Faders: 8 vertical faders on CC 20–27 (unassigned in General MIDI, so free for a DAW's MIDI mapping); a touch jumps to its height */
final class FadersView: UIView {
  var ch: UInt8 = 0
  static let ccs: [UInt8] = Array(20...27)
  private var vals = [Int](repeating: 0, count: 8)
  private var touchF: [ObjectIdentifier: Int] = [:]
  override init(frame: CGRect) { super.init(frame: frame); isMultipleTouchEnabled = true; backgroundColor = .clear; contentMode = .redraw }
  required init?(coder: NSCoder) { fatalError() }
  private func lane(_ i: Int) -> CGRect { let w = (bounds.width - 8) / 8; return CGRect(x: 8 + CGFloat(i) * w, y: 8, width: w - 8, height: bounds.height - 40) }
  override func draw(_ r: CGRect) {
    let a: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 11, weight: .semibold), .foregroundColor: UIColor.ctlMuted]
    for i in 0..<8 {
      let l = lane(i)
      UIColor.ctlPad.setFill(); UIBezierPath(roundedRect: l, cornerRadius: 8).fill()
      let h = l.height * CGFloat(vals[i]) / 127
      UIColor.ctlAcc.setFill(); UIBezierPath(roundedRect: CGRect(x: l.minX, y: l.maxY - h, width: l.width, height: h), cornerRadius: 8).fill()
      let s = "\(Self.ccs[i])" as NSString, sz = s.size(withAttributes: a)
      s.draw(at: CGPoint(x: l.midX - sz.width / 2, y: l.maxY + 8), withAttributes: a)
    }
  }
  private func set(_ i: Int, _ p: CGPoint) {
    let l = lane(i), v = Int((1 - max(0, min(1, (p.y - l.minY) / max(1, l.height)))) * 127)
    guard v != vals[i] else { return }
    vals[i] = v; MidiOut.shared.send([0xB0 | ch, Self.ccs[i], UInt8(v)]); setNeedsDisplay()
  }
  override func touchesBegan(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts {
      let p = t.location(in: self)
      if let i = (0..<8).first(where: { lane($0).insetBy(dx: -4, dy: -20).contains(p) }) { touchF[ObjectIdentifier(t)] = i; set(i, p) }
    }
  }
  override func touchesMoved(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts { if let i = touchF[ObjectIdentifier(t)] { set(i, t.location(in: self)) } }
  }
  override func touchesEnded(_ ts: Set<UITouch>, with e: UIEvent?) { for t in ts { touchF[ObjectIdentifier(t)] = nil } }
  override func touchesCancelled(_ ts: Set<UITouch>, with e: UIEvent?) { touchesEnded(ts, with: e) }
}

// MARK: what each controller plays

@MainActor   // reads Ctl's settings, which live on the main thread
enum CtlLayout {
  static let drums: [(String, Int)] = [   // General MIDI, channel 10; bottom row first
    ("Kick", 36), ("Snare", 38), ("Clap", 39), ("Rim", 37),
    ("Closed hat", 42), ("Pedal hat", 44), ("Open hat", 46), ("Crash", 49),
    ("Low tom", 45), ("Mid tom", 47), ("High tom", 50), ("Ride", 51),
    ("Tambourine", 54), ("Cowbell", 56), ("Shaker", 70), ("Ride bell", 53),
  ]
  /* the key's notes upward from the base, n of them */
  static func scaleNotes(_ c: Ctl, _ n: Int) -> [Int] {
    let st = c.steps
    return (0..<n).map { c.base + 12 * ($0 / st.count) + st[$0 % st.count] }
  }
  static func name(_ n: Int) -> String { noteNames[((n % 12) + 12) % 12] }
  /* 8 chord pads: the key's 7 triads (from major or minor, whichever the scale is closer to) and one from outside the key
     (♭VII in major, V in minor), as on the Studio's chord pads */
  static func chords(_ c: Ctl) -> [Pad] {
    let minor = c.steps.contains(3) && !c.steps.contains(4)
    let st = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]
    var out: [Pad] = (0..<7).map { d in
      let r = st[d], t = st[(d + 2) % 7] + ((d + 2) >= 7 ? 12 : 0), f = st[(d + 4) % 7] + ((d + 4) >= 7 ? 12 : 0)
      let q = (t - r == 3 ? "m" : "") + (f - r == 6 ? "°" : "")
      return Pad(label: name(c.base + r) + q.replacingOccurrences(of: "m°", with: "°"), notes: [c.base + r, c.base + t, c.base + f], ch: c.ch)
    }
    let x = minor ? [7, 11, 14] : [10, 14, 17]
    out.append(Pad(label: name(c.base + x[0]), notes: x.map { c.base + $0 }, ch: c.ch, tint: true))
    return out
  }
}

struct PadsRep: UIViewRepresentable {
  let pads: [Pad], cols: Int, vel: UInt8
  func makeUIView(context: Context) -> PadsView { PadsView() }
  func updateUIView(_ v: PadsView, context: Context) {
    if v.pads.map(\.notes) != pads.map(\.notes) || v.pads.map(\.label) != pads.map(\.label) { v.releaseAll(); v.pads = pads }
    v.cols = cols; v.vel = vel
  }
  static func dismantleUIView(_ v: PadsView, coordinator: ()) { v.releaseAll() }
}
struct XYRep: UIViewRepresentable {
  let notes: [Int], ch: UInt8, vel: UInt8, cc: UInt8
  func makeUIView(context: Context) -> XYView { XYView() }
  func updateUIView(_ v: XYView, context: Context) {
    if v.notes != notes || v.ch != ch || v.cc != cc { v.stop(); v.notes = notes }
    v.ch = ch; v.vel = vel; v.cc = cc
  }
  static func dismantleUIView(_ v: XYView, coordinator: ()) { v.stop() }
}
struct KeysRep: UIViewRepresentable {
  let base: Int, ch: UInt8, vel: UInt8
  func makeUIView(context: Context) -> KeysView { KeysView() }
  func updateUIView(_ v: KeysView, context: Context) {
    if v.base != base || v.ch != ch { Notes.shared.allOff(); v.base = base }
    v.ch = ch; v.vel = vel
  }
}
struct FadersRep: UIViewRepresentable {
  let ch: UInt8
  func makeUIView(context: Context) -> FadersView { FadersView() }
  func updateUIView(_ v: FadersView, context: Context) { v.ch = ch }
}
/* Apple's screen that lets a Mac find the phone over Bluetooth */
struct BluetoothRep: UIViewControllerRepresentable {
  func makeUIViewController(context: Context) -> CABTMIDILocalPeripheralViewController { CABTMIDILocalPeripheralViewController() }
  func updateUIViewController(_ vc: CABTMIDILocalPeripheralViewController, context: Context) {}
}

// MARK: screens

/* over the page, above its bottom bar, while the Controller tab is picked */
struct ControllerLayer: View {
  @ObservedObject var c = Ctl.shared
  var body: some View {
    if c.shown {
      ControllerHome()
        .padding(.bottom, c.navH)
        .ignoresSafeArea(edges: .bottom)
    }
  }
}

struct ControllerHome: View {
  @ObservedObject var c = Ctl.shared
  @State private var settings = false
  private let cols = [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)]
  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 14) {
        HStack {
          Text("Controller").font(.system(size: 30, weight: .bold)).foregroundColor(.ctlInk)
          Spacer()
          Button { settings = true } label: { Image(systemName: "gearshape").font(.system(size: 20, weight: .semibold)).frame(width: 44, height: 44) }
            .foregroundColor(.ctlInk).accessibilityLabel("Settings")
        }
        Button { settings = true } label: { CtlStatus() }.buttonStyle(.plain)
        LazyVGrid(columns: cols, spacing: 12) {
          ForEach(CtlKind.allCases) { k in
            Button { c.start(k) } label: {
              VStack(alignment: .leading, spacing: 6) {
                Image(systemName: k.icon).font(.system(size: 24, weight: .semibold)).foregroundColor(k.ready ? .ctlAcc : .ctlMuted)
                  .frame(height: 30)
                Text(k.title).font(.system(size: 16, weight: .semibold)).foregroundColor(.ctlInk)
                Text(k.sub).font(.system(size: 13)).foregroundColor(.ctlMuted).fixedSize(horizontal: false, vertical: true)
              }
              .frame(maxWidth: .infinity, minHeight: 118, alignment: .topLeading)
              .padding(14)
              .background(RoundedRectangle(cornerRadius: 14).fill(Color.ctlCard))
              .opacity(k.ready ? 1 : 0.5)
            }
            .buttonStyle(.plain)
            .disabled(!k.ready)
          }
        }
      }
      .padding(.horizontal, 16).padding(.top, 8).padding(.bottom, 16)
    }
    .background(Color.ctlBg.ignoresSafeArea(edges: .top))
    .sheet(isPresented: $settings) { CtlSettings() }
    .fullScreenCover(item: Binding(get: { c.open }, set: { if $0 == nil { c.close() } })) { k in ControllerScreen(kind: k) }
  }
}

/* connected or not, by name (cable: "IDAM MIDI Host"; Bluetooth: the Mac's name) */
struct CtlStatus: View {
  @ObservedObject var c = Ctl.shared
  var body: some View {
    HStack(spacing: 8) {
      Circle().fill(c.dests.isEmpty ? Color.ctlMuted : Color.green).frame(width: 9, height: 9)
      Text(c.dests.isEmpty ? "Not connected" : c.dests.joined(separator: ", ")).font(.system(size: 14)).foregroundColor(.ctlMuted).lineLimit(1)
      if c.dests.isEmpty { Text("Set up").font(.system(size: 14, weight: .semibold)).foregroundColor(.ctlAcc) }
    }
  }
}

struct ControllerScreen: View {
  let kind: CtlKind
  @ObservedObject var c = Ctl.shared
  @State private var settings = false
  var body: some View {
    VStack(spacing: 0) {
      HStack(spacing: 4) {
        Button { c.close() } label: { Image(systemName: "xmark").font(.system(size: 18, weight: .semibold)).frame(width: 44, height: 44) }
          .accessibilityLabel("Close")
        Text(kind.title).font(.system(size: 17, weight: .semibold))
        Spacer()
        if kind.octaves {
          Button { c.octave = max(-3, c.octave - 1) } label: { Image(systemName: "minus").frame(width: 40, height: 40) }
            .accessibilityLabel("Octave down")
          Text("Oct \(c.octave >= 0 ? "+" : "")\(c.octave)").font(.system(size: 14, weight: .semibold).monospacedDigit()).frame(minWidth: 52)
          Button { c.octave = min(3, c.octave + 1) } label: { Image(systemName: "plus").frame(width: 40, height: 40) }
            .accessibilityLabel("Octave up")
        }
        Button { settings = true } label: { Image(systemName: "gearshape").font(.system(size: 18, weight: .semibold)).frame(width: 44, height: 44) }
          .accessibilityLabel("Settings")
      }
      .foregroundColor(.ctlInk).padding(.horizontal, 6)
      HStack { CtlStatus(); Spacer(); if kind != .drums && kind != .faders { Text("\(noteNames[c.key]) \(ctlScales.first { $0.id == c.scale }?.name ?? "") · Ch \(c.channel)").font(.system(size: 13)).foregroundColor(.ctlMuted) } }
        .padding(.horizontal, 16).padding(.bottom, 4)
      surface.frame(maxWidth: .infinity, maxHeight: .infinity)
    }
    .background(Color.ctlBg.ignoresSafeArea())
    .sheet(isPresented: $settings) { CtlSettings() }
  }
  @ViewBuilder private var surface: some View {
    switch kind {
    case .xy: XYRep(notes: CtlLayout.scaleNotes(c, c.steps.count * 2 + 1), ch: c.ch, vel: c.vel, cc: UInt8(clamping: c.yCC))
    case .notes:
      PadsRep(pads: CtlLayout.scaleNotes(c, 16).map { Pad(label: CtlLayout.name($0) + "\($0 / 12 - 1)", notes: [$0], ch: c.ch, tint: ($0 - c.key) % 12 != 0) }, cols: 4, vel: c.vel)
    case .chords: PadsRep(pads: CtlLayout.chords(c), cols: 2, vel: c.vel)
    case .drums: PadsRep(pads: CtlLayout.drums.map { Pad(label: $0.0, notes: [$0.1], ch: 9) }, cols: 4, vel: c.vel)
    case .keys: KeysRep(base: 48 + 12 * c.octave, ch: c.ch, vel: c.vel)
    case .faders: FadersRep(ch: c.ch)
    case .beatbox, .hum: EmptyView()
    }
  }
}

struct CtlSettings: View {
  @ObservedObject var c = Ctl.shared
  @Environment(\.dismiss) private var dismiss
  @State private var bluetooth = false
  var body: some View {
    NavigationStack {
      Form {
        Section {
          if c.dests.isEmpty { Text("Not connected").foregroundColor(.secondary) }
          ForEach(c.dests, id: \.self) { Label($0, systemImage: "checkmark.circle.fill") }
          Text("Cable (Mac): Audio MIDI Setup → Window → Show MIDI Studio → iPhone → Enable.").font(.footnote)
          Button("Bluetooth") { bluetooth = true; c.track("bluetooth") }
          Text("Then on the Mac: Audio MIDI Setup → MIDI Studio → Bluetooth → Connect.").font(.footnote)
        } header: { Text("Connection") } footer: { Text("Use wired or built-in speakers for lowest latency.") }
        Section {
          Picker("DAW", selection: $c.daw) { ForEach(ctlDaws) { Text($0.name).tag($0.id) } }
          Text(ctlDaws.first { $0.id == c.daw }?.steps ?? "").font(.footnote)
        } header: { Text("DAW") }
        Section {
          Picker("Key", selection: $c.key) { ForEach(0..<12, id: \.self) { Text(noteNames[$0]).tag($0) } }
          Picker("Scale", selection: $c.scale) { ForEach(ctlScales) { Text($0.name).tag($0.id) } }
          Stepper("Octave \(c.octave >= 0 ? "+" : "")\(c.octave)", value: $c.octave, in: -3...3)
          Stepper("Channel \(c.channel)", value: $c.channel, in: 1...16)
          Stepper("Velocity \(c.velocity)", value: $c.velocity, in: 1...127, step: 5)
        } header: { Text("Notes") } footer: { Text("Drum pads: channel 10.") }
        Section {
          Picker("Up", selection: $c.yCC) { Text("Brightness (CC 74)").tag(74); Text("Mod wheel (CC 1)").tag(1) }
        } header: { Text("Play pad") }
      }
      .navigationTitle("Settings").navigationBarTitleDisplayMode(.inline)
      .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } } }
      .navigationDestination(isPresented: $bluetooth) { BluetoothRep().navigationTitle("Bluetooth").onDisappear { c.refresh() } }
    }
    .onAppear { c.refresh() }
  }
}
