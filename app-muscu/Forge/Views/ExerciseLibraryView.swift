import PhotosUI
import SwiftData
import SwiftUI

struct ExerciseLibraryView: View {
    var body: some View {
        NavigationStack {
            ExerciseList(onPick: nil)
                .navigationTitle("Exercices")
        }
    }
}

/// Sélecteur utilisé dans les séances et les programmes.
struct ExercisePickerView: View {
    @Environment(\.dismiss) private var dismiss
    let onPick: (Exercise) -> Void

    var body: some View {
        NavigationStack {
            ExerciseList(onPick: { ex in
                onPick(ex)
                dismiss()
            })
            .navigationTitle("Choisir un exercice")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Annuler") { dismiss() } }
            }
        }
    }
}

private struct ExerciseList: View {
    let onPick: ((Exercise) -> Void)?

    @Query(sort: \Exercise.name) private var exercises: [Exercise]
    @State private var search = ""
    @State private var muscle: String?
    @State private var showNew = false

    private var filtered: [Exercise] {
        exercises.filter { ex in
            (muscle == nil || ex.muscle == muscle) &&
            (search.isEmpty || ex.name.localizedStandardContains(search))
        }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        chip("Tous", selected: muscle == nil) { muscle = nil }
                        ForEach(ExerciseCatalog.muscleGroups, id: \.self) { m in
                            chip(m, selected: muscle == m) { muscle = m }
                        }
                    }
                }
                LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
                    ForEach(filtered) { ex in
                        if let onPick {
                            Button { onPick(ex) } label: { tile(ex) }
                                .buttonStyle(.plain)
                        } else {
                            NavigationLink { ExerciseDetailView(exercise: ex) } label: { tile(ex) }
                                .buttonStyle(.plain)
                        }
                    }
                }
            }
            .padding()
        }
        .screenBackground()
        .searchable(text: $search, prompt: "Rechercher")
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                Button { showNew = true } label: { Image(systemName: "plus") }
            }
        }
        .sheet(isPresented: $showNew) { NewExerciseView() }
    }

    private func tile(_ ex: Exercise) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            ExerciseVisual(exercise: ex, animated: false)
                .frame(height: 100)
            Text(ex.name).font(.subheadline.weight(.bold)).lineLimit(2, reservesSpace: true)
            Text(ex.muscle.uppercased()).font(.caption2.weight(.heavy)).foregroundStyle(Brand.yellow)
        }
        .padding(8)
        .background(Brand.card, in: RoundedRectangle(cornerRadius: 14))
    }

    private func chip(_ title: String, selected: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title.uppercased())
                .font(.caption.weight(.heavy))
                .padding(.horizontal, 12).padding(.vertical, 7)
                .foregroundStyle(selected ? .black : .white)
                .background(selected ? Brand.yellow : Brand.card, in: Capsule())
        }
    }
}

struct ExerciseDetailView: View {
    @Environment(\.modelContext) private var context
    let exercise: Exercise

    @Query(filter: #Predicate<WorkoutSession> { $0.endedAt != nil }, sort: \WorkoutSession.startedAt, order: .reverse)
    private var sessions: [WorkoutSession]

    private struct Entry: Identifiable {
        let id: PersistentIdentifier
        let date: Date
        let sets: [SetLog]
    }

    private var history: [Entry] {
        sessions.compactMap { s in
            let sets = s.exercises.filter { $0.exercise?.persistentModelID == exercise.persistentModelID }.flatMap(\.doneSets)
            return sets.isEmpty ? nil : Entry(id: s.persistentModelID, date: s.startedAt, sets: sets)
        }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                ExerciseVisual(exercise: exercise, corner: 18)
                    .frame(height: 240)
                Text(exercise.name.uppercased()).font(Brand.display(32))
                HStack {
                    MuscleTag(text: exercise.muscle)
                    Text(exercise.equipment).font(.caption.weight(.semibold)).foregroundStyle(Brand.muted)
                }
                let best = history.flatMap(\.sets).max { $0.weight < $1.weight }
                HStack(spacing: 12) {
                    StatPill(value: best.map { "\(Fmt.kg($0.weight)) kg" } ?? "—", label: "Record")
                    StatPill(value: "\(history.count)", label: "Séances")
                }
                if !history.isEmpty {
                    Text("HISTORIQUE").font(Brand.display(22)).padding(.top, 4)
                    ForEach(history.prefix(15)) { entry in
                        VStack(alignment: .leading, spacing: 4) {
                            Text(entry.date.formatted(date: .abbreviated, time: .omitted)).font(.subheadline.weight(.bold))
                            Text(WorkoutService.summary(entry.sets)).font(.subheadline.monospacedDigit()).foregroundStyle(Brand.muted)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .card()
                    }
                }
                if !exercise.isCustom {
                    Text("Illustrations : Free Exercise DB (domaine public)")
                        .font(.caption2).foregroundStyle(Brand.muted)
                }
            }
            .padding()
        }
        .screenBackground()
        .navigationBarTitleDisplayMode(.inline)
    }
}

private struct NewExerciseView: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss

    @State private var name = ""
    @State private var muscle = ExerciseCatalog.muscleGroups[0]
    @State private var equipment = "Machine"
    @State private var rest = 90
    @State private var photo: PhotosPickerItem?
    @State private var imageData: Data?

    var body: some View {
        NavigationStack {
            Form {
                TextField("Nom de l'exercice", text: $name)
                Picker("Muscle", selection: $muscle) {
                    ForEach(ExerciseCatalog.muscleGroups, id: \.self) { Text($0) }
                }
                Picker("Matériel", selection: $equipment) {
                    ForEach(["Barre", "Haltères", "Machine", "Poulie", "Kettlebell", "Poids du corps"], id: \.self) { Text($0) }
                }
                Stepper("Repos \(Fmt.clock(TimeInterval(rest)))", value: $rest, in: 15...600, step: 15)
                PhotosPicker(selection: $photo, matching: .images) {
                    Label(imageData == nil ? "Ajouter ma photo" : "Changer la photo", systemImage: "photo")
                }
                if let imageData, let img = UIImage(data: imageData) {
                    Image(uiImage: img).resizable().scaledToFit().frame(maxHeight: 180)
                }
            }
            .navigationTitle("Nouvel exercice")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Annuler") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Créer") {
                        let ex = Exercise(key: "custom-\(UUID().uuidString)", name: name.trimmingCharacters(in: .whitespaces),
                                          muscle: muscle, equipment: equipment, defaultRest: rest,
                                          isCustom: true, customImage: imageData)
                        context.insert(ex)
                        try? context.save()
                        dismiss()
                    }
                    .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            .onChange(of: photo) { _, item in
                Task {
                    guard let data = try? await item?.loadTransferable(type: Data.self),
                          let img = UIImage(data: data) else { return }
                    imageData = img.jpegData(compressionQuality: 0.7)
                }
            }
        }
    }
}
