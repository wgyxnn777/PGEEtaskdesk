import Cocoa
import WebKit

// 拖动+点击代理层：覆盖整个胶囊。按下→抬起位移 <4px 判定为「点击」转发给 WKWebView 内的胶囊逻辑；
// 位移较大则判定为「拖动」，手动移动 window（不依赖 performDrag，NSPanel nonactivating 也稳）。
class DragHandleView: NSView {
    weak var webView: WKWebView?   // 点击时转发命令给它执行 JS
    private var startPoint: NSPoint = .zero
    private var startInWindow: NSPoint = .zero
    private var moved: CGFloat = 0
    private var dragging = false

    private var hoverArea: NSTrackingArea?
    override func updateTrackingAreas() {
        super.updateTrackingAreas()
        if let area = hoverArea { removeTrackingArea(area) }
        let area = NSTrackingArea(rect: bounds, options: [.mouseEnteredAndExited, .activeAlways, .inVisibleRect], owner: self, userInfo: nil)
        addTrackingArea(area)
        hoverArea = area
    }
    override func mouseEntered(with event: NSEvent) {
        webView?.evaluateJavaScript("document.body.classList.add('native-hover')", completionHandler: nil)
    }
    override func mouseExited(with event: NSEvent) {
        webView?.evaluateJavaScript("document.body.classList.remove('native-hover')", completionHandler: nil)
    }

    override func mouseDown(with event: NSEvent) {
        dragging = true
        moved = 0
        startPoint = convert(event.locationInWindow, from: nil)
        startInWindow = event.locationInWindow
    }

    override func mouseDragged(with event: NSEvent) {
        guard dragging, let w = window else { return }
        let cur = convert(event.locationInWindow, from: nil)
        let dx = cur.x - startPoint.x
        let dy = cur.y - startPoint.y
        moved += abs(dx) + abs(dy)
        var origin = w.frame.origin
        origin.x += dx
        origin.y += dy
        if let screen = w.screen {
            let vf = screen.visibleFrame
            let wf = w.frame
            origin.x = max(vf.minX, min(origin.x, vf.maxX - wf.width))
            origin.y = max(vf.minY, min(origin.y, vf.maxY - wf.height + 28))
        }
        w.setFrameOrigin(origin)
    }

    override func mouseUp(with event: NSEvent) {
        dragging = false
        // 位移很小 = 点击：把点击在胶囊内的坐标（HTML 坐标系，左上原点）转发给 JS 判断
        if moved < 5 {
            let p = convert(event.locationInWindow, from: nil)
            // NSView y=0 在底部，HTML y=0 在顶部，需翻转：htmlY = 胶囊高 - p.y
            let capsuleH = bounds.height
            let hx = p.x + 4
            let hy = capsuleH - p.y + 4
            webView?.evaluateJavaScript("window.__miniClick && window.__miniClick(\(hx),\(hy));", completionHandler: nil)
        }
    }

    override var acceptsFirstResponder: Bool { true }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
}

