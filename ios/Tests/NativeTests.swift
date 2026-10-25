import Foundation

@main struct NativeTests {
 static func main() throws {
  let root = FileManager.default.temporaryDirectory.appendingPathComponent("matthew-native-\(UUID().uuidString)")
  try FileManager.default.createDirectory(at:root,withIntermediateDirectories:true)
  defer {try? FileManager.default.removeItem(at:root)}
  let ids:Set<String> = ["hello","wee","poo"]
  let folder = root.appendingPathComponent("records")
  let store = try LearningStore(directory:folder,ids:ids,voices:["shelley","openai-marin"])
  func require(_ value:Bool,_ message:String) {if !value {fatalError(message)}}
  require(try store.read()["voice"] as? String == "shelley","Default voice")
  _ = try store.update(["type":"seen","id":"wee"])
  _ = try store.update(["type":"voice","value":"openai-marin"])
  _ = try store.update(["type":"result","id":"wee","outcome":"correct"])
  let restored = try LearningStore(directory:folder,ids:ids,voices:["shelley","openai-marin"]).read()
  require(restored["seen"] as? [String] == ["wee"],"History survives restart")
  require(restored["voice"] as? String == "openai-marin","Voice survives restart")
  let invalidOperations: [[String:Any]] = [["type":"seen","id":"unknown"],["type":"voice","value":"bad"],["type":"volume","value":-1.0],["type":"volume","value":true]]
  for invalid in invalidOperations {
   do {_ = try store.update(invalid); fatalError("Accepted invalid operation")} catch LearningError.invalidOperation {}
  }
  _ = try store.update(["type":"clear"]);require(try store.read()["seen"] as? [String] == [],"Clear")
  try Data("broken".utf8).write(to:folder.appendingPathComponent("learning.json"))
  require(try store.read()["recovered"] as? Bool == true,"Corrupt record recovery")
  require(try FileManager.default.contentsOfDirectory(atPath:folder.path).contains(where:{$0.hasPrefix("learning.corrupt-")}),"Backup kept")
  let web = root.appendingPathComponent("web");try FileManager.default.createDirectory(at:web,withIntermediateDirectories:true)
  let payload = Data([0,1,2,3,4,5,6,7,8,9]);try payload.write(to:web.appendingPathComponent("clip.wav"))
  let resources = LocalAssets(root:web,photoDirectory:root.appendingPathComponent("photo"))
  let url = URL(string:"matthew://app/clip.wav")!
  require(try resources.resource(url).data == payload,"Offline audio")
  let partial = try resources.resource(url,range:"bytes=2-5")
  require(partial.status == 206 && partial.data == Data([2,3,4,5]),"Audio range response")
  require(partial.headers["Content-Range"] == "bytes 2-5/10","Range header")
  require(try resources.resource(url,range:"bytes=-2").data == Data([8,9]),"Suffix range")
  require(try resources.resource(url,range:"bytes=8-").data == Data([8,9]),"Open range")
  require(try resources.resource(url,range:"bytes=99-").status == 416,"Invalid range")
  do {_ = try resources.resource(URL(string:"matthew://evil/clip.wav")!);fatalError("Accepted wrong host")} catch LocalAssetError.forbidden {}
  do {_ = try resources.resource(URL(string:"matthew://app/%2e%2e/secret")!);fatalError("Accepted traversal")} catch LocalAssetError.forbidden {}
  do {_ = try resources.resource(URL(string:"matthew://app/local-photo")!);fatalError("Expected missing optional photo")} catch LocalAssetError.missing {}
  print("Native regression checks passed: persistence, voices, invalid operations, recovery, offline resources, WAV byte ranges and path restrictions.")
 }
}
