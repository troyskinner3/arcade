/* Controller: Beatbox and Hum / sing / whistle (noodle/DAW.md, owner 6 Dec). The mic is read live in the audio thread and MIDI goes out
   from there at once (MidiOut is thread-safe), so nothing waits on the screen. Nothing is recorded or kept: the sound is read and dropped.
   - Hum / sing / whistle: pitch by YIN (the web app's and NoodleKit's method: low-pass, 16 kHz, 10 ms frames), snapped to the key or
     not, a note on when a pitch holds for 2 frames, a new note when it moves for 3, off after 40 ms of quiet. Voice reads 57–1000 Hz,
     Whistle 400–4000 Hz. Velocity from loudness. About 30–50 ms behind the voice: a pitch needs a few cycles to read.
   - Beatbox: a hit is a jump in loudness; ~16 ms of it is then sorted into kick (mostly below 150 Hz), hat (mostly above
     3 kHz) or snare (the rest) and sent as General MIDI drums on channel 10 (36, 38, 42). First version: thresholds to tune with the owner's hits.
   The maths is in VoiceCore.swift (checked on Linux with made-up sounds: noodle-ios/VoiceCheck). */
import AVFoundation
import SwiftUI

/* what the screen shows, updated from the audio thread a few times a frame */
@MainActor
final class VoiceUI: ObservableObject {
  static let shared = VoiceUI()
  @Published var level: Double = 0   // 0...1
  @Published var note: Int?   // the note being sent
  @Published var hit: Int?   // the last drum note sent (36, 38, 42)
  @Published var hitAt = Date.distantPast
  @Published var allowed = true   // the mic permission
}

/* the live reader: the mic in, VoiceCore's notes out to MidiOut at once, the screen told after */
final class VoiceIn: @unchecked Sendable {
  static let shared = VoiceIn()
  private let lock = NSLock()
  private var cfgStore = VoiceCfg()
  var cfg: VoiceCfg {
    get { lock.lock(); defer { lock.unlock() }; return cfgStore }
    set { lock.lock(); cfgStore = newValue; lock.unlock() }
  }
  private var engine: AVAudioEngine?
  private let core = VoiceCore()
  private init() {
    core.send = { MidiOut.shared.send($0) }
    core.onNote = { n in Task { @MainActor in VoiceUI.shared.note = n; if n != nil { Ctl.shared.sent += 1 } } }
    core.onHit = { n in Task { @MainActor in VoiceUI.shared.hit = n; VoiceUI.shared.hitAt = Date(); Ctl.shared.sent += 1 } }
    core.onLevel = { v in Task { @MainActor in VoiceUI.shared.level = v } }
  }

  /* start reading the mic (after asking for it the first time) */
  @MainActor func start() {
    let s = AVAudioSession.sharedInstance()
    switch s.recordPermission {
    case .undetermined:
      s.requestRecordPermission { ok in Task { @MainActor in VoiceUI.shared.allowed = ok; if ok { VoiceIn.shared.start() } } }
      return
    case .denied: VoiceUI.shared.allowed = false; return
    default: VoiceUI.shared.allowed = true
    }
    guard engine == nil else { return }
    let e = AVAudioEngine(), input = e.inputNode, fmt = input.outputFormat(forBus: 0)
    guard fmt.sampleRate > 0, fmt.channelCount > 0 else { return }
    core.reset(sr: fmt.sampleRate, mode: cfg.mode)
    input.installTap(onBus: 0, bufferSize: 256, format: fmt) { [weak self] buf, _ in
      guard let self, let ch = buf.floatChannelData?[0] else { return }
      self.core.process(UnsafeBufferPointer(start: ch, count: Int(buf.frameLength)), self.cfg)
    }
    do { try e.start(); engine = e } catch { input.removeTap(onBus: 0) }
  }
  @MainActor func stop() {
    engine?.inputNode.removeTap(onBus: 0); engine?.stop(); engine = nil
    core.allOff(cfg)
    VoiceUI.shared.note = nil; VoiceUI.shared.level = 0
  }
}

struct BeatPad: Identifiable {
  let id: Int, name: String, say: String
  static let all = [BeatPad(id: 36, name: "Kick", say: "\"b\", \"boom\""), BeatPad(id: 38, name: "Snare", say: "\"k\", \"pf\""),
                    BeatPad(id: 42, name: "Hat", say: "\"ts\", \"t\"")]
}
/* the screen's surface for Beatbox and Hum / sing / whistle */
struct VoiceSurface: View {
  let beatbox: Bool
  @ObservedObject var c = Ctl.shared
  @ObservedObject var ui = VoiceUI.shared
  private var noteText: String {
    guard let n = ui.note else { return "–" }
    return CtlLayout.name(n) + String(n / 12 - 1)
  }
  var body: some View {
    VStack(spacing: 14) {
      if !ui.allowed {
        Spacer()
        Text("Microphone off.").font(CtlFont.font(22, .bold))
        Text("Settings → Noodle → Microphone.").font(CtlFont.font(16, .medium)).foregroundColor(.ctlMuted)
        Button { if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) } } label: {
          Text("Open Settings").font(CtlFont.font(17, .semibold)).foregroundColor(.ctlAccInk).frame(maxWidth: .infinity).frame(height: 48)
            .background(RoundedRectangle(cornerRadius: 12).fill(Color.ctlAcc))
        }
        Spacer()
      } else if beatbox {
        TimelineView(.periodic(from: .now, by: 0.05)) { t in
          VStack(spacing: 10) {
            ForEach(BeatPad.all) { p in
              let on = ui.hit == p.id && t.date.timeIntervalSince(ui.hitAt) < 0.15
              VStack(spacing: 2) {
                Text(p.name).font(CtlFont.font(30, .bold))
                Text(p.say).font(CtlFont.font(14, .medium)).foregroundColor(.ctlMuted)
              }
              .frame(maxWidth: .infinity, maxHeight: .infinity)
              .background(RoundedRectangle(cornerRadius: 14).fill(on ? Color.ctlAcc.opacity(0.38) : Color.ctlRaise))
              .overlay(RoundedRectangle(cornerRadius: 14).stroke(on ? Color.ctlAcc : Color.ctlLine, lineWidth: 1.5))
            }
          }
        }
      } else {
        Spacer()
        Text(noteText)
          .font(CtlFont.font(96, .bold)).foregroundColor(ui.note == nil ? .ctlMuted : .ctlAcc).monospacedDigit()
        Text(ui.note == nil ? "Hum, sing or whistle." : " ").font(CtlFont.font(16, .medium)).foregroundColor(.ctlMuted)
        Spacer()
      }
      if ui.allowed {   // input level
        GeometryReader { g in
          ZStack(alignment: .leading) {
            Capsule().fill(Color.ctlRaise)
            Capsule().fill(Color.ctlAcc).frame(width: g.size.width * ui.level)
          }
        }
        .frame(height: 8)
      }
    }
  }
}
