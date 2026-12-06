// Noodle for iPhone: the full Noodle web app in a native shell.
// The web app ships inside the app (the `web` folder, copied from ../noodle by sync-web.sh) and is served from noodle://app/,
// so it works offline and each release is a fixed version. If this iOS version doesn't let a bundled page use the
// microphone, the shell falls back to the live site.
// Native pieces: the audio session (plays through the silent switch, records with the speaker on), microphone permission
// without the web prompt each time, saving exported files (WAV, MIDI, video) through the share sheet, the Noodle Pro purchase (StoreKit 2),
// the lock screen's Now Playing and play/pause, and haptic taps.
// Next builds move the heavy and live parts (pitch reading, the note reader, live expression) into Swift (see ../NoodleKit).
import SwiftUI
import WebKit
import AVFoundation
import StoreKit
import MediaPlayer
import DeviceCheck
import CoreHaptics
import CoreMIDI
import CoreAudioKit

/* Noodle's own pages: the bundled copy (noodle://) or noodle.tuttii.app (3 Dec). The app no longer falls back to a website copy (owner,
   3 Dec: no public web app for now; the architecture review suggested removing the fallback). */
func isNoodleURL(_ u: URL?) -> Bool {
  guard let u = u else { return false }
  return u.scheme == "noodle" || (u.scheme == "https" && u.host == "noodle.tuttii.app")   // the bundled app, or Noodle's own address
}
/* the native bridge answers only Noodle's own page in the main frame: any other page that ended up in the web view, or a frame inside it,
   can't start a purchase, ask for a device token, send MIDI or open Settings (architecture review, 29 Nov) */
func fromNoodle(_ m: WKScriptMessage) -> Bool {
  let f = m.frameInfo
  return f.isMainFrame && (f.securityOrigin.`protocol` == "noodle" || isNoodleURL(f.request.url))
}
let bundledURL = URL(string: "noodle://app/index.html")!
let webRoot = Bundle.main.url(forResource: "web", withExtension: nil)   // folder reference in the app bundle

/* Serves the bundled web app at noodle://app/<path> */
final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
  static let types = ["html": "text/html", "js": "text/javascript", "css": "text/css", "json": "application/json",
                      "woff2": "font/woff2", "png": "image/png", "svg": "image/svg+xml", "wav": "audio/wav", "mp3": "audio/mpeg", "txt": "text/plain"]
  func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
    guard let url = task.request.url, let root = webRoot else { task.didFailWithError(URLError(.fileDoesNotExist)); return }
    var path = url.path; if path.isEmpty || path == "/" { path = "/index.html" }
    let file = root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
    guard file.path.hasPrefix(root.standardizedFileURL.path + "/"), let data = try? Data(contentsOf: file) else {   // nothing outside the web folder
      task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: [:])!); task.didReceive(Data()); task.didFinish(); return }
    let type = Self.types[file.pathExtension.lowercased()] ?? "application/octet-stream"
    task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
                                    headerFields: ["Content-Type": type, "Content-Length": String(data.count), "Cache-Control": "no-cache"])!)
    task.didReceive(data); task.didFinish()
  }
  func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

/* Noodle Pro: a one-time, non-consumable purchase, kept for life. Ownership comes from the App Store's own record (Transaction.currentEntitlements),
   checked on every launch and whenever a transaction arrives (Ask to Buy approvals, purchases on another device), and sent to the page.
   The page asks for "buy", "restore" or "state". A yearly plan added later: put its product id in `ids` too; owning any of them is Pro. */
@MainActor
final class ProStore: NSObject, WKScriptMessageHandler {
  static let shared = ProStore()
  static let proID = "io.tuttii.Noodle.pro"            // create this In-App Purchase in App Store Connect (type: Non-Consumable)
  let ids: Set<String> = [ProStore.proID]
  weak var web: WKWebView?
  private var product: Product?
  private var owned = false
  private var updates: Task<Void, Never>?

