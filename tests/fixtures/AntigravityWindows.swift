// Compiled alongside the production navigator with MONKEX_NAV_TEST.
// This module has no paths that access applications, windows, or user data.
import Foundation

final class AXUIElement: NSObject {
    var attrs: [String: Any]
    var children: [AXUIElement]
    init(_ role: String, _ children: [AXUIElement] = [], _ attrs: [String: Any] = [:]) {
        self.attrs = attrs
        self.attrs["AXRole"] = role
        self.children = children
    }
}
final class NSRunningApplication {
    var isActive = false
    var isHidden = true
}

func axAttr(_ e: AXUIElement, _ name: String) -> Any? { e.attrs[name] }
func axText(_ e: AXUIElement, _ name: String) -> String { e.attrs[name] as? String ?? "" }
func axRole(_ e: AXUIElement) -> String { axText(e, "AXRole") }
func axChildren(_ e: AXUIElement) -> [AXUIElement] { e.children }
func axElement(_ e: AXUIElement, _ name: String) -> AXUIElement? { e.attrs[name] as? AXUIElement }
func quotaSnapshot() throws -> [String: Any] { fatalError("unexpected quota access") }

private let scenario = ProcessInfo.processInfo.environment["MONKEX_CASE"]!
private let base = "http://127.0.0.1:57666"
private let target = "/c/bbbbbbbb-0000-0000-0000-000000000002"
private let other = "/c/aaaaaaaa-0000-0000-0000-000000000001"
private let app = AXUIElement("AXApplication")
private let client = NSRunningApplication()
private let primary = AXUIElement("AXWindow")
private let secondary = AXUIElement("AXWindow")

private func document(_ url: String, _ path: String) -> AXUIElement {
    let rows = [
        AXUIElement("AXLink", [], ["AXURL": url + path, "AXDescription": "Same name"]),
        AXUIElement("AXLink", [], ["AXURL": "https://example.org" + other]),
        AXUIElement("AXWebArea", [AXUIElement("AXLink", [], ["AXURL": url + other])])
    ]
    let sidebar = AXUIElement("AXGroup", [AXUIElement("AXOutline", rows)], ["AXDescription": "Sidebar"])
    return AXUIElement("AXWebArea", [sidebar], ["AXTitle": "Antigravity", "AXURL": url + "/"])
}
func appAX() throws -> (NSRunningApplication, AXUIElement) {
    let first = document(base, other)
    let second = document(scenario == "foreign" ? "http://localhost:6000" : base, target)
    if scenario == "landmark" || scenario == "noHome" {
        let portal = second.children[0]
        portal.attrs["AXDescription"] = ""
        portal.attrs["AXSubrole"] = "AXLandmarkNavigation"
        if scenario == "landmark" { portal.children.append(AXUIElement("AXLink", [], ["AXURL": base + "/"])) }
    }
    if scenario == "settings" || scenario == "settingsOnly" {
        first.children.insert(AXUIElement("AXDialog", [], ["AXTitle": "Settings"]), at: 0)
    }
    if scenario == "focused" || scenario == "background" {
        first.attrs["AXURL"] = base + other
        second.attrs["AXURL"] = base + target
        client.isActive = scenario == "focused"
        client.isHidden = false
    }
    if scenario == "selected" {
        first.children = document(base, target).children
        second.attrs["AXURL"] = base + target
    }
    primary.children = [first]
    secondary.children = [second]
    primary.attrs["AXMinimized"] = false
    secondary.attrs["AXMinimized"] = true
    app.attrs["AXMainWindow"] = primary
    app.attrs["AXFocusedWindow"] = primary
    app.attrs["AXWindows"] = scenario == "settingsOnly" ? [primary] : [primary, secondary]
    return (client, app)
}
func raiseWindow(_ window: AXUIElement, _ running: NSRunningApplication) throws {
    precondition(window === secondary, "wrong window")
    window.attrs["AXMinimized"] = scenario == "minimized"
    running.isActive = true
    running.isHidden = false
    app.attrs["AXFocusedWindow"] = secondary
    if scenario == "replaced" { secondary.children = [document(base, other)] }
}
func press(_ element: AXUIElement) throws {
    precondition(scenario != "selected" && scenario != "minimized", "unexpected press")
    precondition(axText(element, "AXURL") == base + target, "wrong destination")
    secondary.children[0].attrs["AXURL"] = base + target
    if scenario == "lostFocus" { app.attrs["AXFocusedWindow"] = primary }
}
