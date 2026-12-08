import Foundation
import SwiftData

/// Remplit la base au premier lancement : exercices + 3 programmes de départ (modifiables).
enum Seeder {
    @MainActor
    static func seedIfNeeded(_ context: ModelContext) {
        let existing = (try? context.fetch(FetchDescriptor<Exercise>())) ?? []
        var byKey = Dictionary(uniqueKeysWithValues: existing.map { ($0.key, $0) })

        for entry in ExerciseCatalog.entries where byKey[entry.key] == nil {
            let ex = Exercise(key: entry.key, name: entry.name, muscle: entry.muscle, equipment: entry.equipment, defaultRest: entry.rest)
            context.insert(ex)
            byKey[entry.key] = ex
        }

        let programCount = (try? context.fetchCount(FetchDescriptor<WorkoutProgram>())) ?? 0
        if programCount == 0 && !UserDefaults.standard.bool(forKey: "programsSeeded") {
            let templates: [(String, [(String, Int, Int)])] = [
                ("PUSH", [
                    ("Barbell_Bench_Press_-_Medium_Grip", 4, 8),
                    ("Incline_Dumbbell_Press", 3, 10),
                    ("Standing_Military_Press", 3, 8),
                    ("Side_Lateral_Raise", 3, 15),
                    ("Triceps_Pushdown", 3, 12),
                ]),
                ("PULL", [
                    ("Pullups", 4, 8),
                    ("Bent_Over_Barbell_Row", 4, 8),
                    ("Seated_Cable_Rows", 3, 12),
                    ("Face_Pull", 3, 15),
                    ("Barbell_Curl", 3, 10),
                ]),
                ("JAMBES", [
                    ("Barbell_Squat", 4, 6),
                    ("Romanian_Deadlift", 3, 10),
                    ("Leg_Press", 3, 12),
                    ("Lying_Leg_Curls", 3, 12),
                    ("Standing_Calf_Raises", 4, 15),
                ]),
            ]
            for (i, t) in templates.enumerated() {
                let p = WorkoutProgram(name: t.0, order: i)
                context.insert(p)
                for (j, item) in t.1.enumerated() {
                    guard let ex = byKey[item.0] else { continue }
                    let pi = ProgramItem(order: j, exercise: ex, targetSets: item.1, targetReps: item.2, restSeconds: ex.defaultRest)
                    pi.program = p
                    context.insert(pi)
                }
            }
            UserDefaults.standard.set(true, forKey: "programsSeeded")
        }
        try? context.save()
    }
}
