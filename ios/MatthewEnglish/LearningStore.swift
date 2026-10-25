import Foundation

struct LearningResult: Codable, Equatable { var id: String; var outcome: String }
struct LearningState: Codable { var version = 1; var seen: [String] = []; var results: [LearningResult] = []; var volume = 0.8; var voice: String? }

enum LearningError: Error { case invalidConfiguration, invalidOperation, invalidRecord }
final class LearningStore {
    private let directory: URL
    private let file: URL
    private let ids: Set<String>
    private let voices: [String]
    private let lock = NSLock()
    private var recovered = false

    init(directory: URL, ids: Set<String>, voices: [String]) throws {
        guard !ids.isEmpty, !voices.isEmpty else { throw LearningError.invalidConfiguration }
        self.directory = directory; self.file = directory.appendingPathComponent("learning.json")
        self.ids = ids; self.voices = voices
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
    }
    private func fresh() -> LearningState { LearningState(voice: voices[0]) }
    private func save(_ state: LearningState) throws { try JSONEncoder().encode(state).write(to: file, options: .atomic) }
    private func load() throws -> LearningState {
        guard FileManager.default.fileExists(atPath: file.path) else { let state = fresh(); try save(state); return state }
        let bytes = try Data(contentsOf: file)
        do {
            var state = try JSONDecoder().decode(LearningState.self, from: bytes)
            guard state.version == 1, state.volume.isFinite, (0...1).contains(state.volume), state.seen.allSatisfy(ids.contains), state.results.count <= 500,
                  state.results.allSatisfy({ids.contains($0.id) && ["correct", "retry", "skip"].contains($0.outcome)}), state.voice == nil || voices.contains(state.voice!) else { throw LearningError.invalidRecord }
            if state.voice == nil { state.voice = voices[0]; try save(state) }
            return state
        } catch is DecodingError { return try recover() }
          catch LearningError.invalidRecord { return try recover() }
    }
    private func recover() throws -> LearningState {
        let backup = directory.appendingPathComponent("learning.corrupt-\(UUID().uuidString).json")
        try FileManager.default.copyItem(at: file, to: backup)
        let state = fresh(); try save(state); recovered = true; return state
    }
    private func object(_ state: LearningState) throws -> [String: Any] {
        var value = try JSONSerialization.jsonObject(with: JSONEncoder().encode(state)) as! [String: Any]
        value["recovered"] = recovered; return value
    }
    func read() throws -> [String: Any] { lock.lock(); defer {lock.unlock()}; return try object(load()) }
    func update(_ operation: [String: Any]) throws -> [String: Any] {
        lock.lock(); defer {lock.unlock()}; var state = try load()
        switch operation["type"] as? String {
        case "seen":
            guard let id = operation["id"] as? String, ids.contains(id) else {throw LearningError.invalidOperation}
            if !state.seen.contains(id) {state.seen.append(id)}
        case "result":
            guard let id = operation["id"] as? String, ids.contains(id), let outcome = operation["outcome"] as? String, ["correct","retry","skip"].contains(outcome) else {throw LearningError.invalidOperation}
            state.results.append(LearningResult(id: id, outcome: outcome)); state.results = Array(state.results.suffix(500))
        case "volume":
            guard let number = operation["value"] as? NSNumber, String(cString: number.objCType) != "c", number.doubleValue.isFinite, (0...1).contains(number.doubleValue) else {throw LearningError.invalidOperation}
            state.volume = number.doubleValue
        case "voice":
            guard let voice = operation["value"] as? String, voices.contains(voice) else {throw LearningError.invalidOperation}
            state.voice = voice
        case "clear": state = fresh(); recovered = false
        default: throw LearningError.invalidOperation
        }
        try save(state); return try object(state)
    }
}
