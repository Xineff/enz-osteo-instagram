import SwiftData
import SwiftUI

struct HomeView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \WorkoutProgram.order) private var programs: [WorkoutProgram]
    @Query(filter: #Predicate<WorkoutSession> { $0.endedAt == nil }, sort: \WorkoutSession.startedAt, order: .reverse)
    private var openSessions: [WorkoutSession]
    @Query(filter: #Predicate<WorkoutSession> { $0.endedAt != nil }, sort: \WorkoutSession.startedAt, order: .reverse)
    private var finished: [WorkoutSession]

    @State private var activeSession: WorkoutSession?
    @State private var editing: WorkoutProgram?

    private var thisWeek: Int {
        let start = Calendar.current.dateInterval(of: .weekOfYear, for: .now)?.start ?? .now
        return finished.filter { $0.startedAt >= start }.count
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    ScreenTitle(title: "Prêt à forger ?", subtitle: Date.now.formatted(.dateTime.weekday(.wide).day().month(.wide)).capitalized)

                    HStack(spacing: 12) {
                        StatPill(value: "\(thisWeek)", label: "Séances cette semaine")
                        StatPill(value: "\(finished.count)", label: "Séances au total")
                    }

                    if let open = openSessions.first {
                        Button { activeSession = open } label: {
                            Label("Reprendre : \(open.programName)", systemImage: "play.fill")
                        }
                        .buttonStyle(BrandButtonStyle())
                    }

                    HStack {
                        Text("MES PROGRAMMES").font(Brand.display(22))
                        Spacer()
                        Button {
                            let p = WorkoutProgram(name: "NOUVEAU", order: (programs.map(\.order).max() ?? -1) + 1)
                            context.insert(p)
                            editing = p
                        } label: {
                            Image(systemName: "plus.circle.fill").font(.title2)
                        }
                    }
                    .padding(.top, 6)

                    ForEach(programs) { program in
                        ProgramCard(program: program,
                                    onStart: { start(program) },
                                    onEdit: { editing = program })
                    }

                    Button {
                        activeSession = WorkoutService.startEmpty(in: context)
                    } label: {
                        Label("Séance libre", systemImage: "plus")
                    }
                    .buttonStyle(BrandButtonStyle(filled: false))
                }
                .padding()
            }
            .screenBackground()
            .fullScreenCover(item: $activeSession) { session in
                ActiveWorkoutView(session: session)
            }
            .sheet(item: $editing) { program in
                ProgramEditorView(program: program)
            }
        }
    }

    private func start(_ program: WorkoutProgram) {
        if let open = openSessions.first {
            activeSession = open
        } else {
            activeSession = WorkoutService.start(program: program, in: context)
        }
    }
}

private struct ProgramCard: View {
    let program: WorkoutProgram
    let onStart: () -> Void
    let onEdit: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .firstTextBaseline) {
                Text(program.name.uppercased()).font(Brand.display(30)).foregroundStyle(Brand.yellow)
                Spacer()
                Button("Modifier", action: onEdit).font(.subheadline.weight(.semibold)).foregroundStyle(Brand.muted)
            }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(program.sortedItems) { item in
                        VStack(alignment: .leading, spacing: 4) {
                            ExerciseVisual(exercise: item.exercise, animated: false, corner: 10)
                                .frame(width: 96, height: 64)
                            Text(item.exercise?.name ?? "")
                                .font(.caption2.weight(.semibold))
                                .lineLimit(2)
                                .frame(width: 96, alignment: .leading)
                            Text("\(item.targetSets)×\(item.targetReps)")
                                .font(.caption2).foregroundStyle(Brand.muted)
                        }
                    }
                }
            }
            Button(action: onStart) {
                Label("Lancer la séance", systemImage: "bolt.fill")
            }
            .buttonStyle(BrandButtonStyle())
        }
        .card()
    }
}
