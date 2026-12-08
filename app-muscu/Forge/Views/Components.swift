import SwiftUI

/// Visuel d'un exercice : alterne position de départ / position d'arrivée.
struct ExerciseVisual: View {
    let exercise: Exercise?
    var animated = true
    var corner: CGFloat = 12

    @State private var frame = 0
    private let timer = Timer.publish(every: 1.1, on: .main, in: .common).autoconnect()

    var body: some View {
        let images = exercise?.images ?? []
        Brand.cardHigh
            .overlay {
                if images.isEmpty {
                    Image(systemName: "dumbbell.fill")
                        .font(.system(size: 28, weight: .bold))
                        .foregroundStyle(Brand.yellow)
                } else {
                    Image(uiImage: images[min(frame, images.count - 1)])
                        .resizable()
                        .scaledToFill()
                }
            }
        .clipShape(RoundedRectangle(cornerRadius: corner, style: .continuous))
        .onReceive(timer) { _ in
            guard animated, images.count > 1 else { return }
            withAnimation(.easeInOut(duration: 0.25)) { frame = (frame + 1) % images.count }
        }
    }
}

struct CardBackground: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding(14)
            .background(Brand.card, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }
}

extension View {
    func card() -> some View { modifier(CardBackground()) }

    func screenBackground() -> some View {
        background(Brand.black.ignoresSafeArea())
    }
}

/// Gros bouton jaune, texte noir, typo affiche.
struct BrandButtonStyle: ButtonStyle {
    var filled = true
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(Brand.display(20))
            .textCase(.uppercase)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 16)
            .foregroundStyle(filled ? Color.black : Brand.yellow)
            .background(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .fill(filled ? Brand.yellow : Color.clear)
            )
            .overlay(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .stroke(Brand.yellow, lineWidth: filled ? 0 : 2)
            )
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .opacity(configuration.isPressed ? 0.85 : 1)
    }
}

struct ScreenTitle: View {
    let title: String
    var subtitle: String?
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title.uppercased())
                .font(Brand.display(40))
                .foregroundStyle(.white)
            if let subtitle {
                Text(subtitle).font(.subheadline).foregroundStyle(Brand.muted)
            }
            Rectangle().fill(Brand.yellow).frame(width: 56, height: 5).padding(.top, 4)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct StatPill: View {
    let value: String
    let label: String
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(value).font(Brand.display(26)).foregroundStyle(Brand.yellow)
            Text(label.uppercased()).font(.caption2.weight(.bold)).foregroundStyle(Brand.muted)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .card()
    }
}

struct MuscleTag: View {
    let text: String
    var body: some View {
        Text(text.uppercased())
            .font(.caption2.weight(.heavy))
            .padding(.horizontal, 8)
            .padding(.vertical, 3)
            .foregroundStyle(.black)
            .background(Brand.yellow, in: Capsule())
    }
}
