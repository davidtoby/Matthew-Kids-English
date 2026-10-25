import SwiftUI
import WebKit
import AVFoundation
import PhotosUI

@main struct MatthewEnglishApp: App {
    private let model = MobileModel()
    var body: some Scene { WindowGroup { MobileHome(model:model).preferredColorScheme(.light) } }
}
final class MobileModel: ObservableObject {
    @Published var browser: WKWebView?
    @Published var selectedPhoto: PhotosPickerItem?
    @Published var notice: String?
}
struct MobileHome: View {
    @ObservedObject var model: MobileModel
    @Environment(\.scenePhase) private var phase
    var body: some View {
        NavigationStack {
            EnglishWebView(browser: $model.browser, notice: $model.notice)
                .navigationTitle("Matthew’s English").navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .topBarLeading) { Button("首页") { model.browser?.load(URLRequest(url: URL(string:"matthew://app/index.html")!)) } }
                    ToolbarItem(placement: .topBarTrailing) { PhotosPicker(selection:$model.selectedPhoto, matching:.images) { Label("家长：照片", systemImage:"photo") } }
                }
                .alert("提示", isPresented: Binding(get:{model.notice != nil}, set:{if !$0 {model.notice = nil}})) {Button("知道了") {model.notice = nil}} message: {Text(model.notice ?? "")}
        }
        .onChange(of: phase) { _, value in if value != .active {model.browser?.pauseAllMediaPlayback(completionHandler:nil)} }
        .onChange(of: model.selectedPhoto) { _, item in
            Task { @MainActor in
                do {
                    guard let bytes = try await item?.loadTransferable(type:Data.self), let image = UIImage(data:bytes) else {return}
                    let factor = min(1, 1200 / max(image.size.width, image.size.height))
                    let size = CGSize(width:image.size.width * factor, height:image.size.height * factor)
                    let format = UIGraphicsImageRendererFormat(); format.scale = 1
                    let clean = UIGraphicsImageRenderer(size:size, format:format).image {_ in image.draw(in:CGRect(origin:.zero,size:size))}
                    guard let jpeg = clean.jpegData(compressionQuality:0.9) else {return}
                    let folder = try MobileFiles.photoDirectory(); try jpeg.write(to:folder.appendingPathComponent("welcome.jpg"), options:.atomic)
                    model.browser?.reload()
                } catch {model.notice = "照片未能保存，请重新选择。照片只保存在这台设备内，不会上传。"}
            }
        }
    }
}
enum MobileFiles {
    static func directory() throws -> URL {
        let url = try FileManager.default.url(for:.applicationSupportDirectory, in:.userDomainMask, appropriateFor:nil, create:true)
        try FileManager.default.createDirectory(at:url, withIntermediateDirectories:true); return url
    }
    static func photoDirectory() throws -> URL {
        let url = try directory().appendingPathComponent("photo",isDirectory:true)
        try FileManager.default.createDirectory(at:url,withIntermediateDirectories:true); return url
    }
}
struct EnglishWebView: UIViewRepresentable {
    @Binding var browser: WKWebView?
    @Binding var notice: String?
    func makeCoordinator() -> Coordinator {Coordinator(report:{notice = $0})}
    func makeUIView(context:Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .nonPersistent()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = .all
        configuration.setURLSchemeHandler(context.coordinator, forURLScheme:"matthew")
        configuration.userContentController.addScriptMessageHandler(context.coordinator, contentWorld:.page, name:"learning")
        let bridge = """
        window.learning={read:()=>window.webkit.messageHandlers.learning.postMessage({action:'read'}),update:op=>window.webkit.messageHandlers.learning.postMessage({action:'update',operation:op})};
        window.close=()=>{location.href='matthew://app/index.html';};
        """
        configuration.userContentController.addUserScript(WKUserScript(source:bridge,injectionTime:.atDocumentStart,forMainFrameOnly:true))
        let web = WKWebView(frame:.zero,configuration:configuration)
        web.navigationDelegate = context.coordinator
        web.isOpaque = false; web.backgroundColor = UIColor(red:0.98,green:0.97,blue:0.94,alpha:1)
        web.scrollView.contentInsetAdjustmentBehavior = .never
        do {try AVAudioSession.sharedInstance().setCategory(.playback,mode:.spokenAudio); try AVAudioSession.sharedInstance().setActive(true)} catch {context.coordinator.report("无法启用音频，请检查设备输出设置。")}
        DispatchQueue.main.async {browser = web}
        web.load(URLRequest(url:URL(string:"matthew://app/index.html")!)); return web
    }
    func updateUIView(_ view:WKWebView,context:Context) {}
    static func dismantleUIView(_ view:WKWebView,coordinator:Coordinator) {view.stopLoading();view.configuration.userContentController.removeScriptMessageHandler(forName:"learning")}