class AppDelegate: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    var window: NSWindow!
    var webView: WKWebView!
    var serverProcess: Process?
    let port = Int(ProcessInfo.processInfo.environment["TASKDESK_PORT"] ?? "8899") ?? 0
    var origin: String { "http://127.0.0.1:\(port)" }

    // 悬浮小组件
    var floatPanel: NSPanel!
    var floatWebView: WKWebView!
    var floatTimer: Timer?
    var latestTimerJSON: String?
    var floatRequestPending = false
    var floatExpanded = false  // 胶囊按钮面板是否展开

    // 浮窗尺寸常量（含 4px 阴影留白：胶囊 76 + padding 8 = 84；展开 76+8间距+58按钮+8 = 150）
    let floatW: CGFloat = 248
    let floatCollapsedH: CGFloat = 84   // 只有胶囊（76 + 上下 4px 留白）
    let floatExpandedH: CGFloat = 176   // 胶囊 + 间距 + 按钮行 + 留白

    func applicationDidFinishLaunching(_ notification: Notification) {
        let basePath = ProcessInfo.processInfo.environment["TASKDESK_PROJECT_ROOT"] ?? Bundle.main.bundleURL.resolvingSymlinksInPath().deletingLastPathComponent().deletingLastPathComponent().path

        // 启动 Python 服务器（后台）
        guard (1...65535).contains(port) else {
            _ = startupError("TASKDESK_PORT 必须是 1 到 65535 之间的整数。")
            NSApp.terminate(nil)
            return
        }
        guard startServer(basePath: basePath) else {
            NSApp.terminate(nil)
            return
        }

        // 创建主窗口
        let frame = NSScreen.main?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1280, height: 800)
        let w = min(CGFloat(1280), frame.width)
        let h = min(CGFloat(800), frame.height)
        window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: w, height: h),
            // 去掉 .fullSizeContentView：内容从标题栏下方开始，避免页面顶部被不透明标题栏遮住
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.isReleasedWhenClosed = false
        window.title = "考研任务台"
        window.center()
        window.minSize = NSSize(width: 900, height: 600)

        // 创建主 WKWebView
        let config = WKWebViewConfiguration()
        config.preferences.setValue(true, forKey: "allowFileAccessFromFileURLs")
        config.userContentController.add(self, name: "exportBackup")
        config.userContentController.add(self, name: "timerBridge")
        webView = WKWebView(frame: window.contentView!.bounds, configuration: config)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.autoresizingMask = [.width, .height]
        window.contentView = webView

        // 加载页面（带时间戳参数强制绕缓存）
        let ts = Int(Date().timeIntervalSince1970)
        if let url = URL(string: origin + "/index.html?v=\(ts)") {
            webView.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData))
        }

        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)

        // 创建悬浮小组件（延迟1秒让主窗口先显示）
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
            self.createFloatPanel()
        }
    }

    func createFloatPanel() {
        // 浮窗：默认只显示胶囊（68px 高）；点击展开时窗口向下长高到 130px（顶边不动）
        let W = floatW
        let H = floatCollapsedH   // 初始只有胶囊高度

        // === 默认位置：屏幕右上角（不挡菜单不挡Dock），留 18px 安全边距 ===
        let screen = NSScreen.main ?? NSScreen.screens.first!
        let vf = screen.visibleFrame
        let defaultOrigin = NSPoint(
            x: vf.maxX - W - 18,
            y: vf.maxY - H - 18
        )

        let panel = NSPanel(
            contentRect: NSRect(x: defaultOrigin.x, y: defaultOrigin.y, width: W, height: H),
            styleMask: [.borderless, .nonactivatingPanel],
            backing: .buffered,
            defer: false
        )
        panel.isFloatingPanel = true
        panel.level = .floating
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.ignoresMouseEvents = false
        panel.isMovableByWindowBackground = false
        panel.setFrameAutosaveName("TaskdeskFloatPanel")
        panel.isRestorable = true
        floatPanel = panel

        let config = WKWebViewConfiguration()
        config.preferences.setValue(true, forKey: "allowFileAccessFromFileURLs")
        config.setValue(true, forKey: "drawsBackground")
        // JS→Swift 通信：mini.html 点击胶囊时 postMessage("toggle") 让窗口变高/变矮
        config.userContentController.add(self, name: "floatBridge")
        floatWebView = WKWebView(frame: NSRect(x: 0, y: 0, width: W, height: floatExpandedH), configuration: config)
        floatWebView.autoresizingMask = [.width]   // 高度不跟随，始终 130 承载完整 HTML
        floatWebView.setValue(false, forKey: "drawsBackground")

        // 容器高度 = 展开态 150，WKWebView 铺满它。胶囊在 HTML 顶部（body padding 4px）→ HTML y[4,80]。
        // DragHandleView 覆盖整个胶囊（240×76），点击转发给 WKWebView，拖动移窗口。
        // Cocoa y 翻转：胶囊底部 y = floatExpandedH - 80 = 70，高 76。
        let capsuleH: CGFloat = 76
        let bodyPad: CGFloat = 4
        let container = NSView(frame: NSRect(x: 0, y: 0, width: W, height: floatExpandedH))
        container.addSubview(floatWebView)
        let dragHandle = DragHandleView(frame: NSRect(x: bodyPad, y: floatExpandedH - bodyPad - capsuleH, width: 240, height: capsuleH))
        dragHandle.webView = floatWebView
        dragHandle.autoresizingMask = [.minYMargin]   // 贴容器顶部
        container.addSubview(dragHandle)
        panel.contentView = container
        // 收起态：把容器下移，让顶部 68px 胶囊正好落在 68px 窗口可视区
        alignFloatContent(expanded: false)

        let ts = Int(Date().timeIntervalSince1970)
        if let url = URL(string: origin + "/mini.html?v=\(ts)") {
            floatWebView.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData))
        }
        // 首次成功读取开关后再显示，避免关闭状态启动时闪现。
        syncFloatVisibility()
        floatTimer = Timer.scheduledTimer(withTimeInterval: 0.8, repeats: true) { [weak self] _ in
            self?.syncFloatVisibility()
        }
    }

    // 让 130px 高的 content（胶囊在顶部）在窗口里正确对齐：
    // - 收起(68)：只显示顶部胶囊，content 向下偏移 -62（底部 62px 被裁到窗口外下方）
    // - 展开(130)：content 归位，胶囊+按钮全显示
    func alignFloatContent(expanded: Bool) {
        guard let container = floatPanel.contentView else { return }
        let winH = expanded ? floatExpandedH : floatCollapsedH
        // container 始终 130 高，顶部对齐窗口顶部
        container.frame = NSRect(x: 0, y: winH - floatExpandedH, width: floatW, height: floatExpandedH)
    }

    // JS 消息回调
    func userContentController(_ uc: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "exportBackup", let body = message.body as? [String: String], let text = body["text"] {
            let panel = NSSavePanel()
            panel.nameFieldStringValue = body["name"] ?? "考研任务台备份.json"
            panel.allowedContentTypes = [.json]
            panel.beginSheetModal(for: window) { response in
                guard response == .OK, let url = panel.url else { return }
                do {
                    try text.write(to: url, atomically: true, encoding: .utf8)
                    self.webView.evaluateJavaScript("toast('备份已导出')", completionHandler: nil)
                } catch {
                    self.webView.evaluateJavaScript("toast('导出失败，请更换保存位置')", completionHandler: nil)
                }
            }
            return
        }
        if message.name == "timerBridge", let state = message.body as? [String: Any],
           let data = try? JSONSerialization.data(withJSONObject: state), let json = String(data: data, encoding: .utf8) {
            latestTimerJSON = json
            floatWebView?.evaluateJavaScript("window.__receiveTimerState && window.__receiveTimerState(\(json));", completionHandler: nil)
            return
        }
        if message.name == "floatBridge", let body = message.body as? [String: String],
           body["action"] == "command", let cmd = body["cmd"], let requestId = body["requestId"],
           let data = try? JSONSerialization.data(withJSONObject: [cmd, requestId]), let args = String(data: data, encoding: .utf8) {
            let js = "(async()=>{const [cmd,id]=\(args);try{const result=await window.__taskdeskFloatCommand(cmd);return JSON.stringify({id,...result})}catch(e){return JSON.stringify({id,ok:false,error:'主窗口操作失败'})}})()"
            webView.callAsyncJavaScript("return await " + js, arguments: [:], in: nil, in: .page) { [weak self] result in
                let json: String
                switch result {
                case .success(let value): json = value as? String ?? "{\"ok\":false,\"error\":\"主窗口未响应\"}"
                case .failure: json = "{\"ok\":false,\"error\":\"主窗口未响应\"}"
                }
                self?.floatWebView?.evaluateJavaScript("window.__taskdeskCommandResult && window.__taskdeskCommandResult(\(json));", completionHandler: nil)
            }
            return
        }
        guard message.name == "floatBridge" else { return }
        let body = "\(message.body)"
        if body == "ready" {
            if let json = latestTimerJSON { floatWebView?.evaluateJavaScript("window.__receiveTimerState && window.__receiveTimerState(\(json));", completionHandler: nil) }
            webView?.evaluateJavaScript("typeof publishTimerState==='function' && publishTimerState();", completionHandler: nil)
            return
        }
        if body == "hide" { floatPanel?.orderOut(nil); return }
        if body == "expand" || body == "collapse" || body == "toggle" {
            let willExpand = (body == "toggle") ? !floatExpanded : (body == "expand")
            setFloatExpanded(willExpand)
        }
    }

    func setFloatExpanded(_ expanded: Bool) {
        guard floatExpanded != expanded, let panel = floatPanel else {
            floatExpanded = expanded; return
        }
        floatExpanded = expanded
        var f = panel.frame
        let newH = expanded ? floatExpandedH : floatCollapsedH
        let dh = newH - f.height
        // 顶边不动：Cocoa 里高度增加时 origin.y 要减少同样值
        f.origin.y -= dh
        f.size.height = newH
        panel.setFrame(f, display: true, animate: true)
        alignFloatContent(expanded: expanded)
    }

    func syncFloatVisibility() {
        guard !floatRequestPending, let url = URL(string: origin + "/api/float") else { return }
        floatRequestPending = true
        var request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData)
        request.timeoutInterval = 3
        URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
            let json = data.flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [String: Any]
            let enabled = json?["enabled"] as? Bool
            DispatchQueue.main.async {
                guard let self = self else { return }
                self.floatRequestPending = false
                guard let enabled = enabled, let panel = self.floatPanel else { return }
                if enabled && !panel.isVisible { panel.orderFrontRegardless() }
                if !enabled && panel.isVisible { panel.orderOut(nil) }
            }
        }.resume()
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        window.makeKeyAndOrderFront(nil)
        return true
    }

    private func startupError(_ message: String) -> Bool {
        let alert = NSAlert()
        alert.messageText = "考研任务台未能启动"
        alert.informativeText = message
        alert.addButton(withTitle: "关闭")
        alert.runModal()
        return false
    }

    private func serverStatus(basePath: String, dataPath: String) -> (connected: Bool, valid: Bool) {
        guard let url = URL(string: origin + "/api/health") else { return (false, false) }
        let semaphore = DispatchSemaphore(value: 0)
        var connected = false
        var valid = false
        var request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData)
        request.timeoutInterval = 1
        let session = URLSession(configuration: .ephemeral)
        let task = session.dataTask(with: request) { data, response, error in
            connected = response != nil
            if let data = data,
               let health = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
               health["ok"] as? Bool == true,
               health["version"] as? String == "2026-12-01.1",
               let project = health["project"] as? String,
               let directory = health["dataDirectory"] as? String {
                valid = URL(fileURLWithPath: project).resolvingSymlinksInPath().path == basePath &&
                    URL(fileURLWithPath: directory).resolvingSymlinksInPath().path == dataPath
            }
            semaphore.signal()
        }
        task.resume()
        semaphore.wait()
        session.finishTasksAndInvalidate()
        return (connected, valid)
    }

    func startServer(basePath: String) -> Bool {
        let root = URL(fileURLWithPath: basePath).resolvingSymlinksInPath().path
        let environment = ProcessInfo.processInfo.environment
        let rawDataPath = environment["TASKDESK_DATA_DIR"] ?? root + "/data"
        let dataPath = URL(fileURLWithPath: (rawDataPath as NSString).expandingTildeInPath).resolvingSymlinksInPath().path
        let status = serverStatus(basePath: root, dataPath: dataPath)
        if status.valid { return true }
        if status.connected {
            return startupError("端口 \(port) 已被其他服务或另一个任务台占用。请用 python3 tools/start.py --native --port 8900 启动。现有服务未被停止。")
        }
        guard FileManager.default.fileExists(atPath: dataPath + "/taskdesk_data.json") else {
            return startupError("尚未初始化数据。请先在项目目录运行 python3 tools/init_data.py，再运行 python3 tools/start.py --native。")
        }
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/env")
        process.arguments = [environment["TASKDESK_PYTHON"] ?? "python3", root + "/src/server.py"]
        process.currentDirectoryPath = root
        var childEnvironment = environment
        childEnvironment["TASKDESK_PORT"] = String(port)
        childEnvironment["TASKDESK_DATA_DIR"] = dataPath
        process.environment = childEnvironment
        let logPath = dataPath + "/native.log"
        if !FileManager.default.fileExists(atPath: logPath) {
            FileManager.default.createFile(atPath: logPath, contents: nil)
        }
        let log = FileHandle(forWritingAtPath: logPath)
        log?.seekToEndOfFile()
        process.standardOutput = log ?? FileHandle.nullDevice
        process.standardError = log ?? FileHandle.nullDevice
        do {
            try process.run()
            serverProcess = process
        } catch {
            return startupError("无法启动 Python。请安装 Python 3.9 或更新版本，或用 TASKDESK_PYTHON 指定解释器。")
        }
        for _ in 0..<40 {
            let current = serverStatus(basePath: root, dataPath: dataPath)
            if current.valid { return true }
            if !process.isRunning || current.connected { break }
            Thread.sleep(forTimeInterval: 0.1)
        }
        if process.isRunning { process.terminate() }
        return startupError("服务未正确启动。请检查数据目录中的 native.log；主记录不会被重新初始化。")
    }

    func applicationWillTerminate(_ notification: Notification) {
        floatTimer?.invalidate()
        if let process = serverProcess, process.isRunning { process.terminate() }
    }

    // Opt-in release verification captures this WKWebView without screen-recording access.
    func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) {
        // The floating page has its own document and must follow a main-page refresh.
        if view === webView { floatWebView?.reloadFromOrigin() }
        guard ProcessInfo.processInfo.environment["TASKDESK_VERIFY"] == "1", view === webView else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
            let root = Bundle.main.bundleURL.resolvingSymlinksInPath().deletingLastPathComponent().deletingLastPathComponent()
            let directory = root.appendingPathComponent("docs/verification")
            let js = "JSON.stringify({ready:typeof _dataReady!=='undefined'&&_dataReady,writable:typeof _serverWritable!=='undefined'&&_serverWritable,errors:typeof ERROR_LOG!=='undefined'?ERROR_LOG:[],revision:typeof DB!=='undefined'?DB._revision:null,videos:typeof CHAPTERS!=='undefined'?CHAPTERS.reduce((n,c)=>n+c.v.length,0):0,exportBridge:!!window.webkit?.messageHandlers?.exportBackup,time:document.getElementById('timeText')?.textContent,timer:typeof T!=='undefined'?T:null})"
            view.evaluateJavaScript(js) { result, error in
                let text = (result as? String) ?? String(describing: error)
                try? text.write(to: directory.appendingPathComponent("native-status.json"), atomically: true, encoding: .utf8)
            }
            self.floatWebView?.evaluateJavaScript("JSON.stringify({time:document.getElementById('time')?.textContent,phase:document.getElementById('phase')?.textContent,disabled:document.getElementById('btn')?.disabled,linked:typeof nativeLinked!=='undefined'&&nativeLinked,state:typeof latestState!=='undefined'?latestState:null})") { result, error in
                if let text = result as? String { try? text.write(to: directory.appendingPathComponent("native-mini-status.json"), atomically: true, encoding: .utf8) }
            }
            view.takeSnapshot(with: nil) { image, error in
                guard let image = image, let tiff = image.tiffRepresentation,
                    let bitmap = NSBitmapImageRep(data: tiff), let png = bitmap.representation(using: .png, properties: [:]) else { return }
                try? png.write(to: directory.appendingPathComponent("native-window.png"))
            }
        }
    }

    // MARK: - WKNavigationDelegate
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
            if let url = URL(string: self.origin + "/index.html") {
                webView.load(URLRequest(url: url))
            }
        }
    }

    // 判断是否为需要交给系统浏览器打开的外部链接（非本地 App 页面）
    private func isExternalURL(_ url: URL) -> Bool {
        guard let scheme = url.scheme?.lowercased() else { return false }
        guard scheme == "http" || scheme == "https" else { return false }
        // localhost / 127.0.0.1 是 App 自己的页面，内部导航，不算外部
        let host = url.host?.lowercased() ?? ""
        if host == "localhost" || host == "127.0.0.1" { return false }
        return true
    }

    // 拦截 target=_blank / 普通跳转：外部链接用系统默认浏览器打开
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = navigationAction.request.url, isExternalURL(url) {
            NSWorkspace.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    // MARK: - WKUIDelegate: 处理 window.open（target=_blank 会触发）
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url {
            if isExternalURL(url) {
                NSWorkspace.shared.open(url)
            } else {
                // 本地页面在同一 WKWebView 内加载，不新开窗口
                webView.load(navigationAction.request)
            }
        }
        return nil
    }

    // MARK: - WKUIDelegate: 文件选择器
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.allowedContentTypes = [.json, .image]

        panel.begin { response in
            if response == .OK {
                completionHandler(panel.urls)
            } else {
                completionHandler(nil)
            }
        }
    }
}

// 启动应用
let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
