import Foundation
import SwiftData

@MainActor
enum WorkoutService {
    /// Dernières séries réalisées pour un exercice (séance terminée la plus récente).
    static func lastSets(for exercise: Exercise, in context: ModelContext, excluding session: WorkoutSession? = nil) -> [SetLog] {
        var d = FetchDescriptor<WorkoutSession>(sortBy: [SortDescriptor(\.startedAt, order: .reverse)])
        d.fetchLimit = 200
        let sessions = (try? context.fetch(d)) ?? []
        for s in sessions where s.persistentModelID != session?.persistentModelID {
            for e in s.exercises where e.exercise?.persistentModelID == exercise.persistentModelID {
                let done = e.doneSets
                if !done.isEmpty { return done }
            }
        }
        return []
    }

    static func summary(_ sets: [SetLog]) -> String {
        guard !sets.isEmpty else { return "Première fois" }
        return sets.map { "\(Fmt.kg($0.weight))×\($0.reps)" }.joined(separator: "  ")
    }

    /// Crée une séance à partir d'un programme, pré-remplie avec les charges de la dernière fois.
    static func start(program: WorkoutProgram, in context: ModelContext) -> WorkoutSession {
        let session = WorkoutSession(programName: program.name)
        context.insert(session)
        for item in program.sortedItems {
            guard let ex = item.exercise else { continue }
            let se = SessionExercise(order: item.order, exercise: ex, restSeconds: item.restSeconds)
            se.session = session
            context.insert(se)
            let previous = lastSets(for: ex, in: context, excluding: session)
            for i in 0..<max(item.targetSets, 1) {
                let p = previous.indices.contains(i) ? previous[i] : previous.last
                let set = SetLog(order: i, reps: p?.reps ?? item.targetReps, weight: p?.weight ?? 0)
                set.sessionExercise = se
                context.insert(set)
            }
        }
        try? context.save()
        return session
    }

    static func startEmpty(in context: ModelContext) -> WorkoutSession {
        let session = WorkoutSession(programName: "SÉANCE LIBRE")
        context.insert(session)
        try? context.save()
        return session
    }

    static func add(exercise: Exercise, to session: WorkoutSession, in context: ModelContext) {
        let order = (session.exercises.map(\.order).max() ?? -1) + 1
        let se = SessionExercise(order: order, exercise: exercise, restSeconds: exercise.defaultRest)
        se.session = session
        context.insert(se)
        let previous = lastSets(for: exercise, in: context, excluding: session)
        for i in 0..<max(previous.count, 3) {
            let p = previous.indices.contains(i) ? previous[i] : previous.last
            let set = SetLog(order: i, reps: p?.reps ?? 10, weight: p?.weight ?? 0)
            set.sessionExercise = se
            context.insert(set)
        }
        try? context.save()
    }

    static func addSet(to se: SessionExercise, in context: ModelContext) {
        let last = se.sortedSets.last
        let set = SetLog(order: (last?.order ?? -1) + 1, reps: last?.reps ?? 10, weight: last?.weight ?? 0)
        set.sessionExercise = se
        context.insert(set)
        try? context.save()
    }

    /// Export CSV de tout l'historique (ouvrable dans Numbers / Excel).
    static func csv(in context: ModelContext) -> URL? {
        let d = FetchDescriptor<WorkoutSession>(sortBy: [SortDescriptor(\.startedAt)])
        let sessions = (try? context.fetch(d)) ?? []
        let df = DateFormatter()
        df.dateFormat = "yyyy-MM-dd HH:mm"
        var lines = ["date;seance;exercice;serie;poids_kg;reps"]
        for s in sessions {
            for e in s.sortedExercises {
                for (i, set) in e.doneSets.enumerated() {
                    let name = (e.exercise?.name ?? "?").replacingOccurrences(of: ";", with: ",")
                    lines.append("\(df.string(from: s.startedAt));\(s.programName);\(name);\(i + 1);\(Fmt.kg(set.weight));\(set.reps)")
                }
            }
        }
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("forge-historique.csv")
        do {
            try lines.joined(separator: "\n").write(to: url, atomically: true, encoding: .utf8)
            return url
        } catch {
            return nil
        }
    }
}