  func start() {
    guard updates == nil else { return }
    updates = Task { for await r in Transaction.updates { if case .verified(let t) = r { await t.finish() }; await refresh() } }
    Task { await refresh(); await loadProduct(); send() }
  }
  private func loadProduct() async { if product == nil { product = try? await Product.products(for: [ProStore.proID]).first } }
  func refresh() async {
    var o = false
    for await r in Transaction.currentEntitlements { if case .verified(let t) = r, ids.contains(t.productID), t.revocationDate == nil { o = true } }
    owned = o; send()
  }
  private func js(_ s: String) -> String { let d = try? JSONSerialization.data(withJSONObject: [s]); return String(data: d ?? Data("[\"\"]".utf8), encoding: .utf8).map { String($0.dropFirst().dropLast()) } ?? "\"\"" }
  func send() { web?.evaluateJavaScript("window.noodlePro && window.noodlePro(\(owned), \(js(product?.displayPrice ?? "")))") }
  private func result(_ r: String) { web?.evaluateJavaScript("window.noodleProResult && window.noodleProResult(\(js(r)))") }
  func buy() async {
    await loadProduct()
    guard let p = product else { result("unavailable"); return }
    do {
      switch try await p.purchase() {
      case .success(let v):
        if case .verified(let t) = v { await t.finish(); await refresh(); result(owned ? "bought" : "failed") } else { result("failed") }
      case .pending: result("pending")
      case .userCancelled: result("cancelled")
      @unknown default: result("cancelled")
      }
    } catch { result("failed") }
  }
  func restore() async { try? await AppStore.sync(); await refresh(); result(owned ? "restored" : "none") }
  func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {   // WebKit calls this on the main thread
    guard fromNoodle(m) else { return }
    let what = m.body as? String ?? ""
    Task {
      switch what {
      case "buy": await buy()
      case "restore": await restore()
      default: await refresh()
      }
    }
  }
}

