import ActivityKit
import SwiftUI
import WidgetKit

struct RestTimerLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: RestTimerAttributes.self) { context in
            LockScreenRestView(state: context.state, isOver: context.isStale)
                .activityBackgroundTint(Brand.black)
                .activitySystemActionForegroundColor(Brand.yellow)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("REPOS").font(Brand.display(14)).foregroundStyle(Brand.yellow)
                        Text(context.state.exerciseName).font(.caption).lineLimit(1)
                    }
                }
                DynamicIslandExpandedRegion(.trailing) {
                    CountdownText(state: context.state, isOver: context.isStale)
                        .font(Brand.display(30))
                        .foregroundStyle(Brand.yellow)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(spacing: 6) {
                        RestBar(state: context.state, isOver: context.isStale)
                        Text(context.state.nextSet).font(.caption2).foregroundStyle(.secondary)
                    }
                }
            } compactLeading: {
                Image(systemName: "dumbbell.fill").foregroundStyle(Brand.yellow)
            } compactTrailing: {
                CountdownText(state: context.state, isOver: context.isStale)
                    .frame(width: 46)
                    .foregroundStyle(Brand.yellow)
            } minimal: {
                Image(systemName: context.isStale ? "bolt.fill" : "timer").foregroundStyle(Brand.yellow)
            }
            .keylineTint(Brand.yellow)
        }
    }
}

private struct CountdownText: View {
    let state: RestTimerAttributes.ContentState
    let isOver: Bool
    var body: some View {
        if isOver || state.endDate <= .now {
            Text("GO !")
        } else {
            Text(timerInterval: state.startDate...state.endDate, countsDown: true)
                .monospacedDigit()
                .multilineTextAlignment(.trailing)
        }
    }
}

private struct RestBar: View {
    let state: RestTimerAttributes.ContentState
    let isOver: Bool
    var body: some View {
        if isOver || state.endDate <= .now {
            Capsule().fill(Brand.yellow).frame(height: 6)
        } else {
            ProgressView(timerInterval: state.startDate...state.endDate, countsDown: true) {
                EmptyView()
            } currentValueLabel: {
                EmptyView()
            }
            .tint(Brand.yellow)
        }
    }
}

struct LockScreenRestView: View {
    let state: RestTimerAttributes.ContentState
    let isOver: Bool

    var body: some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 4) {
                Text(isOver ? "REPOS TERMINÉ" : "REPOS")
                    .font(Brand.display(16))
                    .foregroundStyle(Brand.yellow)
                Text(state.exerciseName)
                    .font(.headline)
                    .foregroundStyle(.white)
                    .lineLimit(1)
                Text(state.nextSet)
                    .font(.caption)
                    .foregroundStyle(Brand.muted)
                    .lineLimit(1)
            }
            Spacer()
            CountdownText(state: state, isOver: isOver)
                .font(Brand.display(44))
                .foregroundStyle(Brand.yellow)
        }
        .padding(16)
        .overlay(alignment: .bottom) {
            RestBar(state: state, isOver: isOver)
                .padding(.horizontal, 16)
                .padding(.bottom, 6)
        }
    }
}
