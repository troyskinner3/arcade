/* Controller tab (noodle/DAW.md, owner 6 Dec): the phone as a MIDI controller for a DAW on a computer. Built natively (owner: lowest
   delay; touches go straight to MidiOut, no web page in between), shown above the page's bottom bar when the page's Controller tab is
   picked ({type: 'controller', show, navH} on the noodleNative bridge). Home: a 2-column grid of controllers, settings in the gear menu.
   Each controller opens full screen and looks and works like the Studio's pad screens (owner, 6 Dec: "these options should match what a
   user sees when recording"): the same pads, colours, font, octave swipe and pad sets (noodle/PADS.md, beats.js tapPadsHTML / xyMount).
   Key, scale and channel sit on every screen (owner, 6 Dec: not hidden in settings; the users are producers). Notes on the MIDI channel
   picked; drums on channel 10 (General MIDI). Copy is terse and mechanical (noodle/STYLE.md). Usage goes to the page's window.noodleDaw
   (labels and counts, never device names). */
import SwiftUI
import UIKit
import CoreText
import CoreAudioKit

// MARK: colours and font (the Studio's: noodle/app.css .s2, --f-display)

extension UIColor {
  convenience init(hex: UInt32) {
    self.init(red: CGFloat(hex >> 16 & 0xff) / 255, green: CGFloat(hex >> 8 & 0xff) / 255, blue: CGFloat(hex & 0xff) / 255, alpha: 1)
  }
  static func dyn(_ dark: UInt32, _ light: UInt32) -> UIColor { UIColor { $0.userInterfaceStyle == .dark ? UIColor(hex: dark) : UIColor(hex: light) } }
  static let ctlBg = dyn(0x14161b, 0xe7e9ec)
  static let ctlRaise = dyn(0x262a33, 0xffffff)
  static let ctlLine = dyn(0x333845, 0xcfd3da)
  static let ctlInk = dyn(0xeef0f4, 0x15171c)
  static let ctlMuted = dyn(0x9299a8, 0x5b616c)
  static let ctlAcc = dyn(0xf1c75b, 0xb7791f)
  static let ctlAccInk = dyn(0x1b1608, 0xffffff)
  /* CSS color-mix(in srgb, a t, b) */
  static func mix(_ a: UIColor, _ t: CGFloat, _ b: UIColor, _ tc: UITraitCollection) -> UIColor {
    var r1: CGFloat = 0, g1: CGFloat = 0, b1: CGFloat = 0, a1: CGFloat = 0, r2: CGFloat = 0, g2: CGFloat = 0, b2: CGFloat = 0, a2: CGFloat = 0
    a.resolvedColor(with: tc).getRed(&r1, green: &g1, blue: &b1, alpha: &a1)
    b.resolvedColor(with: tc).getRed(&r2, green: &g2, blue: &b2, alpha: &a2)
    return UIColor(red: r1 * t + r2 * (1 - t), green: g1 * t + g2 * (1 - t), blue: b1 * t + b2 * (1 - t), alpha: 1)
  }
}
extension Color {
  static let ctlBg = Color(UIColor.ctlBg), ctlRaise = Color(UIColor.ctlRaise), ctlLine = Color(UIColor.ctlLine), ctlInk = Color(UIColor.ctlInk)
  static let ctlMuted = Color(UIColor.ctlMuted), ctlAcc = Color(UIColor.ctlAcc), ctlAccInk = Color(UIColor.ctlAccInk)
}
/* Barlow Semi Condensed, the Studio's display font (SIL OFL, Fonts/OFL-Barlow.txt), registered once from the app bundle */
enum CtlFont {
  static let registered: Bool = {
    for w in ["500", "600", "700"] {
      if let u = Bundle.main.url(forResource: "BarlowSemiCondensed-\(w)", withExtension: "ttf", subdirectory: "Fonts") {
        CTFontManagerRegisterFontsForURL(u as CFURL, .process, nil)
      }
    }
    return true
  }()
  static func ui(_ size: CGFloat, _ w: UIFont.Weight) -> UIFont {
    _ = registered
    let n = w == .bold ? "BarlowSemiCondensed-Bold" : w == .semibold ? "BarlowSemiCondensed-SemiBold" : "BarlowSemiCondensed-Medium"
    return UIFont(name: n, size: size) ?? UIFont.systemFont(ofSize: size, weight: w, width: .condensed)
  }
  static func font(_ size: CGFloat, _ w: UIFont.Weight) -> Font { Font(ui(size, w) as CTFont) }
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
    case .hum: return "Hum / sing / whistle"
    }
  }
  var sub: String {
    switch self {
    case .xy: return "Slide for notes. Up for CC."
    case .notes: return "Notes in key. Swipe for octaves."
    case .chords: return "Chords in key. Swipe for octaves."
    case .drums: return "16 drums. Channel 10."
    case .keys: return "2 octaves. One row sideways."
    case .faders: return "8 sliders. Map to any knob."
    case .beatbox: return "Mouth drums to kick, snare, hat."
    case .hum: return "Voice or whistle to notes."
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
  var ready: Bool { true }
  var keyed: Bool { self == .xy || self == .notes || self == .chords || self == .hum }   // uses the key and scale
  var mic: Bool { self == .beatbox || self == .hum }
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
  @Published var octave: Int { didSet { put("octave", octave) } }   // -2...2: the page the pads are on, the Play pad's and Keyboard's range
  @Published var channel: Int { didSet { put("channel", channel) } }   // 1...16
  @Published var velocity: Int { didSet { put("velocity", velocity) } }
  @Published var yCC: Int { didSet { put("ycc", yCC) } }   // the Play pad's up: 74 brightness or 1 mod wheel
  @Published var daw: String { didSet { put("daw", daw); if daw != oldValue { track("setup " + daw) } } }
  @Published var drumSet = 0   // Drums or Percussion
  @Published var snap: Bool { didSet { put("snap", snap) } }   // Hum / sing: notes snap to the key
  @Published var whistle: Bool { didSet { put("whistle", whistle) } }   // Hum / sing: Voice or Whistle
  @Published var sens: Int { didSet { put("sens", sens) } }   // Beatbox and Hum: 0 low, 1 medium, 2 high
  private let ud = UserDefaults.standard
  private var linked = false
  var sent = 0   // notes sent since the controller opened
  private init() {
    let u = UserDefaults.standard
    key = u.object(forKey: "ctl.key") as? Int ?? 0
    scale = u.string(forKey: "ctl.scale") ?? "major"
    octave = max(-2, min(2, u.object(forKey: "ctl.octave") as? Int ?? 0))
    channel = u.object(forKey: "ctl.channel") as? Int ?? 1
    velocity = u.object(forKey: "ctl.velocity") as? Int ?? 100
    yCC = u.object(forKey: "ctl.ycc") as? Int ?? 74
    daw = u.string(forKey: "ctl.daw") ?? "ableton"
    snap = u.object(forKey: "ctl.snap") as? Bool ?? true
    whistle = u.object(forKey: "ctl.whistle") as? Bool ?? false
    sens = u.object(forKey: "ctl.sens") as? Int ?? 1
  }
  /* the live mic reader's settings for this controller */
  func voiceCfg(_ k: CtlKind) -> VoiceCfg {
    VoiceCfg(mode: k == .beatbox ? .beatbox : whistle ? .whistle : .voice, key: key, steps: steps, shift: 12 * octave, snap: snap, ch: ch,
                gate: [-32.0, -42.0, -52.0][max(0, min(2, sens))])
  }
  private func put(_ k: String, _ v: Any) { ud.set(v, forKey: "ctl." + k) }
  var scaleName: String { (ctlScales.first { $0.id == scale } ?? ctlScales[0]).name }
  var steps: [Int] { (ctlScales.first { $0.id == scale } ?? ctlScales[0]).steps }
  var ch: UInt8 { UInt8(clamping: max(1, min(16, channel)) - 1) }
  var vel: UInt8 { UInt8(clamping: max(1, min(127, velocity))) }
  func inKey(_ n: Int) -> Bool { steps.contains(((n - key) % 12 + 12) % 12) }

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
    drumSet = 0
    open = k
    UIApplication.shared.isIdleTimerDisabled = true   // no screen lock mid-take
    track("open " + k.rawValue)
  }
  func close() {
    VoiceIn.shared.stop()
    Notes.shared.allOff()
    if let k = open, sent > 0 { track("notes " + k.rawValue, sent) }
    sent = 0
    open = nil
    UIApplication.shared.isIdleTimerDisabled = false
  }
  /* usage, through the page (its usage-stats switch and daily cap apply): fixed labels only */
  func track(_ label: String, _ v: Int = 0) {
    let l = label.filter { $0.isLetter || $0.isNumber || $0 == " " || $0 == "+" || $0 == "-" }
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

// MARK: what each controller plays (the Studio's own rules, beats.js)

struct Pad: Equatable { var label: String; var notes: [Int]; var ch: UInt8; var out = false }

@MainActor   // reads Ctl's settings, which live on the main thread
enum CtlLayout {
  static func name(_ n: Int) -> String { noteNames[((n % 12) + 12) % 12] }
  /* Note pads (tapNotePads): the key's notes over one octave from the first tonic at or above center − 5, with octave numbers (C4) */
  static func notePads(_ c: Ctl, po: Int) -> [Pad] {
    let ctr = 60 + 12 * po, lo = ctr - 5, base = lo + ((c.key - lo) % 12 + 12) % 12
    return (base...(base + 12)).filter { c.inKey($0) }.prefix(9).map { Pad(label: name($0) + "\($0 / 12 - 1)", notes: [$0], ch: c.ch) }
  }
  /* Chord pads (padChords): the key's 7 triads, roots within 6 below to 5 above the zone, and one common chord from outside the key
     (major key: ♭VII, else iv minor, else ♭VI; minor key: V major, else IV, else ♭VII), subtly marked */
  static func chordPads(_ c: Ctl, po: Int) -> [Pad] {
    let minor = c.steps.contains(3) && !c.steps.contains(4)
    let sc = c.steps.count == 7 ? c.steps : (minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11])
    let zone = 60 + 12 * po
    func near(_ pc: Int) -> Int { zone - 6 + ((pc - (zone - 6)) % 12 + 12) % 12 }
    var out: [Pad] = []
    var have: [(Int, Bool)] = []
    for d in 0..<7 {
      let pc = (c.key + sc[d]) % 12, root = near(pc)
      let third = (sc[(d + 2) % 7] - sc[d] + 12) % 12, fifth = (sc[(d + 4) % 7] - sc[d] + 12) % 12
      have.append((pc, third == 3))
      out.append(Pad(label: name(pc) + (fifth == 6 ? "dim" : third == 3 ? "m" : ""), notes: [root, root + third, root + fifth], ch: c.ch))
    }
    let tonicMinor = have[0].1
    let cands: [(Int, Bool)] = tonicMinor ? [(7, false), (5, false), (10, false)] : [(10, false), (5, true), (8, false)]   // (interval, minor)
    for (iv, m) in cands {
      let pc = (c.key + iv) % 12
      if have.contains(where: { $0.0 == pc && $0.1 == m }) { continue }
      let r = near(pc)
      out.append(Pad(label: name(pc) + (m ? "m" : ""), notes: [r, r + (m ? 3 : 4), r + 7], ch: c.ch, out: true))
      break
    }
    return out
  }
  /* Drum pads: two sets of 8, Drums and Percussion (as in the Studio: the main drums always on the first); General MIDI, channel 10 */
  static let drumSets: [[(String, Int)]] = [
    [("Kick", 36), ("Snare", 38), ("Clap", 39), ("Hat", 42), ("Open hat", 46), ("Crash", 49), ("Rim", 37), ("Ride", 51)],
    [("Low tom", 45), ("Mid tom", 47), ("High tom", 50), ("Pedal hat", 44), ("Tambourine", 54), ("Cowbell", 56), ("Shaker", 70), ("Ride bell", 53)],
  ]
  static func drumPages() -> [[Pad]] { drumSets.map { $0.map { Pad(label: $0.0, notes: [$0.1], ch: 9) } } }
  /* Play pad (xyMount): the key's notes from the first tonic at or above center − 9, over two octaves */
  static func xyNotes(_ c: Ctl) -> [Int] {
    let ctr = 64 + 12 * c.octave, lo = ctr - 9 + ((c.key - (ctr - 9)) % 12 + 12) % 12
    return (lo...(lo + 24)).filter { c.inKey($0) }
  }
}

// MARK: pads (UIKit: every finger is its own touch, sent at once)

/* Note, Chord and Drum pads, drawn like the Studio's: two halves with a strip between (dots = the page); swipe the strip, or a pad once
   the finger has moved 14 pt, and the pads follow the finger with the next page beside them; let go past a third (or flick) to land on it.
   A pad held while another finger swipes keeps sounding. Sliding a finger off its pad doesn't end its note: lifting does (as the Studio). */
final class PadsView: UIView {
  var pages: [[Pad]] = [] { didSet { if pages != oldValue { setNeedsDisplay() } } }
  var page = 0 { didSet { if page != oldValue { setNeedsDisplay() } } }
  var rowed = true   // Note and Chord pads: two rows, the low half on the bottom; Drum pads: two columns, top first
  var fontSize: CGFloat = 30
  var vel: UInt8 = 100
  var onPage: ((Int) -> Void)?
  private struct Hold { var pad: Pad?; var page: Int; var index: Int?; var start: CGPoint; var t0: TimeInterval }
  private var holds: [ObjectIdentifier: Hold] = [:]
  private var dragID: ObjectIdentifier?
  private var dx: CGFloat = 0
  private var link: CADisplayLink?, aFrom: CGFloat = 0, aTo: CGFloat = 0, aT0: CFTimeInterval = 0, aNext: Int?
  private static let strip: CGFloat = 26, gap: CGFloat = 10, pageGap: CGFloat = 16
  override init(frame: CGRect) { super.init(frame: frame); isMultipleTouchEnabled = true; backgroundColor = .clear; contentMode = .redraw }
  required init?(coder: NSCoder) { fatalError() }
  var busy: Bool { dragID != nil || link != nil }

  private func rects(_ n: Int, _ ox: CGFloat) -> [CGRect] {
    let W = bounds.width, hh = (bounds.height - Self.strip) / 2, g = Self.gap
    let top = CGRect(x: ox, y: 0, width: W, height: hh), bot = CGRect(x: ox, y: hh + Self.strip, width: W, height: hh)
    var out = [CGRect](repeating: .zero, count: n)
    if rowed {
      let cols = max(1, (n + 1) / 2), cw = (W - g * CGFloat(cols - 1)) / CGFloat(cols)
      for i in 0..<n {
        let low = i < cols, c = low ? i : i - cols, h = low ? bot : top
        out[i] = CGRect(x: h.minX + CGFloat(c) * (cw + g), y: h.minY, width: cw, height: h.height)
      }
    } else {
      let rows = (n + 1) / 2, topN = min(n, 2 * ((rows + 1) / 2)), cw = (W - g) / 2
      for (h, range) in [(top, 0..<topN), (bot, topN..<n)] where !range.isEmpty {
        let hr = (range.count + 1) / 2, rh = (h.height - g * CGFloat(hr - 1)) / CGFloat(hr)
        for i in range {
          let j = i - range.lowerBound, r = j / 2, c = j % 2, lastOdd = i == range.upperBound - 1 && range.count % 2 == 1
          out[i] = CGRect(x: h.minX + CGFloat(c) * (cw + g), y: h.minY + CGFloat(r) * (rh + g), width: lastOdd ? W : cw, height: rh)
        }
      }
    }
    return out
  }
  private func hit(_ p: CGPoint) -> Int? {
    guard page < pages.count else { return nil }
    return rects(pages[page].count, dx).firstIndex { $0.contains(p) }
  }
  override func draw(_ r: CGRect) {
    let tc = traitCollection, W = bounds.width + Self.pageGap
    func drawPage(_ pi: Int, _ ox: CGFloat) {
      guard pi >= 0, pi < pages.count else { return }
      let ps = pages[pi], rs = rects(ps.count, ox)
      let lit = Set(holds.values.filter { $0.page == pi && $0.pad != nil }.compactMap { $0.index })
      for (i, p) in ps.enumerated() {
        let on = lit.contains(i), path = UIBezierPath(roundedRect: rs[i].insetBy(dx: 0.75, dy: 0.75), cornerRadius: 14)
        let fill = on ? UIColor.mix(.ctlAcc, 0.38, .ctlRaise, tc) : p.out ? UIColor.mix(.ctlAcc, 0.07, .ctlRaise, tc) : UIColor.ctlRaise
        fill.setFill(); path.fill()
        (on ? UIColor.ctlAcc : UIColor.ctlLine).setStroke(); path.lineWidth = 1.5; path.stroke()
        var size = fontSize, f = CtlFont.ui(size, .bold)
        let s = p.label as NSString
        while size > 12 && s.size(withAttributes: [.font: f]).width > rs[i].width - 14 { size -= 1; f = CtlFont.ui(size, .bold) }   // long names fit
        let ink = p.out ? UIColor.mix(.ctlAcc, 0.55, .ctlInk, tc) : UIColor.ctlInk
        let a: [NSAttributedString.Key: Any] = [.font: f, .foregroundColor: ink], sz = s.size(withAttributes: a)
        s.draw(at: CGPoint(x: rs[i].midX - sz.width / 2, y: rs[i].midY - sz.height / 2), withAttributes: a)
      }
    }
    drawPage(page, dx)
    if dx < 0 { drawPage(page + 1, dx + W) }
    if dx > 0 { drawPage(page - 1, dx - W) }
    if pages.count > 1 {   // the strip's dots
      let y = (bounds.height - Self.strip) / 2 + Self.strip / 2, w = CGFloat(pages.count) * 7 + CGFloat(pages.count - 1) * 8
      for i in 0..<pages.count {
        (i == page ? UIColor.ctlAcc : UIColor.ctlLine).setFill()
        UIBezierPath(ovalIn: CGRect(x: bounds.midX - w / 2 + CGFloat(i) * 15, y: y - 3.5, width: 7, height: 7)).fill()
      }
    }
  }
  private func press(_ p: Pad) { p.notes.forEach { Notes.shared.on(p.ch, $0, vel) } }
  private func release(_ p: Pad?) { p?.notes.forEach { Notes.shared.off(p!.ch, $0) } }
  override func touchesBegan(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts {
      let p = t.location(in: self)
      if let i = link == nil ? hit(p) : nil, page < pages.count {
        let pad = pages[page][i]
        press(pad)
        holds[ObjectIdentifier(t)] = Hold(pad: pad, page: page, index: i, start: p, t0: t.timestamp)
      } else {
        holds[ObjectIdentifier(t)] = Hold(pad: nil, page: page, index: nil, start: p, t0: t.timestamp)   // the strip: swipe only
      }
    }
    setNeedsDisplay()
  }
  override func touchesMoved(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts {
      let id = ObjectIdentifier(t)
      guard var h = holds[id] else { continue }
      let p = t.location(in: self), mx = p.x - h.start.x, my = p.y - h.start.y
      if dragID == nil, link == nil, pages.count > 1, abs(mx) > 14, abs(mx) > abs(my) {
        dragID = id
        release(h.pad)   // a pad that turned into a swipe: its note ends
        h.pad = nil; h.index = nil; holds[id] = h
      }
      if dragID == id {
        let edge = (mx < 0 && page >= pages.count - 1) || (mx > 0 && page <= 0)
        dx = edge ? mx * 0.25 : mx   // the last page only gives a little
        setNeedsDisplay()
      }
    }
  }
  override func touchesEnded(_ ts: Set<UITouch>, with e: UIEvent?) {
    for t in ts {
      let id = ObjectIdentifier(t)
      guard let h = holds.removeValue(forKey: id) else { continue }
      if dragID == id {
        dragID = nil
        let v = dx / CGFloat(max(0.01, t.timestamp - h.t0)), next = dx < 0 ? page + 1 : page - 1
        let go = next >= 0 && next < pages.count && (abs(dx) > bounds.width / 3 || (abs(v) > 600 && abs(dx) > 30))
        animate(to: go ? (dx < 0 ? -1 : 1) * (bounds.width + Self.pageGap) : 0, next: go ? next : nil)
      } else {
        release(h.pad)
      }
    }
    setNeedsDisplay()
  }
  override func touchesCancelled(_ ts: Set<UITouch>, with e: UIEvent?) { touchesEnded(ts, with: e) }
  private func animate(to x: CGFloat, next: Int?) {
    aFrom = dx; aTo = x; aNext = next; aT0 = CACurrentMediaTime()
    link?.invalidate()
    let l = CADisplayLink(target: self, selector: #selector(step))
    l.add(to: .main, forMode: .common)
    link = l
  }
  @objc private func step() {
    let k = min(1, (CACurrentMediaTime() - aT0) / 0.2), e = 1 - pow(1 - k, 3)
    dx = aFrom + (aTo - aFrom) * CGFloat(e)
    if k >= 1 {
      link?.invalidate(); link = nil; dx = 0
      if let n = aNext { page = n; onPage?(n) }
    }
    setNeedsDisplay()
  }
  func releaseAll() { holds.values.forEach { release($0.pad) }; holds = [:]; dragID = nil; link?.invalidate(); link = nil; dx = 0; setNeedsDisplay() }
}

/* Play pad (xyMount): across = the key's notes over two octaves (the newest finger plays), up = one CC (74 brightness or 1 mod wheel).
   Drawn like the Studio's: amber frame, every other column and each key note's column shaded, note names along the bottom. */
final class XYView: UIView {
  var notes: [Int] = [] { didSet { if notes != oldValue { setNeedsDisplay() } } }
  var tonic = 0, upLabel = "Brighter"
  var ch: UInt8 = 0, vel: UInt8 = 100, cc: UInt8 = 74
  private var finger: UITouch?, cur: Int?, lastCC = -1, dot: CGPoint?
  override init(frame: CGRect) { super.init(frame: frame); isMultipleTouchEnabled = true; backgroundColor = .clear; contentMode = .redraw }
  required init?(coder: NSCoder) { fatalError() }
  private func lane(_ x: CGFloat) -> Int { max(0, min(notes.count - 1, Int(x / max(1, bounds.width) * CGFloat(notes.count)))) }
  override func draw(_ r: CGRect) {
    let tc = traitCollection, box = bounds.insetBy(dx: 1, dy: 1), frame = UIBezierPath(roundedRect: box, cornerRadius: 14)
    UIColor.mix(.ctlAcc, 0.07, .ctlBg, tc).setFill(); frame.fill()
    UIGraphicsGetCurrentContext()?.saveGState(); frame.addClip()
    let w = bounds.width / CGFloat(max(1, notes.count))
    let a: [NSAttributedString.Key: Any] = [.font: CtlFont.ui(11, .semibold), .foregroundColor: UIColor.ctlMuted]
    for (i, n) in notes.enumerated() {
      let isTonic = ((n - tonic) % 12 + 12) % 12 == 0
      if i % 2 == 0 || isTonic { UIColor(white: 0.5, alpha: isTonic ? 0.16 : 0.06).setFill(); UIRectFillUsingBlendMode(CGRect(x: CGFloat(i) * w, y: 0, width: w, height: bounds.height), .normal) }
      let s = CtlLayout.name(n) as NSString, sz = s.size(withAttributes: a)
      s.draw(at: CGPoint(x: CGFloat(i) * w + (w - sz.width) / 2, y: bounds.height - sz.height - 8), withAttributes: a)
    }
    (upLabel as NSString).draw(at: CGPoint(x: 8, y: 6), withAttributes: a)
    if let d = dot {
      UIColor.ctlAcc.withAlphaComponent(0.35).setFill(); UIBezierPath(ovalIn: CGRect(x: d.x - 18, y: d.y - 18, width: 36, height: 36)).fill()
      UIColor.ctlAcc.setFill(); UIBezierPath(ovalIn: CGRect(x: d.x - 7, y: d.y - 7, width: 14, height: 14)).fill()
    }
    UIGraphicsGetCurrentContext()?.restoreGState()
    UIColor.ctlAcc.setStroke(); frame.lineWidth = 2; frame.stroke()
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

/* Keyboard: 2 octaves of piano keys. Upright: two rows, the lower octave at the bottom. Sideways: one row (owner, 6 Dec). Black keys
   wide (owner: white keys get played below the black ones, so little white is needed between them). Slide between keys. */
final class KeysView: UIView {
  var base = 48 { didSet { if base != oldValue { setNeedsDisplay() } } }
  var ch: UInt8 = 0, vel: UInt8 = 100
  private var touchKey: [ObjectIdentifier: Int] = [:]
  private var lit: [Int: Int] = [:]
  private static let white = [0, 2, 4, 5, 7, 9, 11], black: [(Int, CGFloat)] = [(1, 1), (3, 2), (6, 4), (8, 5), (10, 6)]
  override init(frame: CGRect) { super.init(frame: frame); isMultipleTouchEnabled = true; backgroundColor = .clear; contentMode = .redraw }
  required init?(coder: NSCoder) { fatalError() }
  private var oneRow: Bool { bounds.width > bounds.height }
  /* the area of octave o (0 low, 1 high) */
  private func row(_ o: Int) -> CGRect {
    if oneRow { let w = bounds.width / 2; return CGRect(x: CGFloat(o) * w, y: 0, width: w, height: bounds.height) }
    let h = (bounds.height - 10) / 2
    return CGRect(x: 0, y: CGFloat(1 - o) * (h + 10), width: bounds.width, height: h)
  }
  private func whiteRect(_ o: Int, _ i: Int) -> CGRect { let r = row(o), w = r.width / 7; return CGRect(x: r.minX + CGFloat(i) * w + 1, y: r.minY, width: w - 2, height: r.height) }
  private func blackRect(_ o: Int, _ at: CGFloat) -> CGRect { let r = row(o), w = r.width / 7; return CGRect(x: r.minX + at * w - w * 0.36, y: r.minY, width: w * 0.72, height: r.height * 0.6) }
  private func note(at p: CGPoint) -> Int? {
    for o in 0..<2 {
      for (s, at) in Self.black where blackRect(o, at).contains(p) { return base + 12 * o + s }
    }
    for o in 0..<2 {
      for (i, s) in Self.white.enumerated() where whiteRect(o, i).contains(p) { return base + 12 * o + s }
    }
    return nil
  }
  override func draw(_ r: CGRect) {
    let tc = traitCollection, a: [NSAttributedString.Key: Any] = [.font: CtlFont.ui(13, .semibold), .foregroundColor: UIColor.darkGray]
    for o in 0..<2 {
      for (i, s) in Self.white.enumerated() {
        let n = base + 12 * o + s, on = (lit[n] ?? 0) > 0
        (on ? UIColor.mix(.ctlAcc, 0.6, .white, tc) : UIColor.white).setFill()
        UIBezierPath(roundedRect: whiteRect(o, i), byRoundingCorners: [.bottomLeft, .bottomRight], cornerRadii: CGSize(width: 8, height: 8)).fill()
        if s == 0 { ("C\(n / 12 - 1)" as NSString).draw(at: CGPoint(x: whiteRect(o, i).minX + 6, y: whiteRect(o, i).maxY - 22), withAttributes: a) }
      }
    }
    for o in 0..<2 {
      for (s, at) in Self.black {
        ((lit[base + 12 * o + s] ?? 0) > 0 ? UIColor.ctlAcc : UIColor(white: 0.13, alpha: 1)).setFill()
        UIBezierPath(roundedRect: blackRect(o, at), byRoundingCorners: [.bottomLeft, .bottomRight], cornerRadii: CGSize(width: 6, height: 6)).fill()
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
  func releaseAll() { touchKey.values.forEach { release($0) }; touchKey = [:] }
  override func layoutSubviews() { super.layoutSubviews(); setNeedsDisplay() }
}

/* Faders: 8 sliders on CC 20–27 (unassigned in General MIDI). In a DAW, MIDI-map one to any knob (a filter, a send, a volume) and move
   it from the phone. A touch jumps to its height. */
final class FadersView: UIView {
  var ch: UInt8 = 0
  static let ccs: [UInt8] = Array(20...27)
  private var vals = [Int](repeating: 0, count: 8)
  private var touchF: [ObjectIdentifier: Int] = [:]
  override init(frame: CGRect) { super.init(frame: frame); isMultipleTouchEnabled = true; backgroundColor = .clear; contentMode = .redraw }
  required init?(coder: NSCoder) { fatalError() }
  private func lane(_ i: Int) -> CGRect { let w = (bounds.width + 8) / 8; return CGRect(x: CGFloat(i) * w, y: 0, width: w - 8, height: bounds.height - 26) }
  override func draw(_ r: CGRect) {
    let a: [NSAttributedString.Key: Any] = [.font: CtlFont.ui(12, .semibold), .foregroundColor: UIColor.ctlMuted]
    for i in 0..<8 {
      let l = lane(i), path = UIBezierPath(roundedRect: l.insetBy(dx: 0.75, dy: 0.75), cornerRadius: 10)
      UIColor.ctlRaise.setFill(); path.fill(); UIColor.ctlLine.setStroke(); path.lineWidth = 1.5; path.stroke()
      let h = l.height * CGFloat(vals[i]) / 127
      UIColor.ctlAcc.setFill(); UIBezierPath(roundedRect: CGRect(x: l.minX, y: l.maxY - h, width: l.width, height: h), cornerRadius: 10).fill()
      let s = "CC \(Self.ccs[i])" as NSString, sz = s.size(withAttributes: a)
      s.draw(at: CGPoint(x: l.midX - sz.width / 2, y: l.maxY + 6), withAttributes: a)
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

struct PadsRep: UIViewRepresentable {
  let pages: [[Pad]], page: Int, rowed: Bool, fontSize: CGFloat, vel: UInt8
  let onPage: (Int) -> Void
  func makeUIView(context: Context) -> PadsView { PadsView() }
  func updateUIView(_ v: PadsView, context: Context) {
    if v.pages != pages { v.releaseAll(); v.pages = pages }
    if !v.busy, v.page != page { v.page = max(0, min(pages.count - 1, page)) }
    v.rowed = rowed; v.fontSize = fontSize; v.vel = vel; v.onPage = onPage
  }
  static func dismantleUIView(_ v: PadsView, coordinator: ()) { v.releaseAll() }
}
struct XYRep: UIViewRepresentable {
  let notes: [Int], tonic: Int, upLabel: String, ch: UInt8, vel: UInt8, cc: UInt8
  func makeUIView(context: Context) -> XYView { XYView() }
  func updateUIView(_ v: XYView, context: Context) {
    if v.notes != notes || v.ch != ch || v.cc != cc { v.stop(); v.notes = notes }
    v.tonic = tonic; v.upLabel = upLabel; v.ch = ch; v.vel = vel; v.cc = cc; v.setNeedsDisplay()
  }
  static func dismantleUIView(_ v: XYView, coordinator: ()) { v.stop() }
}
struct KeysRep: UIViewRepresentable {
  let base: Int, ch: UInt8, vel: UInt8
  func makeUIView(context: Context) -> KeysView { KeysView() }
  func updateUIView(_ v: KeysView, context: Context) {
    if v.base != base || v.ch != ch { v.releaseAll(); v.base = base }
    v.ch = ch; v.vel = vel
  }
  static func dismantleUIView(_ v: KeysView, coordinator: ()) { v.releaseAll() }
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

// MARK: shared controls (outlined dropdowns and two-way switches, as in the Studio: noodle/STYLE.md)

struct CtlDrop: View {
  let label: String, value: String, options: [String]
  let pick: (Int) -> Void
  var body: some View {
    Menu {
      ForEach(options.indices, id: \.self) { i in Button(options[i]) { pick(i) } }
    } label: {
      HStack(spacing: 6) {
        Text(label).font(CtlFont.font(14, .medium)).foregroundColor(.ctlMuted)
        Text(value).font(CtlFont.font(16, .semibold)).foregroundColor(.ctlInk).lineLimit(1)
        Spacer(minLength: 2)
        Image(systemName: "chevron.down").font(.system(size: 12, weight: .semibold)).foregroundColor(.ctlInk)
      }
      .padding(.horizontal, 10).frame(height: 42)
      .overlay(RoundedRectangle(cornerRadius: 8).stroke(Color.ctlLine, lineWidth: 1.5))
      .contentShape(Rectangle())
    }
  }
}
/* key, scale and channel: on the home screen and every controller (owner, 6 Dec: not hidden in settings) */
struct CtlKeyRow: View {
  @ObservedObject var c = Ctl.shared
  var keyed = true
  var body: some View {
    HStack(spacing: 8) {
      if keyed {
        CtlDrop(label: "Key", value: noteNames[c.key], options: noteNames) { c.key = $0; c.track("key " + noteNames[$0].filter { $0.isLetter }) }
          .frame(maxWidth: 110)
        CtlDrop(label: "Scale", value: c.scaleName, options: ctlScales.map(\.name)) { c.scale = ctlScales[$0].id; c.track("scale " + ctlScales[$0].id) }
      }
      CtlDrop(label: "Ch", value: "\(c.channel)", options: (1...16).map { "\($0)" }) { c.channel = $0 + 1 }
        .frame(maxWidth: keyed ? 92 : .infinity)
    }
  }
}
struct CtlSwitch: View {
  let options: [String], at: Int
  let pick: (Int) -> Void
  var body: some View {
    HStack(spacing: 8) {
      ForEach(options.indices, id: \.self) { i in
        Button { pick(i) } label: {
          Text(options[i]).font(CtlFont.font(16, .medium)).foregroundColor(i == at ? .ctlAcc : .ctlInk)
            .frame(maxWidth: .infinity).frame(height: 38)
            .overlay(RoundedRectangle(cornerRadius: 8).stroke(i == at ? Color.ctlAcc : Color.ctlLine, lineWidth: 1.5))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
      }
    }
  }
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
          Text("Controller").font(CtlFont.font(30, .bold)).foregroundColor(.ctlInk)
          Spacer()
          Button { settings = true } label: { Image(systemName: "gearshape").font(.system(size: 20, weight: .semibold)).frame(width: 44, height: 44) }
            .foregroundColor(.ctlInk).accessibilityLabel("Settings")
        }
        Button { settings = true } label: { CtlStatus() }.buttonStyle(.plain)
        CtlKeyRow()
        LazyVGrid(columns: cols, spacing: 12) {
          ForEach(CtlKind.allCases) { k in
            Button { c.start(k) } label: {
              VStack(alignment: .leading, spacing: 6) {
                Image(systemName: k.icon).font(.system(size: 24, weight: .semibold)).foregroundColor(k.ready ? .ctlAcc : .ctlMuted)
                  .frame(height: 30)
                Text(k.title).font(CtlFont.font(18, .bold)).foregroundColor(.ctlInk)
                Text(k.sub).font(CtlFont.font(14, .medium)).foregroundColor(.ctlMuted).fixedSize(horizontal: false, vertical: true)
              }
              .frame(maxWidth: .infinity, minHeight: 118, alignment: .topLeading)
              .padding(14)
              .background(RoundedRectangle(cornerRadius: 14).fill(Color.ctlRaise))
              .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.ctlLine, lineWidth: 1.5))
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
      Text(c.dests.isEmpty ? "Not connected" : c.dests.joined(separator: ", ")).font(CtlFont.font(15, .medium)).foregroundColor(.ctlMuted).lineLimit(1)
      if c.dests.isEmpty { Text("Set up").font(CtlFont.font(15, .semibold)).foregroundColor(.ctlAcc) }
    }
  }
}

/* one controller, full screen, laid out like the Studio's pad screen: back, title and what it plays; key, scale, channel; the switch
   (Chords | Notes, Drums | Percussion) or the Play pad's Up; the pads; the connection */
struct ControllerScreen: View {
  @State private var kind: CtlKind
  @ObservedObject var c = Ctl.shared
  @State private var settings = false
  init(kind: CtlKind) { _kind = State(initialValue: kind) }
  private var sub: String {
    switch kind {
    case .drums, .beatbox: return "Drums · Ch 10"
    case .keys, .faders: return "Ch \(c.channel)"
    default: return "\(noteNames[c.key]) \(c.scaleName.lowercased()) · Ch \(c.channel)"
    }
  }
  var body: some View {
    VStack(alignment: .leading, spacing: 10) {
      HStack(spacing: 6) {
        Button { c.close() } label: { Image(systemName: "chevron.left").font(.system(size: 20, weight: .semibold)).frame(width: 40, height: 44) }
          .accessibilityLabel("Close")
        VStack(alignment: .leading, spacing: 1) {
          Text(kind.title).font(CtlFont.font(21, .bold))
          Text(sub).font(CtlFont.font(13, .medium)).foregroundColor(.ctlMuted)
        }
        Spacer()
        if kind == .xy || kind == .keys || kind == .hum {
          CtlDrop(label: "Oct", value: c.octave > 0 ? "+\(c.octave)" : "\(c.octave)", options: ["-2", "-1", "0", "+1", "+2"]) { c.octave = $0 - 2 }
            .frame(width: 96)
        }
        Button { settings = true } label: { Image(systemName: "gearshape").font(.system(size: 20, weight: .semibold)).frame(width: 44, height: 44) }
          .accessibilityLabel("Settings")
      }
      .foregroundColor(.ctlInk)
      if kind != .beatbox { CtlKeyRow(keyed: kind.keyed && kind != .keys) }
      switch kind {
      case .notes, .chords:
        CtlSwitch(options: ["Chords", "Notes"], at: kind == .chords ? 0 : 1) { i in
          let k: CtlKind = i == 0 ? .chords : .notes
          if k != kind { Notes.shared.allOff(); kind = k; c.track("open " + k.rawValue) }
        }
      case .drums:
        CtlSwitch(options: ["Drums", "Percussion"], at: c.drumSet) { c.drumSet = $0 }
      case .xy:
        HStack(spacing: 8) {
          CtlDrop(label: "Up", value: c.yCC == 1 ? "Mod wheel (CC 1)" : "Brightness (CC 74)", options: ["Brightness (CC 74)", "Mod wheel (CC 1)"]) { c.yCC = $0 == 0 ? 74 : 1 }
          CtlInfo(title: "Up", text: CtlHelp.up)
        }
      case .hum:
        CtlSwitch(options: ["Voice", "Whistle"], at: c.whistle ? 1 : 0) { c.whistle = $0 == 1; c.track(c.whistle ? "whistle" : "voice") }
        HStack(spacing: 8) {
          CtlDrop(label: "Snap", value: c.snap ? "To key" : "Off", options: ["To key", "Off"]) { c.snap = $0 == 0 }
          CtlInfo(title: "Snap", text: CtlHelp.snap)
          CtlDrop(label: "Mic", value: CtlHelp.sensNames[c.sens], options: CtlHelp.sensNames) { c.sens = $0 }
          CtlInfo(title: "Mic sensitivity", text: CtlHelp.sens)
        }
      case .beatbox:
        HStack(spacing: 8) {
          CtlDrop(label: "Mic", value: CtlHelp.sensNames[c.sens], options: CtlHelp.sensNames) { c.sens = $0 }
          CtlInfo(title: "Mic sensitivity", text: CtlHelp.sens)
        }
      default: EmptyView()
      }
      surface.frame(maxWidth: .infinity, maxHeight: .infinity)
      CtlStatus().onTapGesture { settings = true }
    }
    .padding(.horizontal, 16).padding(.bottom, 8)
    .foregroundColor(.ctlInk)
    .background(Color.ctlBg.ignoresSafeArea())
    .sheet(isPresented: $settings) { CtlSettings() }
    .onAppear { voice() }
    .onChange(of: voiceKey) { _ in voice() }
    .onDisappear { VoiceIn.shared.stop() }
  }
  /* Beatbox and Hum / sing: the mic reader runs while one of them is open, with this screen's settings */
  private var voiceKey: String { "\(kind.rawValue) \(c.key) \(c.scale) \(c.octave) \(c.channel) \(c.snap) \(c.whistle) \(c.sens)" }
  private func voice() {
    if kind.mic { VoiceIn.shared.cfg = c.voiceCfg(kind); VoiceIn.shared.start() } else { VoiceIn.shared.stop() }
  }
  @ViewBuilder private var surface: some View {
    switch kind {
    case .xy:
      XYRep(notes: CtlLayout.xyNotes(c), tonic: c.key, upLabel: c.yCC == 1 ? "Mod wheel" : "Brighter", ch: c.ch, vel: c.vel, cc: UInt8(clamping: c.yCC))
    case .notes:
      PadsRep(pages: (-2...2).map { CtlLayout.notePads(c, po: $0) }, page: c.octave + 2, rowed: true, fontSize: 30, vel: c.vel) { n in
        c.octave = n - 2; c.track("octave " + (n > 2 ? "+" : "") + "\(n - 2)")
      }
    case .chords:
      PadsRep(pages: (-2...2).map { CtlLayout.chordPads(c, po: $0) }, page: c.octave + 2, rowed: true, fontSize: 24, vel: c.vel) { n in
        c.octave = n - 2; c.track("octave " + (n > 2 ? "+" : "") + "\(n - 2)")
      }
    case .drums:
      PadsRep(pages: CtlLayout.drumPages(), page: c.drumSet, rowed: false, fontSize: 30, vel: c.vel) { c.drumSet = $0 }
    case .keys: KeysRep(base: 48 + 12 * c.octave, ch: c.ch, vel: c.vel)
    case .faders: FadersRep(ch: c.ch)
    case .beatbox: VoiceSurface(beatbox: true)
    case .hum: VoiceSurface(beatbox: false)
    }
  }
}

/* ⓘ: a short explanation (noodle/STYLE.md: name things plainly, ⓘ for explanations) */
struct CtlInfo: View {
  let title: String, text: String
  @State private var on = false
  var body: some View {
    Button { on = true } label: { Image(systemName: "info.circle").font(.system(size: 15)).foregroundColor(.secondary) }
      .buttonStyle(.borderless)
      .accessibilityLabel(title + ": what it does")
      .alert(title, isPresented: $on) { Button("OK", role: .cancel) {} } message: { Text(text) }
  }
}
enum CtlHelp {
  static let channel = "MIDI channel for notes, 1–16. Set the DAW track's input to this channel, or to All. Drum pads always use 10."
  static let velocity = "How hard each note hits, 1–127. Same for every tap. Most instruments play louder or brighter higher up."
  static let snap = "To key: every note lands on the key's notes. Off: the nearest note, any key."
  static let sens = "How loud a sound must be to count. Low: loud only, for noisy rooms. High: picks up quiet sounds."
  static let sensNames = ["Low", "Medium", "High"]
  static let up = "What sliding up and down on the Play pad sends.\nBrightness: CC 74. Usually a synth's filter cutoff.\nMod wheel: CC 1. Usually vibrato or the synth's mod wheel target."
}

/* the gear menu (owner, 6 Dec): connection and how to connect (cable, Bluetooth), DAW setup, MIDI settings with ⓘ, Play pad with ⓘ */
struct CtlSettings: View {
  @ObservedObject var c = Ctl.shared
  @Environment(\.dismiss) private var dismiss
  @State private var bluetooth = false
  var body: some View {
    NavigationStack {
      Form {
        Section {
          if c.dests.isEmpty { Label("Not connected", systemImage: "circle").foregroundColor(.secondary) }
          ForEach(c.dests, id: \.self) { Label($0, systemImage: "checkmark.circle.fill") }
        } header: { Text("Connection") }
        Section {
          Text("1. Plug the iPhone into the Mac.\n2. Mac: Audio MIDI Setup → Window → Show MIDI Studio.\n3. iPhone → Enable.").font(.callout)
        } header: { Text("How to connect: Cable") }
        Section {
          Button("Show this iPhone over Bluetooth") { bluetooth = true; c.track("bluetooth") }
          Text("Then on the Mac: Audio MIDI Setup → Window → Show MIDI Studio → Bluetooth → Connect.").font(.callout)
        } header: { Text("How to connect: Bluetooth") } footer: { Text("Use wired or built-in speakers for lowest latency.") }
        Section {
          Picker("DAW", selection: $c.daw) { ForEach(ctlDaws) { Text($0.name).tag($0.id) } }
          Text(ctlDaws.first { $0.id == c.daw }?.steps ?? "").font(.callout)
        } header: { Text("DAW setup") }
        Section {
          Stepper(value: $c.channel, in: 1...16) { HStack(spacing: 6) { Text("Channel \(c.channel)"); CtlInfo(title: "Channel", text: CtlHelp.channel) } }
          Stepper(value: $c.velocity, in: 1...127, step: 5) { HStack(spacing: 6) { Text("Velocity \(c.velocity)"); CtlInfo(title: "Velocity", text: CtlHelp.velocity) } }
        } header: { Text("MIDI settings") }
        Section {
          HStack(spacing: 6) {
            Picker(selection: $c.yCC) { Text("Brightness (CC 74)").tag(74); Text("Mod wheel (CC 1)").tag(1) } label: {
              HStack(spacing: 6) { Text("Up sends"); CtlInfo(title: "Up sends", text: CtlHelp.up) }
            }
          }
        } header: { Text("Play pad") }
      }
      .navigationTitle("Settings").navigationBarTitleDisplayMode(.inline)
      .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } } }
      .navigationDestination(isPresented: $bluetooth) { BluetoothRep().navigationTitle("Bluetooth").onDisappear { c.refresh() } }
    }
    .onAppear { c.refresh() }
  }
}
