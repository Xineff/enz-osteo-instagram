import SwiftData
import SwiftUI

struct RootView: View {
    @Environment(\.modelContext) private var context
    @State private var tab = 0

    var body: some View {
        TabView(selection: $tab) {
            HomeView()
                .tabItem { Label("Séance", systemImage: "bolt.fill") }
                .tag(0)
            HistoryView()
                .tabItem { Label("Historique", systemImage: "calendar") }
                .tag(1)
            StatsView()
                .tabItem { Label("Progrès", systemImage: "chart.line.uptrend.xyaxis") }
                .tag(2)
            ExerciseLibraryView()
                .tabItem { Label("Exercices", systemImage: "dumbbell.fill") }
                .tag(3)
        }
        .task {
            Seeder.seedIfNeeded(context)
            RestTimer.requestPermission()
            RestTimer.shared.resync()
        }
    }
}