/* The lock screen and Control Center (what's playing, play/pause) and haptic taps, asked for by the page ("noodleNative"). */
@MainActor
final class NativeBridge: NSObject, WKScriptMessageHandler {
  static let shared = NativeBridge()
  weak var web: WKWebView?
  override init() {
    super.init()
    let nc = NotificationCenter.default
    nc.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in self?.foreground() }
    nc.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] n in
      let t = (n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt).flatMap { AVAudioSession.InterruptionType(rawValue: $0) }
      if t == .ended { self?.foreground() } }
  }
  /* back in front, or an interruption (a call, another app's audio) ended: the audio session again, then the page's fresh audio */
  private func foreground() { NoodleWebApp.audioSession(); web?.evaluateJavaScript("window.noodleForeground && window.noodleForeground()") }
  private var started = false
  private let light = UIImpactFeedbackGenerator(style: .light)
  private let medium = UIImpactFeedbackGenerator(style: .medium)
  private let done = UINotificationFeedbackGenerator()
  /* Felt metronome: the page sends when the count-in starts and the beat length; every beat is scheduled ahead on the Taptic Engine
     (a stronger tap on each bar's first beat), so the timing doesn't depend on the page's timers. Stopped when recording ends. */
  private var hEngine: CHHapticEngine?
  private var hPlayer: CHHapticPatternPlayer?
  private func hapticEngine() -> CHHapticEngine? {
    guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return nil }
    if hEngine == nil, let e = try? CHHapticEngine() {
      e.playsHapticsOnly = true; e.isAutoShutdownEnabled = true
      e.resetHandler = { [weak e] in try? e?.start() }   // the engine restarts itself after an interruption
      hEngine = e
    }
    return hEngine
  }
  /* warm up when the record button is pressed, so starting the engine doesn't delay the first beats */
  private func metroWarm() { try? hapticEngine()?.start() }
  /* inMs: how long after sentMs (the page's clock time, ms) the count-in's first click is heard. Everything since then, the trip to
     the app and starting the engine (a few hundred ms at worst), is taken off, so the taps land on the clicks; beats whose time has
     already passed are left out. Without sentMs (an older page) it counts from when the message arrived. */
  /* the Taptic Engine takes a moment to move after it is told to, so each tap is sent this much early */
  private static let tapLead = 0.015
  private func metro(inMs: Double, sentMs: Double, beatMs: Double, beats: Int, perBar: Int, arrived: CFTimeInterval) {
    guard beatMs > 50, beats > 0, let e = hapticEngine() else { return }
    do {
      try e.start()
      let spent = sentMs > 0 ? max(0, Date().timeIntervalSince1970 - sentMs / 1000) : CACurrentMediaTime() - arrived   // since the page worked it out (the trip here included)
      let wait = inMs / 1000 - min(spent, 2) - Self.tapLead   // seconds from now to the first click
      let skip = wait < 0 ? Int((-wait / (beatMs / 1000)).rounded(.up)) : 0
      var evs: [CHHapticEvent] = []
      for i in skip..<min(beats, 4000) {
        let first = i % max(1, perBar) == 0
        evs.append(CHHapticEvent(eventType: .hapticTransient, parameters: [
          CHHapticEventParameter(parameterID: .hapticIntensity, value: first ? 1.0 : 0.6),
          CHHapticEventParameter(parameterID: .hapticSharpness, value: first ? 0.8 : 0.45)], relativeTime: Double(i - skip) * beatMs / 1000))
      }
      guard !evs.isEmpty else { return }
      try? hPlayer?.stop(atTime: CHHapticTimeImmediate)
      let p = try e.makePlayer(with: CHHapticPattern(events: evs, parameters: []))
      hPlayer = p
      let first = wait + Double(skip) * beatMs / 1000   // >= 0
      try p.start(atTime: e.currentTime + max(0, first))
    } catch {}
  }
  private func metroStop() { try? hPlayer?.stop(atTime: CHHapticTimeImmediate); hPlayer = nil }

  func start() {
    guard !started else { return }
    started = true
    let c = MPRemoteCommandCenter.shared()
    c.playCommand.addTarget { [weak self] _ in Task { @MainActor in self?.remote("play") }; return .success }
    c.pauseCommand.addTarget { [weak self] _ in Task { @MainActor in self?.remote("pause") }; return .success }
    c.togglePlayPauseCommand.addTarget { [weak self] _ in Task { @MainActor in self?.remote("toggle") }; return .success }
    UIApplication.shared.beginReceivingRemoteControlEvents()
    MidiOut.shared.onChange = { Task { @MainActor in NativeBridge.shared.midiState() } }   // a cable or Bluetooth connection came or went
  }
  private func remote(_ cmd: String) { web?.evaluateJavaScript("window.noodleRemote && window.noodleRemote('\(cmd)')") }
  /* Song links: https://<takes service>/s/<id> (universal link) or noodleapp://s/<id> (the listen page's button). Kept until the page says it is ready. */
  private var pageReady = false, pendingLink: URL?
  func openLink(_ u: URL) { pendingLink = u; deliverLink() }
  private func deliverLink() {
    guard pageReady, let u = pendingLink, let w = web else { return }
    pendingLink = nil
    let s = u.absoluteString.filter { $0.isLetter || $0.isNumber || "-_/:.?=#".contains($0) }   // only URL characters reach the page
    w.evaluateJavaScript("window.noodleOpenLink && window.noodleOpenLink('\(s)')")
  }
  /* tells the page what the phone is connected to and the recent touch-to-send delay; also whenever a connection comes or goes */
  func midiState() {
    let n = MidiOut.shared.names()
    let (med, worst, count) = MidiOut.shared.delayStats()
    let json = (try? JSONSerialization.data(withJSONObject: ["dests": n, "med": med, "worst": worst, "n": count])).flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
    web?.evaluateJavaScript("window.noodleMidi && window.noodleMidi(\(json))")
  }
  func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {   // WebKit calls this on the main thread
    guard fromNoodle(m), let d = m.body as? [String: Any], let type = d["type"] as? String else { return }
    switch type {
    case "haptic":
      switch d["style"] as? String {
      case "medium": medium.impactOccurred()
      case "success": done.notificationOccurred(.success)
      default: light.impactOccurred()
      }
    case "metro":
      metro(inMs: (d["inMs"] as? NSNumber)?.doubleValue ?? 0, sentMs: (d["sentMs"] as? NSNumber)?.doubleValue ?? 0, beatMs: (d["beatMs"] as? NSNumber)?.doubleValue ?? 0,
            beats: (d["beats"] as? NSNumber)?.intValue ?? 0, perBar: (d["perBar"] as? NSNumber)?.intValue ?? 4, arrived: CACurrentMediaTime())
    case "metroWarm": metroWarm()
    case "metroStop": metroStop()
    case "now":
      let playing = d["playing"] as? Bool ?? false
      var info: [String: Any] = [MPMediaItemPropertyTitle: d["title"] as? String ?? "Noodle", MPMediaItemPropertyArtist: "Noodle",
                                 MPNowPlayingInfoPropertyPlaybackRate: playing ? 1.0 : 0.0,
                                 MPNowPlayingInfoPropertyElapsedPlaybackTime: (d["pos"] as? NSNumber)?.doubleValue ?? 0]
      if let dur = (d["dur"] as? NSNumber)?.doubleValue { info[MPMediaItemPropertyPlaybackDuration] = dur }
      MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    case "midi":   // Send to computer: one MIDI message from the pads; sentMs (the page's clock) and lateMs (since the finger landed) give the delay
      MidiOut.shared.setUp()
      if let b = d["b"] as? [NSNumber] { MidiOut.shared.send(b.map { UInt8(clamping: $0.intValue) }) }
      if let sent = (d["sentMs"] as? NSNumber)?.doubleValue, sent > 0 {
        MidiOut.shared.noteDelay(Date().timeIntervalSince1970 * 1000 - sent + ((d["lateMs"] as? NSNumber)?.doubleValue ?? 0))
      }
    case "midiState": MidiOut.shared.setUp(); midiState()
    case "midiTest":
      MidiOut.shared.setUp()
      MidiOut.shared.test(bpm: (d["bpm"] as? NSNumber)?.doubleValue ?? 120, bars: (d["bars"] as? NSNumber)?.intValue ?? 4, note: UInt8(clamping: (d["note"] as? NSNumber)?.intValue ?? 60))
    case "midiBluetooth":   // Apple's screen that lets a Mac find the phone over Bluetooth
      MidiOut.shared.setUp()
      guard let root = UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.keyWindow }).first?.rootViewController else { return }
      let nav = UINavigationController(rootViewController: CABTMIDILocalPeripheralViewController())
      nav.topViewController?.navigationItem.rightBarButtonItem = UIBarButtonItem(systemItem: .done, primaryAction: UIAction { [weak nav, weak self] _ in nav?.dismiss(animated: true); self?.midiState() })
      root.present(nav, animated: true)
    case "ready": pageReady = true; deliverLink()
    case "dctoken":   // Apple DeviceCheck token for an invite (proves a real iPhone running Noodle); nil where unsupported (Simulator)
      guard DCDevice.current.isSupported else { web?.evaluateJavaScript("window.noodleDeviceToken && window.noodleDeviceToken(null)"); return }
      DCDevice.current.generateToken { data, _ in
        let t = data?.base64EncodedString() ?? ""
        Task { @MainActor in self.web?.evaluateJavaScript("window.noodleDeviceToken && window.noodleDeviceToken(\(t.isEmpty ? "null" : "'\(t)'"))") }
      }
    case "settings":   // the microphone was refused: open Noodle's page in Settings so it can be turned on
      if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
    case "shareFile":   // a video from Share (noodle/SHARE_VIDEO.md): Apple's own share sheet, which lists Save Video; the web one doesn't
      shareFile(d)
    case "rate":   // a happy moment (a song just shared): Apple decides whether the rating prompt shows (at most 3 times a year)
      if let scene = UIApplication.shared.connectedScenes.first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene {
        AppStore.requestReview(in: scene)   // StoreKit, iOS 16+
      }
    default: break
    }
  }
}

