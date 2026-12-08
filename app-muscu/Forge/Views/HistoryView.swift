import SwiftData
import SwiftUI

struct HistoryView: View {
    @Environment(\.modelContext) private var context
    @Query(filter: #Predicate<WorkoutSession> { $0.endedAt != nil }, sort: \WorkoutSession.startedAt, order: .reverse)
    private var sessions: [WorkoutSession]
    @State private var exportURL: URL?

    var body: some View {
        NavigationStack {
            List {
                if sessions.isEmpty {
                    Text("Aucune séance enregistrée pour l'instant. Lancez votre première séance depuis l'onglet Séance.")
                        .foregroundStyle(Brand.muted)
                        .listRowBackground(Brand.card)
                }
                ForEach(sessions) { s in
                    NavigationLink { SessionDetailView(session: s) } label: { row(s) }
                        .listRowBackground(Brand.card)
                }
                .onDelete { offsets in
                    for i in offsets { context.delete(sessions[i]) }
                    try? context.save()
                }
            }
            .scrollContentBackground(.hidden)
            .screenBackground()
            .navigationTitle("Historique")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    if let exportURL {
                        ShareLink(item: exportURL) { Label("Exporter", systemImage: "square.and.arrow.up") }
                    }
                }
            }
            .onAppear { exportURL = WorkoutService.csv(in: context) }
        }
    }

    private func row(_ s: WorkoutSession) -> some View {
        HStack(spacing: 14) {
            VStack(spacing: 0) {
                Text(s.startedAt.formatted(.dateTime.day())).font(Brand.display(28)).foregroundStyle(Brand.yellow)
                Text(s.startedAt.formatted(.dateTime.month(.abbreviated)).uppercased()).font(.caption2.weight(.heavy))
            }
            .frame(width: 48)
            VStack(alignment: .leading, spacing: 3) {
                Text(s.programName.uppercased()).font(Brand.display(20))
                Text("\(Fmt.duration(s.duration)) · \(s.doneSets.count) séries · \(Fmt.tonnes(s.volume))")
                    .font(.caption).foregroundStyle(Brand.muted)
            }
        }
        .padding(.vertical, 4)
    }
}

struct SessionDetailView: View {
    let session: WorkoutSession

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                ScreenTitle(title: session.programName,
                            subtitle: session.startedAt.formatted(date: .complete, time: .shortened))
                HStack(spacing: 12) {
                    StatPill(value: Fmt.duration(session.duration), label: "Durée")
                    StatPill(value: "\(session.doneSets.count)", label: "Séries")
                    StatPill(value: Fmt.tonnes(session.volume), label: "Volume")
                }
                ForEach(session.sortedExercises) { se in
                    VStack(alignment: .leading, spacing: 8) {
                        HStack(spacing: 12) {
                            ExerciseVisual(exercise: se.exercise, animated: false, corner: 8)
                                .frame(width: 64, height: 46)
                            Text(se.exercise?.name ?? "").font(Brand.display(18))
                        }
                        ForEach(Array(se.doneSets.enumerated()), id: \.offset) { i, set in
                            HStack {
                                Text("Série \(i + 1)").foregroundStyle(Brand.muted)
                                Spacer()
                                Text("\(Fmt.kg(set.weight)) kg × \(set.reps)").font(.body.weight(.bold).monospacedDigit())
                            }
                            .font(.subheadline)
                        }
                    }
                    .card()
                }
            }
            .padding()
        }
        .screenBackground()
        .navigationBarTitleDisplayMode(.inline)
    }
}
