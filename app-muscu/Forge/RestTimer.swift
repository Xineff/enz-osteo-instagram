import ActivityKit
import Foundation
import Observation
import UIKit
import UserNotifications

/// Chrono de repos : compte à rebours dans l'appli, sur l'écran verrouillé
/// (Live Activity / Dynamic Island) et notification sonore à la fin.
@MainActor
@Observable
final class RestTimer {
    static let shared = RestTimer()

    private(set) var startDate: Date?
    private(set) var endDate: Date?
    private(set) var exerciseName = ""
    private(set) var nextSet = ""
    /// Mis à jour 4 fois par seconde pour l'affichage dans l'appli.
    private(set) var now = Date()

    private var ticker: Timer?
    private var activity: Activity<RestTimerAttributes>?
    private static let notificationID = "forge.rest.done"

    var isRunning: Bool { endDate != nil }
    var remaining: TimeInterval { max(0, (endDate ?? now).timeIntervalSince(now)) }
    var progress: Double {
        guard let s = startDate, let e = endDate, e > s else { return 0 }
        return min(1, max(0, now.timeIntervalSince(s) / e.timeIntervalSince(s)))
    }

    private init() {}

    static func requestPermission() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { _, _ in }
    }

    func start(seconds: Int, exerciseName: String, nextSet: String, sessionName: String) {
        let start = Date()
        startDate = start
        endDate = start.addingTimeInterval(TimeInterval(max(seconds, 1)))
        self.exerciseName = exerciseName
        self.nextSet = nextSet
        now = start
        startTicker()
        scheduleNotification()
        Task { await showLiveActivity(sessionName: sessionName) }
    }

    func add(_ seconds: Int) {
        guard let end = endDate, let start = startDate else { return }
        let newEnd = end.addingTimeInterval(TimeInterval(seconds))
        guard newEnd > Date() else { skip(); return }
        endDate = newEnd
        if newEnd < start { startDate = Date() }
        scheduleNotification()
        Task { await updateLiveActivity() }
    }

    func skip() {
        finish(playFeedback: false)
    }

    /// Appelé au retour dans l'appli : nettoie si le repos s'est terminé en arrière-plan.
    func resync() {
        now = Date()
        if let end = endDate, end <= now {
            finish(playFeedback: false)
        } else if endDate == nil && activity == nil {
            Task { await Self.endAllActivities() }
        }
    }

    // MARK: - Interne

    private func startTicker() {
        ticker?.invalidate()
        ticker = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.tick() }
        }
    }

    private func tick() {
        now = Date()
        if let end = endDate, now >= end { finish(playFeedback: true) }
    }

    private func finish(playFeedback: Bool) {
        ticker?.invalidate()
        ticker = nil
        startDate = nil
        endDate = nil
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: [Self.notificationID])
        if playFeedback {
            UINotificationFeedbackGenerator().notificationOccurred(.success)
        }
        if let current = activity {
            activity = nil
            Task { await current.end(nil, dismissalPolicy: .immediate) }
        }
    }

    private func scheduleNotification() {
        guard let end = endDate else { return }
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: [Self.notificationID])
        let content = UNMutableNotificationContent()
        content.title = "Repos terminé 💪"
        content.body = nextSet.isEmpty ? "C'est reparti !" : "\(exerciseName) — \(nextSet)"
        content.sound = .default
        content.interruptionLevel = .timeSensitive
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(1, end.timeIntervalSinceNow), repeats: false)
        center.add(UNNotificationRequest(identifier: Self.notificationID, content: content, trigger: trigger))
    }

    private var contentState: RestTimerAttributes.ContentState? {
        guard let s = startDate, let e = endDate else { return nil }
        return .init(startDate: s, endDate: e, exerciseName: exerciseName, nextSet: nextSet)
    }

    private func showLiveActivity(sessionName: String) async {
        guard ActivityAuthorizationInfo().areActivitiesEnabled, let state = contentState else { return }
        let content = ActivityContent(state: state, staleDate: state.endDate)
        if let current = activity, current.activityState == .active {
            await current.update(content)
            return
        }
        activity = try? Activity.request(
            attributes: RestTimerAttributes(sessionName: sessionName),
            content: content,
            pushType: nil
        )
    }

    private func updateLiveActivity() async {
        guard let state = contentState, let activity else { return }
        await activity.update(ActivityContent(state: state, staleDate: state.endDate))
    }

    private static func endAllActivities() async {
        for a in Activity<RestTimerAttributes>.activities {
            await a.end(nil, dismissalPolicy: .immediate)
        }
    }
}
