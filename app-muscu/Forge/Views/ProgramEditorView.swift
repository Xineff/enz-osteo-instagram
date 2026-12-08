import SwiftData
import SwiftUI

struct ProgramEditorView: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @Bindable var program: WorkoutProgram

    @State private var showPicker = false
    @State private var confirmDelete = false

    var body: some View {
        NavigationStack {
            List {
                Section("Nom du programme") {
                    TextField("Ex. PUSH", text: $program.name)
                        .font(Brand.display(24))
                        .textInputAutocapitalization(.characters)
                }
                Section {
                    ForEach(program.sortedItems) { item in
                        ProgramItemRow(item: item)
                    }
                    .onDelete(perform: delete)
                    .onMove(perform: move)
                    Button { showPicker = true } label: {
                        Label("Ajouter un exercice", systemImage: "plus.circle.fill")
                    }
                } header: {
                    Text("Exercices")
                } footer: {
                    Text("Faites glisser pour réordonner, balayez vers la gauche pour supprimer.")
                }
                Section {
                    Button("Supprimer ce programme", role: .destructive) { confirmDelete = true }
                }
            }
            .scrollContentBackground(.hidden)
            .screenBackground()
            .environment(\.editMode, .constant(.active))
            .navigationTitle("Programme")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("OK") {
                        try? context.save()
                        dismiss()
                    }
                }
            }
            .sheet(isPresented: $showPicker) {
                ExercisePickerView { ex in
                    let item = ProgramItem(order: (program.items.map(\.order).max() ?? -1) + 1,
                                           exercise: ex, targetSets: 3, targetReps: 10, restSeconds: ex.defaultRest)
                    item.program = program
                    context.insert(item)
                }
            }
            .confirmationDialog("Supprimer « \(program.name) » ?", isPresented: $confirmDelete, titleVisibility: .visible) {
                Button("Supprimer", role: .destructive) {
                    context.delete(program)
                    try? context.save()
                    dismiss()
                }
            }
        }
    }

    private func delete(_ offsets: IndexSet) {
        let items = program.sortedItems
        for i in offsets { context.delete(items[i]) }
    }

    private func move(_ from: IndexSet, _ to: Int) {
        var items = program.sortedItems
        items.move(fromOffsets: from, toOffset: to)
        for (i, item) in items.enumerated() { item.order = i }
    }
}

private struct ProgramItemRow: View {
    @Bindable var item: ProgramItem

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 10) {
                ExerciseVisual(exercise: item.exercise, animated: false, corner: 8)
                    .frame(width: 54, height: 40)
                Text(item.exercise?.name ?? "").font(.headline)
            }
            HStack {
                Stepper("\(item.targetSets) séries", value: $item.targetSets, in: 1...10)
            }
            Stepper("\(item.targetReps) reps", value: $item.targetReps, in: 1...50)
            Stepper("Repos \(Fmt.clock(TimeInterval(item.restSeconds)))", value: $item.restSeconds, in: 15...600, step: 15)
        }
        .font(.subheadline)
        .padding(.vertical, 4)
    }
}
