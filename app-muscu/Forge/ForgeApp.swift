import SwiftData
import SwiftUI
import UserNotifications

@main
struct ForgeApp: App {
    @Environment(\.scenePhase) private var scenePhase
    private static let notificationDelegate = NotificationDelegate()

    init() {
        UNUserNotificationCenter.current().delegate = Self.notificationDelegate
        let tabBar = UITabBarAppearance()
        tabBar.configureWithOpaqueBackground()
        tabBar.backgroundColor = UIColor(Brand.black)
        UITabBar.appearance().standardAppearance = tabBar
        UITabBar.appearance().scrollEdgeAppearance = tabBar
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .preferredColorScheme(.dark)
                .tint(Brand.yellow)
        }
        .modelContainer(for: [Exercise.self, WorkoutProgram.self, ProgramItem.self, WorkoutSession.self, SessionExercise.self, SetLog.self])
        .onChange(of: scenePhase) { _, phase in
            if phase == .active { RestTimer.shared.resync() }
        }
    }
}

/// Affiche la notification « repos terminé » même quand l'appli est ouverte.
final class NotificationDelegate: NSObject, UNUserNotificationCenterDelegate {
    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        [.banner, .sound]
    }
}
