// Read Antigravity's public accessibility tree. Conversation links stay in the app;
// no browser launch, HTTP, private IPC, or transcript access is used here.
import AppKit
import ApplicationServices
import Foundation

struct BridgeError: Error {
    let code: String
    init(_ code: String) { self.code = code }
}

#if !MONKEX_NAV_TEST
func axAttr(_ e: AXUIElement, _ name: String) -> CFTypeRef? {
    var result: CFTypeRef?
    guard AXUIElementCopyAttributeValue(e, name as CFString, &result) == .success else { return nil }
    return result
}
func axText(_ e: AXUIElement, _ name: String) -> String {
    axAttr(e, name) as? String ?? ""
}
func axRole(_ e: AXUIElement) -> String { axText(e, "AXRole") }
func axChildren(_ e: AXUIElement) -> [AXUIElement] { axAttr(e, "AXChildren") as? [AXUIElement] ?? [] }
func axElement(_ e: AXUIElement, _ name: String) -> AXUIElement? {
    guard let value = axAttr(e, name), CFGetTypeID(value) == AXUIElementGetTypeID() else { return nil }
    return (value as! AXUIElement)
}
func appAX() throws -> (NSRunningApplication, AXUIElement) {
    let matches = NSRunningApplication.runningApplications(withBundleIdentifier: "com.google.antigravity")
        .filter { !$0.isTerminated }
    guard matches.count == 1, let running = matches.first else { throw BridgeError("app_unavailable") }
    // No permission prompt during automatic polling. The user controls System Settings.
    guard AXIsProcessTrusted() else { throw BridgeError("permission_required") }
    let application = AXUIElementCreateApplication(running.processIdentifier)
    AXUIElementSetMessagingTimeout(application, 0.4)
    // Electron's documented assistive-client handshake exposes semantic labels
    // in already-authorized applications. It never requests or changes macOS TCC.
    // https://www.electronjs.org/docs/latest/tutorial/accessibility/
    _ = AXUIElementSetAttributeValue(application, "AXManualAccessibility" as CFString, kCFBooleanTrue)
    return (running, application)
}

private func raiseWindow(_ window: AXUIElement, _ running: NSRunningApplication) throws {
    if running.isHidden { _ = running.unhide() }
    if axAttr(window, "AXMinimized") as? Bool == true {
        guard AXUIElementSetAttributeValue(window, "AXMinimized" as CFString, kCFBooleanFalse) == .success else {
            throw BridgeError("window_not_visible")
        }
    }
    guard running.isActive || running.activate(options: []) else { throw BridgeError("activate_failed") }
    // Only the verified target window is brought forward. The final AX focus
    // check, rather than the return code from AXRaise, confirms the result.
    _ = AXUIElementSetAttributeValue(window, "AXMain" as CFString, kCFBooleanTrue)
    _ = AXUIElementPerformAction(window, kAXRaiseAction as CFString)
}
private func press(_ link: AXUIElement) throws {
    guard AXUIElementPerformAction(link, kAXPressAction as CFString) == .success else {
        throw BridgeError("press_failed")
    }
}
#endif

private func publicURL(_ e: AXUIElement) -> URL? {
    if let url = axAttr(e, "AXURL") as? URL { return url }
    return URL(string: axText(e, "AXURL"))
}
private func onClientOrigin(_ url: URL, _ origin: URL? = nil) -> Bool {
    guard let host = url.host, ["127.0.0.1", "localhost", "::1", "[::1]"].contains(host.lowercased()),
          let scheme = url.scheme, ["http", "https"].contains(scheme),
          let port = url.port, (1...65535).contains(port), url.user == nil, url.password == nil else { return false }
    guard let origin = origin else { return true }
    return host == origin.host && scheme == origin.scheme && url.port == origin.port
}
private func conversationID(_ url: URL) -> String? {
    let parts = url.path.split(separator: "/")
    guard parts.count == 2, parts[0] == "c", let uuid = UUID(uuidString: String(parts[1])),
          String(parts[1]).lowercased() == uuid.uuidString.lowercased() else { return nil }
    return uuid.uuidString.lowercased()
}
private struct Nav {
    let window: AXUIElement
    let origin: URL
    let links: [(String, String, AXUIElement)]
}

