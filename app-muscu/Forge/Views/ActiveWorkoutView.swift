import SwiftData
import SwiftUI

struct ActiveWorkoutView: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @Bindable var session: WorkoutSession

    @State private var timer = RestTimer.shared
    @State private var showPicker = false
    @State private var confirmEnd = false
    @State private var showVisual: Exercise?

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 14) {
                    header
                    ForEach(session.sortedExercises) { se in
                        ExerciseBlock(se: se,
                                      onSetDone: { set in setCompleted(set, in: se) },
                                      onShowVisual: { showVisual = se.exercise })
                    }
                    Button { showPicker = true } label: {
                        Label("Ajouter un exercice", systemImage: "plus")
                    }
                    .buttonStyle(BrandButtonStyle(filled: false))
                    Color.clear.frame(height: timer.isRunning ? 150 : 20)
                }
                .padding()
            }
            .scrollDismissesKeyboard(.interactively)
            .screenBackground()
            .overlay(alignment: .bottom) {
                if timer.isRunning {
                    RestBanner(timer: timer)
                        .padding(.horizontal)
                        .padding(.bottom, 8)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                }
            }
            .animation(.spring(duration: 0.35), value: timer.isRunning)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Réduire") { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Terminer") { confirmEnd = true }
                        .font(.headline)
                }
                ToolbarItemGroup(placement: .keyboard) {
                    Spacer()
                    Button("OK") { hideKeyboard() }
                }
            }
            .confirmationDialog("Terminer la séance ?", isPresented: $confirmEnd, titleVisibility: .visible) {
                Button("Enregistrer la séance") { finish() }
                Button("Supprimer la séance", role: .destructive) { discard() }
                Button("Continuer", role: .cancel) {}
            }
            .sheet(isPresented: $showPicker) {
                ExercisePickerView { ex in
                    WorkoutService.add(exercise: ex, to: session, in: context)
                }
            }
            .sheet(item: $showVisual) { ex in
                NavigationStack { ExerciseDetailView(exercise: ex) }
                    .presentationDetents([.large])
            }
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(session.programName.uppercased())
                .font(Brand.display(40))
            HStack(spacing: 16) {
                Label {
                    Text(session.startedAt, style: .timer).monospacedDigit()
                } icon: { Image(systemName: "stopwatch") }
                Label("\(session.doneSets.count) séries", systemImage: "checkmark.circle")
                Label(Fmt.tonnes(session.volume), systemImage: "scalemass")
            }
            .font(.subheadline.weight(.semibold))
            .foregroundStyle(Brand.muted)
            Rectangle().fill(Brand.yellow).frame(width: 56, height: 5)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func setCompleted(_ set: SetLog, in se: SessionExercise) {
        hideKeyboard()
        try? context.save()
        UIImpactFeedbackGenerator(style: .medium).impactOccurred()

        // Prochaine série à faire : dans le même exercice, sinon le suivant.
        let remainingHere = se.sortedSets.filter { !$0.done }
        let name = se.exercise?.name ?? ""
        var next = ""
        var nextName = name
        if let n = remainingHere.first {
            next = "Série \(n.order + 1) : \(Fmt.kg(n.weight)) kg × \(n.reps)"
        } else if let nextEx = session.sortedExercises.first(where: { other in other.order > se.order && other.sets.contains(where: { !$0.done }) }),
                  let n = nextEx.sortedSets.first(where: { !$0.done }) {
            nextName = nextEx.exercise?.name ?? ""
            next = "Ensuite : \(Fmt.kg(n.weight)) kg × \(n.reps)"
        } else {
            return // tout est fait : pas de repos
        }
        timer.start(seconds: se.restSeconds, exerciseName: nextName, nextSet: next, sessionName: session.programName)
    }

    private func finish() {
        // On retire les séries non validées pour garder un historique propre.
        for se in session.exercises {
            for s in se.sets where !s.done { context.delete(s) }
        }
        for se in session.exercises where se.sets.allSatisfy({ !$0.done }) {
            context.delete(se)
        }
        session.endedAt = .now
        try? context.save()
        timer.skip()
        dismiss()
    }

    private func discard() {
        context.delete(session)
        try? context.save()
        timer.skip()
        dismiss()
    }
}

func hideKeyboard() {
    UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
}

// MARK: - Bloc exercice

private struct ExerciseBlock: View {
    @Environment(\.modelContext) private var context
    @Bindable var se: SessionExercise
    let onSetDone: (SetLog) -> Void
    let onShowVisual: () -> Void

