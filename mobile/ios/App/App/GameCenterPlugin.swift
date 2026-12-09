import Foundation
import UIKit
import Capacitor
import GameKit

/// Soy ve Beton: Game Center başarımları ve servet sıralaması (yerel eklenti)
@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin, GKGameCenterControllerDelegate {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "report", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "score", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise)
    ]

    @objc func signIn(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let lp = GKLocalPlayer.local
            if lp.isAuthenticated { call.resolve(["ok": true]); return }
            var done = false
            lp.authenticateHandler = { [weak self] vc, _ in
                if let vc = vc {
                    self?.bridge?.viewController?.present(vc, animated: true)
                    return
                }
                if !done { done = true; call.resolve(["ok": GKLocalPlayer.local.isAuthenticated]) }
            }
        }
    }

    @objc func report(_ call: CAPPluginCall) {
        guard GKLocalPlayer.local.isAuthenticated else { call.resolve(["ok": false]); return }
        let ids = (call.getArray("ids") as? [String]) ?? []
        if ids.isEmpty { call.resolve(["ok": true]); return }
        let list = ids.map { id -> GKAchievement in
            let a = GKAchievement(identifier: id)
            a.percentComplete = 100
            a.showsCompletionBanner = true
            return a
        }
        GKAchievement.report(list) { err in call.resolve(["ok": err == nil]) }
    }

    @objc func score(_ call: CAPPluginCall) {
        guard GKLocalPlayer.local.isAuthenticated, let id = call.getString("id") else { call.resolve(["ok": false]); return }
        let v = call.getInt("value") ?? 0
        GKLeaderboard.submitScore(v, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [id]) { err in
            call.resolve(["ok": err == nil])
        }
    }

    @objc func show(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else { call.resolve(["ok": false]); return }
            let vc = GKGameCenterViewController(state: .dashboard)
            vc.gameCenterDelegate = self
            self.bridge?.viewController?.present(vc, animated: true)
            call.resolve(["ok": true])
        }
    }

    public func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true)
    }
}

/// Yerel eklentiyi köprüye kaydeden ana görünüm denetleyicisi
class SBViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(GameCenterPlugin())
    }
}