extension NativeBridge {
  /* writes the video to the temp folder and opens the share sheet; when it closes, tells the page whether it was shared and where */
  func shareFile(_ d: [String: Any]) {
    guard let b64 = d["b64"] as? String, b64.count < 300_000_000, let data = Data(base64Encoded: b64) else { shared(false, "", failed: true); return }
    var name = ((d["name"] as? String ?? "") as NSString).lastPathComponent.filter { $0.isLetter || $0.isNumber || " -_.()".contains($0) }
    if name.isEmpty || name.hasPrefix(".") { name = "Noodle.mp4" }
    if !name.lowercased().hasSuffix(".mp4") { name += ".mp4" }   // only MP4 videos come here; Photos needs the extension
    let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
    do { try? FileManager.default.removeItem(at: url); try data.write(to: url) } catch { shared(false, "", failed: true); return }
    guard let root = UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.keyWindow }).first?.rootViewController else {
      shared(false, "", failed: true); return
    }
    var top = root
    while let p = top.presentedViewController { top = p }
    let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
    sheet.popoverPresentationController?.sourceView = top.view   // iPad: from the bottom middle
    sheet.popoverPresentationController?.sourceRect = CGRect(x: top.view.bounds.midX, y: top.view.bounds.maxY - 120, width: 1, height: 1)
    /* done = Apple's sheet says the action finished (for Save Video: the video is in Photos); an error = it failed (e.g. no Photos access).
       Cancelled = neither. The web app shows "Video saved to Photos" only when done, and says so when it failed. */
    sheet.completionWithItemsHandler = { [weak self] type, done, _, err in
      let to = NativeBridge.place(type), failed = err != nil
      Task { @MainActor in self?.shared(done && !failed, to, failed: failed) }
    }
    top.present(sheet, animated: true)
  }
  private func shared(_ done: Bool, _ to: String, failed: Bool = false) {
    web?.evaluateJavaScript("window.noodleShared && window.noodleShared(\(done), '\(to)', \(failed))")
  }
  /* where it went, as one plain word from this list (usage stats: which places matter); anything else is "other" */
  nonisolated static func place(_ t: UIActivity.ActivityType?) -> String {
    guard let r = t?.rawValue.lowercased() else { return "" }
    let known: [(String, String)] = [("savetocameraroll", "photos"), ("musically", "tiktok"), ("tiktok", "tiktok"), ("instagram", "instagram"),
      ("youtube", "youtube"), ("capcut", "capcut"), ("lemon", "capcut"), ("whatsapp", "whatsapp"), ("picaboo", "snapchat"), ("facebook", "facebook"),
      ("discord", "discord"), ("telegra", "telegram"), ("airdrop", "airdrop"), ("message", "messages"), ("mail", "mail"), ("clouddocs", "files"),
      ("documentmanager", "files"), ("copytopasteboard", "copy")]
    return known.first(where: { r.contains($0.0) })?.1 ?? "other"
  }
}

