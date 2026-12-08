import Charts
import SwiftData
import SwiftUI

struct StatsView: View {
    @Query(filter: #Predicate<WorkoutSession> { $0.endedAt != nil }, sort: \WorkoutSession.startedAt)
    private var sessions: [WorkoutSession]

    @State private var selectedKey: String?
    @State private var metric: Metric = .maxWeight

    enum Metric: String, CaseIterable, Identifiable {
        case maxWeight = "Charge max"
        case oneRM = "1RM estimé"
        case volume = "Volume"
        var id: String { rawValue }
    }

    struct Point: Identifiable {
        let id = UUID()
        let date: Date
        let value: Double
    }

    /// Exercices déjà pratiqués, du plus fréquent au moins fréquent.
    private var practiced: [Exercise] {
        var counts: [String: (Exercise, Int)] = [:]
        for s in sessions {
            for se in s.exercises where !se.doneSets.isEmpty {
                guard let ex = se.exercise else { continue }
                counts[ex.key, default: (ex, 0)].1 += 1
            }
        }
        return counts.values.sorted { $0.1 > $1.1 }.map(\.0)
    }

    private var selected: Exercise? {
        practiced.first { $0.key == selectedKey } ?? practiced.first
    }

    private var points: [Point] {
        guard let ex = selected else { return [] }
        return sessions.compactMap { s in
            let sets = s.exercises.filter { $0.exercise?.key == ex.key }.flatMap(\.doneSets)
            guard !sets.isEmpty else { return nil }
            let v: Double
            switch metric {
            case .maxWeight: v = sets.map(\.weight).max() ?? 0
            case .oneRM: v = sets.map(\.estimatedOneRepMax).max() ?? 0
            case .volume: v = sets.reduce(0) { $0 + $1.weight * Double($1.reps) }
            }
            return Point(date: s.startedAt, value: v)
        }
    }

    private var weeklyVolume: [Point] {
        let cal = Calendar.current
        let grouped = Dictionary(grouping: sessions) { cal.dateInterval(of: .weekOfYear, for: $0.startedAt)?.start ?? $0.startedAt }
        let all = grouped.map { Point(date: $0.key, value: $0.value.reduce(0) { $0 + $1.volume }) }
            .sorted { $0.date < $1.date }
        return Array(all.suffix(12))
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    ScreenTitle(title: "Progrès")
                    if practiced.isEmpty {
                        Text("Vos courbes apparaîtront ici après votre première séance enregistrée.")
                            .foregroundStyle(Brand.muted)
                            .card()
                    } else {
                        exerciseSelector
                        Picker("Mesure", selection: $metric) {
                            ForEach(Metric.allCases) { Text($0.rawValue).tag($0) }
                        }
                        .pickerStyle(.segmented)

                        progressChart
                        records
                        Text("VOLUME PAR SEMAINE").font(Brand.display(22)).padding(.top, 6)
                        weeklyChart
                    }
                }
                .padding()
            }
            .screenBackground()
        }
    }

    private var exerciseSelector: some View {
        Menu {
            ForEach(practiced) { ex in
                Button(ex.name) { selectedKey = ex.key }
            }
        } label: {
            HStack(spacing: 12) {
                ExerciseVisual(exercise: selected, animated: false, corner: 10)
                    .frame(width: 70, height: 50)
                VStack(alignment: .leading) {
                    Text(selected?.name ?? "").font(Brand.display(22)).foregroundStyle(.white)
                    Text("Changer d'exercice").font(.caption).foregroundStyle(Brand.yellow)
                }
                Spacer()
                Image(systemName: "chevron.up.chevron.down").foregroundStyle(Brand.yellow)
            }
            .card()
        }
    }

    private var progressChart: some View {
        Chart(points) { p in
            AreaMark(x: .value("Date", p.date), y: .value(metric.rawValue, p.value))
                .foregroundStyle(LinearGradient(colors: [Brand.yellow.opacity(0.35), .clear], startPoint: .top, endPoint: .bottom))
                .interpolationMethod(.monotone)
            LineMark(x: .value("Date", p.date), y: .value(metric.rawValue, p.value))
                .foregroundStyle(Brand.yellow)
                .lineStyle(StrokeStyle(lineWidth: 3))
                .interpolationMethod(.monotone)
            PointMark(x: .value("Date", p.date), y: .value(metric.rawValue, p.value))
                .foregroundStyle(Brand.yellow)
        }
        .chartYAxisLabel("kg")
        .chartXAxis {
            AxisMarks(values: .automatic(desiredCount: 4)) { _ in
                AxisGridLine().foregroundStyle(Brand.cardHigh)
                AxisValueLabel(format: .dateTime.day().month(.abbreviated))
            }
        }
        .chartYAxis {
            AxisMarks { _ in
                AxisGridLine().foregroundStyle(Brand.cardHigh)
                AxisValueLabel()
            }
        }
        .frame(height: 240)
        .card()
    }

    private var records: some View {
        let first = points.first?.value ?? 0
        let last = points.last?.value ?? 0
        let best = points.map(\.value).max() ?? 0
        let delta = first > 0 ? (last - first) / first * 100 : 0
        return HStack(spacing: 12) {
            StatPill(value: "\(Fmt.kg(best.rounded()))", label: "Meilleur (kg)")
            StatPill(value: "\(Fmt.kg(last.rounded()))", label: "Dernier (kg)")
            StatPill(value: String(format: "%+.0f %%", delta), label: "Évolution")
        }
    }

    private var weeklyChart: some View {
        Chart(weeklyVolume) { p in
            BarMark(x: .value("Semaine", p.date, unit: .weekOfYear), y: .value("Volume", p.value / 1000))
                .foregroundStyle(Brand.yellow)
                .cornerRadius(4)
        }
        .chartYAxisLabel("tonnes")
        .chartXAxis {
            AxisMarks(values: .automatic(desiredCount: 4)) { _ in
                AxisValueLabel(format: .dateTime.day().month(.abbreviated))
            }
        }
        .frame(height: 180)
        .card()
    }
}
