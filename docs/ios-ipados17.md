# iOS / iPadOS 17 app

## English

This branch adds a SwiftUI + WKWebView app reusing the React learning activities. Electron remains the macOS app. The mobile app includes all 10 scenes, listening games, five offline voice packs, voice/volume settings and device-local learning history. It makes no OpenAI requests at runtime.

Minimum OS: **iOS / iPadOS 17**. This includes iPad Pro 12.9-inch (2nd generation) running iPadOS 17, and iPhone XS/XR or newer. **iPhone X cannot run iOS 17 and is excluded.** The deployment target does not mean every device has been physically tested.

### Get this version

```bash
git clone --branch feature/ios-ipados17 https://github.com/davidtoby/Matthew-Kids-English.git
cd Matthew-Kids-English
```

For an existing clone, commit or stash local changes first, then run `git fetch origin` and `git switch --track origin/feature/ios-ipados17` (or `git switch feature/ios-ipados17` if the local branch already exists).

### Prepare and run on a Mac

Install Xcode and its iOS Simulator runtime, Node.js and Python 3. From this branch's project directory:

```bash
npm ci
# Follow README for API key setup and audio generation on a fresh checkout:
npm run openai:setup
npm run audio:openai
npm run audio:marin
npm run audio:prepare
npm run ios:prepare
npm run verify
npm run test:ios:native
npm run ios:build
npm run ios:open
```

Existing valid WAV files are reused. OpenAI generation can incur API charges; it is unnecessary when the audio packs already exist. The API key stays on the Mac in ignored `.env.local`; it is never embedded in the app. `ios:prepare` checks all voice clips and copies the compiled web UI into ignored `ios/Generated`. Repeat it after UI, content or audio changes, before rebuilding in Xcode.

In Xcode choose **MatthewKidsEnglish**, select an installed iPhone/iPad simulator, and press **⌘R**. A generic simulator build checks compilation but does not launch the app. For a physical device, connect and trust it, select your own development Team under Signing & Capabilities and use a unique bundle identifier if needed. Device installation requires signing; do not commit personal signing settings.

Tap picture cards to play speech; try the toilet shortcuts, a listening game and each voice in the parent area. Close/reopen the app to check history and settings. Repeat on an iPhone and iPad, in portrait and landscape. The native Home button returns to the welcome screen.

Use **家长：照片** in the navigation bar to select an optional welcome image. Only the selected photo is copied to the app's private device storage, resized and re-encoded as JPEG; the original Mac `photo/` directory is never packaged. No upload is implemented. Device backups follow the user's OS settings. Reinstalling/removing app data removes these local settings and photos.

### Current local validation

Xcode 27.1 simulator build succeeded. The app was launched in an iPad Pro 13-inch (M5), iPadOS 26.5 simulator; welcome, scene exploration and listening-game screens were opened. The project owner subsequently tested the local version and reported no issues on 25 October 2026. The tested device and OS were not specified; this does not establish coverage of every supported device or iOS 17.

### Validation scope

`test:ios:native` runs the actual Foundation persistence and local-resource code on macOS: restart persistence, invalid updates, corrupted storage recovery, origin/path restrictions and audio byte ranges. `verify` covers the shared React/content/audio logic. `ios:build` compiles the simulator application with signing disabled. These checks do not replace playback, touch, photo-picker and lifecycle testing in a running simulator or on actual devices. iOS 17 and the named older devices still require runtime acceptance testing.

Build resources, WAV files, DerivedData, API keys and personal photos are ignored by Git. Only source, project configuration, documentation and tests belong in commits.

## 中文

本分支新增 **SwiftUI + WKWebView** 移动端，复用 React 学习界面；macOS 版本继续使用 Electron。包含 10 个场景、听音小游戏、5 套离线声音、声音/音量设置及设备内学习记录，使用时不调用 OpenAI。

最低版本为 **iOS / iPadOS 17**：支持升级至 iPadOS 17 的 iPad Pro 12.9 英寸第二代，以及 iPhone XS/XR 和更新机型。**iPhone X 无法升级 iOS 17，因此不在支持范围内。** 设置最低版本不代表已对所有设备完成真机验证。

### 获取本版本

首次下载可使用上面的 `git clone --branch feature/ios-ipados17` 命令。已有克隆请先提交或暂存本地修改，再执行 `git fetch origin` 和 `git switch --track origin/feature/ios-ipados17`；已有同名本地分支时直接 `git switch feature/ios-ipados17`。

### 在 Mac 上准备和运行

安装 Xcode、可用的 iOS Simulator 运行环境、Node.js 和 Python 3。进入本分支的项目目录，按英文部分命令执行。全新下载需要先按 README 配置 API Key 并生成音频；已有完整 WAV 文件可直接执行 `npm run ios:prepare`。OpenAI 音频生成可能产生 API 费用，App 日常播放无需 Key 或联网。

`npm run ios:open` 打开工程后，选择 **MatthewKidsEnglish** 和已安装的 iPhone/iPad 模拟器，按 **⌘R**。`ios:build` 只是编译，不会自动启动。真机运行需要连接并信任设备，在 Signing & Capabilities 中选择自己的开发 Team，必要时使用独立 Bundle Identifier。不要提交个人签名设置。

每次修改页面、场景或音频后，重新运行 `npm run ios:prepare`，再由 Xcode 构建。API Key 只保留在 Mac 的 `.env.local`，不进入 App；音频和页面复制到 Git 忽略的 `ios/Generated`。

运行后检查：首页图片卡片播放、如厕快捷短句、听音游戏、家长区域切换声音、调整音量，以及退出重开后的记录恢复。分别检查 iPhone/iPad 和横竖屏。原生“首页”按钮可直接回首页。

顶部 **家长：照片** 可选择欢迎照片，仅将所选照片缩小、重新编码后保存在当前设备 App 私有目录，不上传、不打包 Mac 的 `photo/`。系统设备备份遵循用户设置。删除 App 数据或重新安装会清除本地记录和照片。

### 本次本地验证

已通过 Xcode 27.1 模拟器编译，并在 iPad Pro 13 英寸（M5）、iPadOS 26.5 模拟器启动，打开首页、场景及听音游戏。项目维护者随后于 2026 年 10 月 25 日完成本地试用，反馈无问题。此次未注明测试设备和系统版本，不代表已覆盖全部适配机型及 iOS 17。

### 测试范围

`npm run test:ios:native` 检查真实的原生存储和本地资源代码，包括持久化、非法操作、损坏恢复、路径限制和音频分段读取。`npm run verify` 检查共享代码；`npm run ios:build` 检查模拟器编译。它们不能替代实际运行中的声音、触控、照片选择和前后台切换验收；iOS 17 及上述旧机型仍需运行验证。

提交内容仅包括源码、工程配置、说明和测试。音频、构建产物、DerivedData、照片和 API Key 均不提交。