/* Send to computer (noodle/DAW.md): the pads' notes go out as MIDI to every MIDI destination the phone can see, so a DAW records them like
   a keyboard. By cable to a Mac: Audio MIDI Setup → MIDI Studio → the iPhone → Enable (Apple's built-in iPhone-to-Mac MIDI, no driver).
   By Bluetooth: the phone shows Apple's Bluetooth MIDI screen and the Mac connects in Audio MIDI Setup. Also a virtual source called
   "Noodle" for apps on the phone. Thread-safe: the timing test sends from its own queue. */
final class MidiOut: @unchecked Sendable {
  static let shared = MidiOut()
  private let lock = NSLock()
  private var client = MIDIClientRef(), port = MIDIPortRef(), source = MIDIEndpointRef(), ready = false
  private var dests: [(MIDIEndpointRef, String)] = []
  var onChange: (@Sendable () -> Void)?
  /* touch-to-send delay of recent notes (ms): how long from the finger landing to the note leaving the phone */
  private var delays: [Double] = []
  func setUp() {   // on the main thread only (the bridge); no lock is held while CoreMIDI works, as its notices can arrive at any time
    lock.lock(); let done = ready; lock.unlock()
    guard !done, client == 0 else { return }
    var c = MIDIClientRef(), o = MIDIPortRef(), src = MIDIEndpointRef()
    guard MIDIClientCreateWithBlock("Noodle" as CFString, &c, { [weak self] _ in self?.refresh(); self?.onChange?() }) == noErr else { return }
    MIDIOutputPortCreate(c, "Noodle out" as CFString, &o)
    MIDISourceCreateWithProtocol(c, "Noodle" as CFString, ._1_0, &src)
    let ds = Self.scan()
    lock.lock(); client = c; port = o; source = src; dests = ds; ready = true; lock.unlock()
  }
  private static func scan() -> [(MIDIEndpointRef, String)] {
    (0..<MIDIGetNumberOfDestinations()).compactMap { i in
      let d = MIDIGetDestination(i); guard d != 0 else { return nil }
      var n: Unmanaged<CFString>?
      MIDIObjectGetStringProperty(d, kMIDIPropertyDisplayName, &n)
      return (d, (n?.takeRetainedValue() as String?) ?? "MIDI")
    }
  }
  func refresh() { let d = Self.scan(); lock.lock(); dests = d; lock.unlock() }
  func names() -> [String] { lock.lock(); defer { lock.unlock() }; return dests.map { $0.1 } }
  /* one MIDI 1.0 message (2 or 3 bytes), sent now */
  func send(_ b: [UInt8]) {
    guard b.count >= 2, b[0] >= 0x80 else { return }
    lock.lock(); let ok = ready, out = port, src = source, ds = dests.map { $0.0 }; lock.unlock()
    guard ok else { return }
    let status = UInt32(b[0]) << 16, d1 = UInt32(b[1] & 0x7f) << 8, d2 = UInt32(b.count > 2 ? b[2] & 0x7f : 0)
    var word: UInt32 = 0x2000_0000 | status | d1 | d2   // a MIDI 1.0 channel message as one Universal MIDI Packet word (group 1)
    var list = MIDIEventList()
    withUnsafeMutablePointer(to: &list) { l in
      let pkt = MIDIEventListInit(l, ._1_0)
      _ = MIDIEventListAdd(l, MemoryLayout<MIDIEventList>.size, pkt, 0, 1, &word)
      for d in ds { MIDISendEventList(out, d, l) }
      MIDIReceivedEventList(src, l)
    }
  }
  func noteDelay(_ ms: Double) { lock.lock(); delays.append(min(1000, max(0, ms))); if delays.count > 200 { delays.removeFirst(delays.count - 200) }; lock.unlock() }
  /* median and worst of the recent delays (ms), and how many */
  func delayStats() -> (Double, Double, Int) {
    lock.lock(); let d = delays.sorted(); lock.unlock()
    guard !d.isEmpty else { return (0, 0, 0) }
    return (d[d.count / 2], d[d.count - 1], d.count)
  }
  /* timing test: 16ths at this tempo on one note, sent from a high-priority queue (the page isn't involved), so the recording in the DAW
     shows how steady the connection itself is */
  private let testQ = DispatchQueue(label: "noodle.midi.test", qos: .userInteractive)
  func test(bpm: Double, bars: Int, note: UInt8) {
    let step = 60 / max(40, min(240, bpm)) / 4, start = DispatchTime.now() + 0.5
    for i in 0..<max(1, min(16, bars)) * 16 {
      let t = start + step * Double(i)
      testQ.asyncAfter(deadline: t) { [weak self] in self?.send([0x90, note, i % 4 == 0 ? 112 : 84]) }
      testQ.asyncAfter(deadline: t + step * 0.5) { [weak self] in self?.send([0x80, note, 0]) }
    }
  }
}