private func clientDocument(_ window: AXUIElement) throws -> (AXUIElement, URL) {
    var queue = [(window, 0)], i = 0, candidates: [(AXUIElement, URL)] = []
    while i < queue.count && i < 100 {
        let (e, depth) = queue[i]; i += 1
        if axRole(e) == "AXWebArea" {
            if let url = publicURL(e), onClientOrigin(url),
               ["AXTitle", "AXDescription"].contains(where: {
                   let name = axText(e, $0)
                   return name == "Antigravity" || name.hasSuffix(" - Antigravity")
               }) {
                candidates.append((e, url))
            }
            continue // Embedded web content is never a source of conversations.
        }
        if depth < 8 { queue.append(contentsOf: axChildren(e).prefix(80).map { ($0, depth + 1) }) }
    }
    guard candidates.count == 1, let (web, origin) = candidates.first else { throw BridgeError("client_window_unavailable") }
    return (web, origin)
}

private let sidebarNames = ["Sidebar", "Project sidebar", "Projects sidebar", "Conversation sidebar",
                            "侧边栏", "側邊欄", "项目侧边栏", "專案側邊欄", "对话侧边栏", "對話側邊欄"]
private let containers = ["AXWebArea", "AXGroup", "AXScrollArea", "AXSplitGroup", "AXList",
                          "AXLandmarkNavigation", "AXOutline", "AXRow", "AXListItem"]
private func navigation(_ window: AXUIElement, _ web: AXUIElement, _ origin: URL) throws -> Nav {
    var queue = [(web, 0)], i = 0
    var sidebar: AXUIElement?
    var landmark: AXUIElement?
    while i < queue.count && i < 180 {
        let (e, depth) = queue[i]; i += 1
        let role = axRole(e)
        if depth > 0 && role == "AXWebArea" { continue }
        guard containers.contains(role) || role == "AXDialog" || role == "AXSheet" else { continue }
        let names = [axText(e, "AXDescription"), axText(e, "AXTitle")]
        if ["AXDialog", "AXSheet", "AXGroup"].contains(role) &&
            names.contains(where: { ["Settings", "设置", "設定"].contains($0) }) {
            throw BridgeError("settings_open")
        }
        guard containers.contains(role) else { continue }
        if names.contains(where: sidebarNames.contains) { sidebar = e; continue }
        if role == "AXLandmarkNavigation" || axText(e, "AXSubrole") == "AXLandmarkNavigation" {
            landmark = landmark ?? e
        }
        // Only inspect siblings for a modal after finding the named sidebar.
        if sidebar == nil && depth < 16 {
            queue.append(contentsOf: axChildren(e).prefix(48).map { ($0, depth + 1) })
        }
    }
    guard let sidebar = sidebar ?? landmark else { throw BridgeError("sidebar_unavailable") }
    var links: [(String, String, AXUIElement)] = [], hasHome = false
    queue = [(sidebar, 0)]; i = 0
    while i < queue.count && i < 1500 {
        let (e, depth) = queue[i]; i += 1
        switch axRole(e) {
        case "AXLink":
            if let url = publicURL(e), onClientOrigin(url, origin) {
                if url.path == "/" && url.query == nil { hasHome = true }
                if let id = conversationID(url) {
                    let label = [axText(e, "AXDescription"), axText(e, "AXTitle")].first { !$0.isEmpty } ?? ""
                    links.append((id, String(label.prefix(190)), e))
                }
            }
        case "AXWebArea", "AXButton", "AXPopUpButton", "AXStaticText", "AXImage",
             "AXTextArea", "AXTextField", "AXDialog", "AXSheet": break
        default:
            if depth < 22 { queue.append(contentsOf: axChildren(e).prefix(256).map { ($0, depth + 1) }) }
        }
    }
    // A named sidebar plus a live, same-origin conversation link is also a
    // positive identity: some layouts represent Home with a button.
    guard hasHome || (!links.isEmpty && [axText(sidebar, "AXDescription"), axText(sidebar, "AXTitle")]
        .contains(where: sidebarNames.contains)) else { throw BridgeError("sidebar_layout_changed") }
    return Nav(window: window, origin: origin, links: links)
}

