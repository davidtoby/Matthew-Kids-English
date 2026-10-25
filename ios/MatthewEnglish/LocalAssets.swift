import Foundation

struct LocalAsset { var data: Data; var status: Int; var headers: [String: String] }
enum LocalAssetError: Error { case forbidden, missing }
struct LocalAssets {
    let root: URL
    let photoDirectory: URL
    func resource(_ url: URL, range: String? = nil) throws -> LocalAsset {
        guard url.scheme == "matthew", url.host == "app" else {throw LocalAssetError.forbidden}
        let path = url.path
        guard !path.split(separator: "/").contains(".."), !path.contains("\\"), !path.contains("\0") else {throw LocalAssetError.forbidden}
        let file: URL
        if path == "/local-photo" {
            let choices = ["welcome.jpg", "welcome.jpeg", "welcome.png"].map {photoDirectory.appendingPathComponent($0)}
            guard let found = choices.first(where: {FileManager.default.fileExists(atPath: $0.path)}) else {throw LocalAssetError.missing}
            file = found
        } else {
            file = root.appendingPathComponent(path == "/" ? "index.html" : String(path.dropFirst())).standardizedFileURL
            guard file.resolvingSymlinksInPath().path.hasPrefix(root.resolvingSymlinksInPath().path + "/") else {throw LocalAssetError.forbidden}
        }
        let type = ["html":"text/html; charset=utf-8", "js":"text/javascript", "css":"text/css", "svg":"image/svg+xml", "wav":"audio/wav", "json":"application/json", "jpg":"image/jpeg", "jpeg":"image/jpeg", "png":"image/png"][file.pathExtension.lowercased()] ?? "application/octet-stream"
        let data = try Data(contentsOf: file)
        var headers = ["Content-Type":type,"Cache-Control":"no-store","Accept-Ranges":"bytes"]
        guard let range = range else {headers["Content-Length"] = String(data.count); return LocalAsset(data: data, status: 200, headers: headers)}
        func invalid() -> LocalAsset { LocalAsset(data: Data(), status: 416, headers: ["Content-Range":"bytes */\(data.count)","Content-Length":"0"]) }
        guard range.hasPrefix("bytes="), !range.contains(","), !data.isEmpty else {return invalid()}
        let parts = range.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false)
        guard parts.count == 2 else {return invalid()}
        let start: Int; let end: Int
        if parts[0].isEmpty {
            guard let suffix = Int(parts[1]), suffix > 0 else {return invalid()}
            start = max(0, data.count - suffix); end = data.count - 1
        } else {
            guard let first = Int(parts[0]), first >= 0, first < data.count else {return invalid()}
            start = first
            if parts[1].isEmpty {end = data.count - 1}
            else {guard let last = Int(parts[1]), last >= first else {return invalid()}; end = min(last, data.count - 1)}
        }
        let body = data.subdata(in: start..<(end + 1))
        headers["Content-Length"] = String(body.count); headers["Content-Range"] = "bytes \(start)-\(end)/\(data.count)"
        return LocalAsset(data: body, status: 206, headers: headers)
    }
}
