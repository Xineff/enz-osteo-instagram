import ActivityKit
import SwiftUI

/// Données partagées entre l'appli et l'écran verrouillé (Live Activity).
struct RestTimerAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        var startDate: Date
        var endDate: Date
        var exerciseName: String
        var nextSet: String
    }
    var sessionName: String
}

enum Brand {
    static let yellow = Color(red: 1.0, green: 0.82, blue: 0.0)
    static let black = Color(red: 0.04, green: 0.04, blue: 0.04)
    static let card = Color(red: 0.11, green: 0.11, blue: 0.11)
    static let cardHigh = Color(red: 0.17, green: 0.17, blue: 0.17)
    static let muted = Color(white: 0.6)

    /// Titres façon affiche de salle : très gras, condensé, italique.
    static func display(_ size: CGFloat) -> Font {
        .system(size: size, weight: .black).width(.condensed).italic()
    }
}
