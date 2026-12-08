import WidgetKit
import SwiftUI

private let appGroup = "group.com.lunara.app.widget"
private let lagoon = Color(red: 0.055, green: 0.090, blue: 0.149)

private func moodColor(_ mood: String) -> Color {
    switch mood {
    case "clear": return Color(red: 0.811, green: 0.890, blue: 0.933)
    case "clouds": return Color(red: 0.788, green: 0.831, blue: 0.894)
    case "rain": return Color(red: 0.431, green: 0.525, blue: 0.651)
    case "storm": return Color(red: 0.173, green: 0.227, blue: 0.333)
    case "starry": return Color(red: 0.055, green: 0.090, blue: 0.149)
    default: return lagoon
    }
}
private let moonlight = Color(red: 0.961, green: 0.922, blue: 0.843)
private let mist = Color(red: 0.655, green: 0.694, blue: 0.776)
private let moon = Color(red: 0.949, green: 0.776, blue: 0.427)

enum LunaraStatus: String {
    case unpaired, open, waiting, ready, complete
    static func from(_ raw: String?) -> LunaraStatus {
        guard let raw, let status = LunaraStatus(rawValue: raw) else { return .open }
        return status
    }
}

struct TonightEntry: TimelineEntry {
    let date: Date
    let status: LunaraStatus
    let partnerName: String
    let weekDots: String
    let countdown: String
    var dropKind: String = "none"
    var dropCaption: String = ""
    var dropFrom: String = ""
    var dropImage: UIImage? = nil
    var mood: String = ""
    var doodleImage: UIImage? = nil
}

struct TonightProvider: TimelineProvider {
    func placeholder(in context: Context) -> TonightEntry {
        TonightEntry(date: .now, status: .open, partnerName: "your partner", weekDots: "0000000", countdown: "")
    }
    func getSnapshot(in context: Context, completion: @escaping (TonightEntry) -> Void) {
        completion(load())
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<TonightEntry>) -> Void) {
        completion(Timeline(entries: [load()], policy: .atEnd))
    }
    private func load() -> TonightEntry {
        let defaults = UserDefaults(suiteName: appGroup)
        let status = LunaraStatus.from(defaults?.string(forKey: "state") ?? defaults?.string(forKey: "status"))
        var image: UIImage? = nil
        var doodle: UIImage? = nil
        if let container = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup) {
            let url = container.appendingPathComponent("latest-drop.jpg")
            if let data = try? Data(contentsOf: url) { image = UIImage(data: data) }
            let doodleUrl = container.appendingPathComponent("latest-doodle.png")
            if let data = try? Data(contentsOf: doodleUrl) { doodle = UIImage(data: data) }
        }
        return TonightEntry(
            date: .now,
            status: status,
            partnerName: defaults?.string(forKey: "partnerName") ?? "your partner",
            weekDots: defaults?.string(forKey: "weekDots") ?? "0000000",
            countdown: defaults?.string(forKey: "countdown") ?? "",
            dropKind: defaults?.string(forKey: "dropKind") ?? "none",
            dropCaption: defaults?.string(forKey: "dropCaption") ?? "",
            dropFrom: defaults?.string(forKey: "dropFrom") ?? "",
            dropImage: image,
            mood: defaults?.string(forKey: "mood") ?? "",
            doodleImage: doodle
        )
    }
}

struct TonightWidgetView: View {
    var entry: TonightEntry
    @Environment(\.widgetFamily) private var family

    private var line: String {
        switch entry.status {
        case .unpaired: return "Waiting for \(entry.partnerName)"
        case .waiting: return "\(entry.partnerName)'s turn"
        case .ready: return "Opened"
        case .complete: return "Opened"
        case .open: return "Your turn"
        }
    }

    var body: some View {
        switch family {
        case .accessoryCircular:
            Image(systemName: "moonphase.waxing.gibbous")
                .font(.title2)
                .widgetURL(URL(string: "lunara://tonight"))
        case .accessoryRectangular:
            Text(entry.countdown.isEmpty ? line : entry.countdown)
                .font(.headline)
                .widgetURL(URL(string: "lunara://tonight"))
        case .accessoryInline:
            Text("Lunara · \(line)")
                .widgetURL(URL(string: "lunara://tonight"))
        default:
            home
        }
    }

    @ViewBuilder
    private var home: some View {
        if let doodle = entry.doodleImage {
            Image(uiImage: doodle)
                .resizable()
                .scaledToFill()
                .widgetURL(URL(string: "lunara://tonight"))
        } else if entry.dropKind == "photo", let image = entry.dropImage {
            Image(uiImage: image)
                .resizable()
                .scaledToFill()
                .widgetURL(URL(string: "lunara://drops"))
        } else if entry.dropKind == "note" {
            VStack(alignment: .leading) {
                Text(entry.dropFrom.isEmpty ? entry.partnerName : entry.dropFrom)
                    .font(.caption)
                    .foregroundStyle(mist)
                Text(entry.dropCaption.isEmpty ? "A note" : entry.dropCaption)
                    .font(.headline)
                    .foregroundStyle(moonlight)
                    .lineLimit(3)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .padding(12)
            .widgetURL(URL(string: "lunara://drops"))
        } else {
            VStack(alignment: .leading, spacing: 8) {
                Text("Tonight")
                    .font(.caption)
                    .foregroundStyle(mist)
                Text(line)
                    .font(.headline)
                    .foregroundStyle(moonlight)
                    .lineLimit(2)
                HStack(spacing: 4) {
                    ForEach(Array(entry.weekDots.prefix(7).enumerated()), id: \.offset) { _, dot in
                        Circle()
                            .fill(dot == "1" ? moon : mist.opacity(0.4))
                            .frame(width: 6, height: 6)
                    }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .padding(14)
            .widgetURL(URL(string: "lunara://tonight"))
        }
    }
}

struct LunaraStreakWidget: Widget {
    let kind = "LunaraStreakWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: TonightProvider()) { entry in
            TonightWidgetView(entry: entry)
                .containerBackground(moodColor(entry.mood), for: .widget)
        }
        .configurationDisplayName("Tonight")
        .description("Where tonight stands, and a photo your partner sent.")
        .supportedFamilies([
            .systemSmall,
            .accessoryCircular,
            .accessoryRectangular,
            .accessoryInline,
        ])
    }
}