@main
struct NoodleWebApp: App {
  init() { NoodleWebApp.audioSession() }
  /* the app's audio setup. Re-applied each time Noodle comes back to the front or an interruption ends (29 Nov, owner: after switching
     to Chrome and back, drum sounds stuttered and came late; iOS can change the session while the app is away), then the page makes a
     fresh audio context (window.noodleForeground). No background audio (owner, 29 Nov): nothing plays when Noodle isn't in front. */
  static func audioSession() {
    let s = AVAudioSession.sharedInstance()
    try? s.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .allowBluetoothA2DP])
    try? s.setAllowHapticsAndSystemSoundsDuringRecording(true)   // the felt metronome buzzes while the mic records
    try? s.setPreferredIOBufferDuration(0.005)   // the shortest audio buffer iOS allows: sound comes out sooner after a tap (owner: notes sounded late)
    try? s.setActive(true)
  }
  var body: some Scene {
    WindowGroup { NoodleWeb().ignoresSafeArea()   // the page handles the notch and home bar itself (viewport-fit=cover + safe-area insets)
     .onOpenURL { NativeBridge.shared.openLink($0) }   // a song link: remix it
     .background(Color(red: 0.07, green: 0.08, blue: 0.09)) }
  }
}

struct NoodleWeb: UIViewRepresentable {
  func makeCoordinator() -> Coordinator { Coordinator() }
  func makeUIView(context: Context) -> WKWebView {
    let cfg = WKWebViewConfiguration()
    cfg.allowsInlineMediaPlayback = true
    cfg.mediaTypesRequiringUserActionForPlayback = []
    cfg.applicationNameForUserAgent = "NoodleApp/1"          // lets the web app know it runs inside the app
    cfg.setURLSchemeHandler(BundleSchemeHandler(), forURLScheme: "noodle")
    cfg.userContentController.add(ProStore.shared, name: "noodlePro")   // the page asks to buy / restore Noodle Pro
    cfg.userContentController.add(NativeBridge.shared, name: "noodleNative")   // lock-screen controls, haptic taps
    // this build shares videos itself (shareFile), so the page uses it instead of the web share sheet; older builds don't set it
    cfg.userContentController.addUserScript(WKUserScript(source: "window.NOODLE_SHARE = 1", injectionTime: .atDocumentStart, forMainFrameOnly: true))
    #if DEBUG
    // builds run from Xcode: More shows "Test as: Free / Pro", to try both versions without buying, plus other test settings
    cfg.userContentController.addUserScript(WKUserScript(source: "window.NOODLE_DEV = true", injectionTime: .atDocumentStart, forMainFrameOnly: true))
    #else
    // TestFlight builds (owner, 5 Dec): only "Test as: Free / Pro" at the bottom of More. A TestFlight install has a sandbox receipt;
    // an App Store install doesn't, so people who download Noodle never see it.
    if Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt" {
      cfg.userContentController.addUserScript(WKUserScript(source: "window.NOODLE_TESTER = true", injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }
    #endif
    let web = WKWebView(frame: .zero, configuration: cfg)
    web.uiDelegate = context.coordinator
    web.navigationDelegate = context.coordinator
    web.allowsBackForwardNavigationGestures = false
    web.scrollView.contentInsetAdjustmentBehavior = .never
    web.scrollView.bounces = false   // an app, not a page: nothing rubber-bands (the timeline frame stays put)
    web.scrollView.pinchGestureRecognizer?.isEnabled = false   // no pinch zoom: the page also says user-scalable=no in the app
    web.isOpaque = false
    web.backgroundColor = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.07, green: 0.08, blue: 0.09, alpha: 1) : UIColor(red: 0.95, green: 0.95, blue: 0.96, alpha: 1) }   // behind the page while it loads: matches light or dark
    #if DEBUG
    if #available(iOS 16.4, *) { web.isInspectable = true }   // Safari > Develop can inspect it while testing
    #endif
    web.load(URLRequest(url: bundledURL))
    ProStore.shared.web = web; ProStore.shared.start()
    NativeBridge.shared.web = web; NativeBridge.shared.start()
    return web
  }
  func updateUIView(_ web: WKWebView, context: Context) {}

  final class Coordinator: NSObject, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate {
    // microphone: the app already asked once (Info.plist text), so don't ask again inside the page
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo,
                 type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
      // the bundled app only (noodle://); any other page gets the normal question (security review, Nov 2026)
      decisionHandler(origin.`protocol` == "noodle" ? .grant : .prompt)
    }
    // exports: links with a download attribute (WAV, MIDI, video) become downloads, then go to the share sheet
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
      if action.shouldPerformDownload { decisionHandler(.download); return }
      // email, phone, App Store and other app links (Help and contact, Redeem in the App Store) open in their own app, never inside Noodle
      if let u = action.request.url, let sch = u.scheme?.lowercased(), !["http", "https", "noodle", "about", "blob", "data"].contains(sch) {
        UIApplication.shared.open(u); decisionHandler(.cancel); return }
      if let u = action.request.url, action.targetFrame == nil, u.scheme != "noodle" { UIApplication.shared.open(u); decisionHandler(.cancel); return }   // new-window links (Privacy, the App Store) open in Safari, including our own site
      // a link in the page that leaves Noodle's own pages opens in Safari too: only Noodle is ever shown in the app (architecture review, 29 Nov)
      if let u = action.request.url, action.targetFrame?.isMainFrame == true, ["http", "https"].contains(u.scheme?.lowercased() ?? ""), !isNoodleURL(u) {
        UIApplication.shared.open(u); decisionHandler(.cancel); return }
      decisionHandler(.allow)
    }
    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse, decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
      decisionHandler(response.canShowMIMEType ? .allow : .download)
    }
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) { download.delegate = self }
    private var pending: URL?
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
      let name = (suggestedFilename as NSString).lastPathComponent   // the name only: a suggested name can't point outside the temp folder
      let url = FileManager.default.temporaryDirectory.appendingPathComponent(name.isEmpty || name == ".." ? "Noodle" : name)
      try? FileManager.default.removeItem(at: url); pending = url; completionHandler(url)
    }
    func downloadDidFinish(_ download: WKDownload) {
      guard let url = pending else { return }
      DispatchQueue.main.async {
        guard let root = UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.keyWindow }).first?.rootViewController else { return }
        let share = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        share.popoverPresentationController?.sourceView = root.view
        root.present(share, animated: true)
      }
    }
    // if the page can't load: ignore loads that were only cancelled or replaced; if the live site fails, use the bundled copy;
    // otherwise say so, with the error code (so a report can be diagnosed) and a Try again link that reloads the bundled app
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { loadFailed(webView, error) }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { loadFailed(webView, error) }
    private func loadFailed(_ webView: WKWebView, _ error: Error) {
      let e = error as NSError
      if e.domain == NSURLErrorDomain && e.code == NSURLErrorCancelled { return }
      if e.domain == "WebKitErrorDomain" && (e.code == 102 || e.code == 204) { return }   // frame load interrupted (downloads), plug-in handled load
      let failed = (e.userInfo[NSURLErrorFailingURLErrorKey] as? URL) ?? webView.url
      if let sch = failed?.scheme?.lowercased(), !["http", "https", "noodle"].contains(sch) { return }   // a link meant for another app: nothing to reload
      if webRoot != nil && failed?.scheme != "noodle" { webView.load(URLRequest(url: bundledURL)); return }
      let retry = bundledURL.absoluteString
      let msg = "Noodle couldn’t open."
      webView.loadHTMLString("<meta name='viewport' content='width=device-width'><body style='background:#121417;color:#e9ebef;font:17px -apple-system;padding:48px 24px'><h2>Something went wrong</h2><p>\(msg)</p><p><a href='\(retry)' style='color:#ffb547'>Try again</a></p><p style='color:#8a9099;font-size:13px'>\(e.domain) \(e.code)</p></body>", baseURL: nil)
    }
    // after a phone call or Siri, get the audio back
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
  }
}
