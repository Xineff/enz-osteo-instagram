import Foundation
import SwiftData
import UIKit

@Model
final class Exercise {
    @Attribute(.unique) var key: String
    var name: String
    var muscle: String
    var equipment: String
    var defaultRest: Int
    var isCustom: Bool
    @Attribute(.externalStorage) var customImage: Data?

    init(key: String, name: String, muscle: String, equipment: String, defaultRest: Int, isCustom: Bool = false, customImage: Data? = nil) {
        self.key = key
        self.name = name
        self.muscle = muscle
        self.equipment = equipment
        self.defaultRest = defaultRest
        self.isCustom = isCustom
        self.customImage = customImage
    }

    /// Images de l'exercice (position de départ, position d'arrivée).
    var images: [UIImage] {
        if let data = customImage, let img = UIImage(data: data) { return [img] }
        return (0...1).compactMap { i in
            guard let path = Bundle.main.path(forResource: "\(key)_\(i)", ofType: "jpg") else { return nil }
            return UIImage(contentsOfFile: path)
        }
    }
}

@Model
final class WorkoutProgram {
    var name: String
    var order: Int
    @Relationship(deleteRule: .cascade, inverse: \ProgramItem.program) var items: [ProgramItem] = []

    init(name: String, order: Int) {
        self.name = name
        self.order = order
    }

    var sortedItems: [ProgramItem] { items.sorted { $0.order < $1.order } }
}

@Model
final class ProgramItem {
    var order: Int
    var targetSets: Int
    var targetReps: Int
    var restSeconds: Int
    var exercise: Exercise?
    var program: WorkoutProgram?

    init(order: Int, exercise: Exercise, targetSets: Int, targetReps: Int, restSeconds: Int) {
        self.order = order
        self.exercise = exercise
        self.targetSets = targetSets
        self.targetReps = targetReps
        self.restSeconds = restSeconds
    }
}

@Model
final class WorkoutSession {
    var startedAt: Date
    var endedAt: Date?
    var programName: String
    @Relationship(deleteRule: .cascade, inverse: \SessionExercise.session) var exercises: [SessionExercise] = []

    init(programName: String, startedAt: Date = .now) {
        self.programName = programName
        self.startedAt = startedAt
    }

    var sortedExercises: [SessionExercise] { exercises.sorted { $0.order < $1.order } }
    var doneSets: [SetLog] { exercises.flatMap { $0.sets.filter(\.done) } }
    var volume: Double { doneSets.reduce(0) { $0 + $1.weight * Double($1.reps) } }
    var duration: TimeInterval { (endedAt ?? .now).timeIntervalSince(startedAt) }
}

@Model
final class SessionExercise {
    var order: Int
    var restSeconds: Int
    var exercise: Exercise?
    var session: WorkoutSession?
    @Relationship(deleteRule: .cascade, inverse: \SetLog.sessionExercise) var sets: [SetLog] = []

    init(order: Int, exercise: Exercise, restSeconds: Int) {
        self.order = order
        self.exercise = exercise
        self.restSeconds = restSeconds
    }

    var sortedSets: [SetLog] { sets.sorted { $0.order < $1.order } }
    var doneSets: [SetLog] { sortedSets.filter(\.done) }
}

@Model
final class SetLog {
    var order: Int
    var reps: Int
    var weight: Double
    var done: Bool
    var completedAt: Date?
    var sessionExercise: SessionExercise?

    init(order: Int, reps: Int, weight: Double) {
        self.order = order
        self.reps = reps
        self.weight = weight
        self.done = false
    }

    /// Estimation du max sur 1 répétition (formule d'Epley).
    var estimatedOneRepMax: Double {
        reps <= 1 ? weight : weight * (1 + Double(reps) / 30)
    }
}

// MARK: - Formatage

enum Fmt {
    static func kg(_ v: Double) -> String {
        v.truncatingRemainder(dividingBy: 1) == 0 ? "\(Int(v))" : String(format: "%.1f", v).replacingOccurrences(of: ".", with: ",")
    }

    static func duration(_ t: TimeInterval) -> String {
        let m = Int(t) / 60
        return m >= 60 ? "\(m / 60) h \(String(format: "%02d", m % 60))" : "\(m) min"
    }

    static func clock(_ t: TimeInterval) -> String {
        let s = max(0, Int(t.rounded(.up)))
        return String(format: "%d:%02d", s / 60, s % 60)
    }

    static func tonnes(_ kg: Double) -> String {
        kg >= 1000 ? String(format: "%.1f t", kg / 1000).replacingOccurrences(of: ".", with: ",") : "\(Int(kg)) kg"
    }
}