    @State private var previous = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top, spacing: 12) {
                Button(action: onShowVisual) {
                    ExerciseVisual(exercise: se.exercise)
                        .frame(width: 92, height: 68)
                }
                VStack(alignment: .leading, spacing: 4) {
                    Text(se.exercise?.name ?? "Exercice")
                        .font(Brand.display(20))
                        .lineLimit(2)
                    if let m = se.exercise?.muscle { MuscleTag(text: m) }
                    Text("Dernière fois : \(previous)")
                        .font(.caption)
                        .foregroundStyle(Brand.muted)
                        .lineLimit(1)
                }
                Spacer(minLength: 0)
                Menu {
                    Picker("Repos", selection: $se.restSeconds) {
                        ForEach([30, 45, 60, 75, 90, 120, 150, 180, 240, 300], id: \.self) { s in
                            Text("Repos \(Fmt.clock(TimeInterval(s)))").tag(s)
                        }
                    }
                    Button("Supprimer l'exercice", role: .destructive) {
                        context.delete(se)
                        try? context.save()
                    }
                } label: {
                    VStack(spacing: 2) {
                        Image(systemName: "timer")
                        Text(Fmt.clock(TimeInterval(se.restSeconds))).font(.caption2.monospacedDigit())
                    }
                    .foregroundStyle(Brand.yellow)
                    .padding(6)
                }
            }

            HStack {
                Text("SÉRIE").frame(width: 44, alignment: .leading)
                Text("KG").frame(maxWidth: .infinity)
                Text("REPS").frame(maxWidth: .infinity)
                Text("").frame(width: 48)
            }
            .font(.caption2.weight(.heavy))
            .foregroundStyle(Brand.muted)

            ForEach(se.sortedSets) { set in
                SetRow(set: set, onDone: { onSetDone(set) })
                    .contextMenu {
                        Button("Supprimer la série", role: .destructive) {
                            context.delete(set)
                            try? context.save()
                        }
                    }
            }

            Button {
                WorkoutService.addSet(to: se, in: context)
            } label: {
                Label("Ajouter une série", systemImage: "plus")
                    .font(.subheadline.weight(.bold))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 8)
                    .background(Brand.cardHigh, in: RoundedRectangle(cornerRadius: 10))
            }
        }
        .card()
        .task {
            if let ex = se.exercise {
                previous = WorkoutService.summary(WorkoutService.lastSets(for: ex, in: context, excluding: se.session))
            }
        }
    }
}

private struct SetRow: View {
    @Bindable var set: SetLog
    let onDone: () -> Void

    var body: some View {
        HStack {
            Text("\(set.order + 1)")
                .font(Brand.display(20))
                .frame(width: 44, alignment: .leading)
                .foregroundStyle(set.done ? Brand.yellow : .white)

            NumberField(value: $set.weight, step: 2.5, decimal: true)
            NumberField(value: Binding(get: { Double(set.reps) }, set: { set.reps = Int($0) }), step: 1, decimal: false)

            Button {
                set.done.toggle()
                set.completedAt = set.done ? .now : nil
                if set.done { onDone() }
            } label: {
                Image(systemName: set.done ? "checkmark.square.fill" : "square")
                    .font(.system(size: 30, weight: .bold))
                    .foregroundStyle(set.done ? Brand.yellow : Brand.muted)
            }
            .frame(width: 48)
        }
        .padding(.vertical, 4)
        .padding(.horizontal, 6)
        .background(set.done ? Brand.yellow.opacity(0.08) : .clear, in: RoundedRectangle(cornerRadius: 10))
    }
}

/// Champ numérique avec boutons − / + pour régler vite sans clavier.
private struct NumberField: View {
    @Binding var value: Double
    let step: Double
    let decimal: Bool

    var body: some View {
        HStack(spacing: 4) {
            Button { value = max(0, value - step) } label: {
                Image(systemName: "minus").font(.caption.weight(.heavy))
            }
            .buttonStyle(.borderless)
            .foregroundStyle(Brand.muted)

            TextField("0", value: $value, format: .number.precision(.fractionLength(0...2)))
                .keyboardType(decimal ? .decimalPad : .numberPad)
                .multilineTextAlignment(.center)
                .font(.system(size: 18, weight: .bold).monospacedDigit())
                .frame(minWidth: 40)
                .padding(.vertical, 6)
                .background(Brand.cardHigh, in: RoundedRectangle(cornerRadius: 8))

            Button { value += step } label: {
                Image(systemName: "plus").font(.caption.weight(.heavy))
            }
            .buttonStyle(.borderless)
            .foregroundStyle(Brand.muted)
        }
        .frame(maxWidth: .infinity)
    }
}

// MARK: - Bandeau chrono de repos

private struct RestBanner: View {
    let timer: RestTimer

    var body: some View {
        VStack(spacing: 10) {
            HStack(alignment: .center) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("REPOS").font(Brand.display(16)).foregroundStyle(.black.opacity(0.7))
                    Text(timer.nextSet).font(.caption.weight(.semibold)).foregroundStyle(.black.opacity(0.75)).lineLimit(1)
                }
                Spacer()
                Text(Fmt.clock(timer.remaining))
                    .font(Brand.display(52))
                    .monospacedDigit()
                    .foregroundStyle(.black)
                    .contentTransition(.numericText(countsDown: true))
            }
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule().fill(.black.opacity(0.15))
                    Capsule().fill(.black).frame(width: geo.size.width * (1 - timer.progress))
                }
            }
            .frame(height: 6)
            HStack(spacing: 10) {
                bannerButton("−15 s") { timer.add(-15) }
                bannerButton("+15 s") { timer.add(15) }
                bannerButton("Passer") { timer.skip() }
            }
        }
        .padding(16)
        .background(Brand.yellow, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
        .shadow(color: .black.opacity(0.5), radius: 20, y: 6)
    }

    private func bannerButton(_ title: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.subheadline.weight(.heavy))
                .frame(maxWidth: .infinity)
                .padding(.vertical, 8)
                .foregroundStyle(Brand.yellow)
                .background(.black, in: Capsule())
        }
    }
}