    final class Coordinator: NSObject, WKURLSchemeHandler, WKScriptMessageHandlerWithReply, WKNavigationDelegate {
        let report: (String) -> Void
        private var store: LearningStore?
        private var assets: LocalAssets?
        init(report:@escaping (String)->Void) {
            self.report = report; super.init()
            do {
                guard let root = Bundle.main.resourceURL?.appendingPathComponent("Generated/Web"), let resources = Bundle.main.resourceURL?.appendingPathComponent("Generated/Content") else {throw LearningError.invalidConfiguration}
                let scenes = try JSONSerialization.jsonObject(with:Data(contentsOf:resources.appendingPathComponent("scenes.json"))) as! [[String:Any]]
                let voices = try JSONSerialization.jsonObject(with:Data(contentsOf:resources.appendingPathComponent("voices.json"))) as! [[String:Any]]
                let ids = Set(scenes.flatMap {($0["phrases"] as? [[String:Any]] ?? []).compactMap {$0["id"] as? String}})
                store = try LearningStore(directory:MobileFiles.directory(),ids:ids,voices:voices.compactMap {$0["id"] as? String})
                assets = LocalAssets(root:root,photoDirectory:try MobileFiles.photoDirectory())
            } catch {DispatchQueue.main.async {report("本地内容准备失败，请在 Mac 上运行 npm run ios:prepare 后重新构建。")}}
        }
        func userContentController(_ controller:WKUserContentController,didReceive message:WKScriptMessage,replyHandler:@escaping (Any?,String?)->Void) {
            guard message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.protocol == "matthew", message.frameInfo.securityOrigin.host == "app", let body = message.body as? [String:Any], let store = store else {replyHandler(nil,"不可信的请求或存储未就绪");return}
            do {
                switch body["action"] as? String {
                case "read": replyHandler(try store.read(),nil)
                case "update": guard let op = body["operation"] as? [String:Any] else {throw LearningError.invalidOperation};replyHandler(try store.update(op),nil)
                default: throw LearningError.invalidOperation
                }
            } catch {replyHandler(nil,"本地记录操作失败，请重试。")}
        }
        func webView(_ webView:WKWebView,start task:WKURLSchemeTask) {
            guard let url = task.request.url, let assets = assets else {task.didFailWithError(LocalAssetError.missing);return}
            do {
                let asset = try assets.resource(url,range:task.request.value(forHTTPHeaderField:"Range"))
                guard let response = HTTPURLResponse(url:url,statusCode:asset.status,httpVersion:"HTTP/1.1",headerFields:asset.headers) else {throw LocalAssetError.missing}
                task.didReceive(response);task.didReceive(asset.data);task.didFinish()
            } catch {task.didFailWithError(error)}
        }
        func webView(_ webView:WKWebView,stop task:WKURLSchemeTask) {}
        func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
            let url = action.request.url; decisionHandler(url?.scheme == "matthew" && url?.host == "app" ? .allow : .cancel)
        }
    }
}