private func navigations(_ app: AXUIElement) throws -> [Nav] {
    let preferred = ["AXFocusedWindow", "AXMainWindow"].compactMap { axElement(app, $0) }
    let windows = axAttr(app, "AXWindows") as? [AXUIElement] ?? []
    var unique: [AXUIElement] = []
    for window in preferred + windows.prefix(8) where !unique.contains(where: { CFEqual($0, window) }) {
        unique.append(window)
    }
    guard !unique.isEmpty else { throw BridgeError("window_unavailable") }
    var found: [Nav] = [], failure = BridgeError("client_window_unavailable")
    var origin: URL?
    for window in unique {
        guard let (web, url) = try? clientDocument(window) else { continue }
        // A distinct local server may belong to another profile. Keep the
        // entire result within one application process and one client origin.
        guard onClientOrigin(url, origin) else { throw BridgeError("window_ambiguous") }
        origin = url
        do { found.append(try navigation(window, web, url)) }
        catch let error as BridgeError {
            if failure.code != "settings_open" { failure = error }
        }
    }
    guard !found.isEmpty else { throw failure }
    return found
}

private func foreground(_ nav: Nav, _ app: AXUIElement, _ running: NSRunningApplication) -> Bool {
    guard running.isActive, !running.isHidden, axAttr(nav.window, "AXMinimized") as? Bool == false,
          let focused = axElement(app, "AXFocusedWindow") ?? axElement(app, "AXMainWindow"),
          CFEqual(focused, nav.window) else { return false }
    return true
}

private func open(_ id: String, _ nav: Nav, _ app: AXUIElement, _ running: NSRunningApplication) throws {
    try raiseWindow(nav.window, running)
    let ready = ProcessInfo.processInfo.systemUptime + 1.25
    while !foreground(nav, app, running) {
        guard ProcessInfo.processInfo.systemUptime < ready else { throw BridgeError("window_not_visible") }
        RunLoop.current.run(until: Date().addingTimeInterval(0.05))
    }
    // Restoring a minimized window can replace its renderer. Reacquire the
    // exact UUID in that window and revalidate the current origin before use.
    let (web, url) = try clientDocument(nav.window)
    guard onClientOrigin(url, nav.origin) else { throw BridgeError("target_unavailable") }
    let live = try navigation(nav.window, web, url)
    guard let match = live.links.first(where: { $0.0 == id }),
          let href = publicURL(match.2), onClientOrigin(href, nav.origin),
          conversationID(href) == id else { throw BridgeError("target_unavailable") }
    guard foreground(nav, app, running) else { throw BridgeError("window_not_visible") }
    if conversationID(url) != id { try press(match.2) }
    let end = ProcessInfo.processInfo.systemUptime + 2.5
    repeat {
        if foreground(nav, app, running), let (_, current) = try? clientDocument(nav.window),
           onClientOrigin(current, nav.origin), conversationID(current) == id { return }
        RunLoop.current.run(until: Date().addingTimeInterval(0.08))
    } while ProcessInfo.processInfo.systemUptime < end
    throw BridgeError("target_unconfirmed")
}

private func run() throws -> [String: Any] {
    let args = Array(CommandLine.arguments.dropFirst())
    if args == ["quota"] { return try quotaSnapshot() }
    let target: UUID?
    if args == ["list"] {
        target = nil
    } else if args.count == 2, args[0] == "open", let uuid = UUID(uuidString: args[1]) {
        target = uuid
    } else {
        throw BridgeError("invalid_target")
    }
    let (running, app) = try appAX()
    let candidates = try navigations(app)
    guard let target else {
        var seen = Set<String>(), rows: [[String: Any]] = []
        let focusedID = candidates.first(where: { foreground($0, app, running) })
            .flatMap { conversationID($0.origin) }
        for nav in candidates {
            for (id, title, _) in nav.links where seen.insert(id).inserted {
                rows.append(["id": id, "title": title, "focused": focusedID == id])
                if rows.count == 512 { break }
            }
            if rows.count == 512 { break }
        }
        return ["ok": true, "rows": rows]
    }
    let id = target.uuidString.lowercased()
    let matches = candidates.filter { $0.links.contains { $0.0 == id } }
    guard let nav = matches.first(where: { conversationID($0.origin) == id }) ?? matches.first else {
        throw BridgeError("target_unavailable")
    }
    try open(id, nav, app, running)
    return ["ok": true, "id": id, "verified": true]
}

let output: [String: Any]
do { output = try run() }
catch let e as BridgeError { output = ["ok": false, "code": e.code] }
catch { output = ["ok": false, "code": "unavailable"] }
if let bytes = try? JSONSerialization.data(withJSONObject: output) { FileHandle.standardOutput.write(bytes) }
