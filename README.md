# Matthew Kids English

[English](#english) · [中文](#中文)

## English

### A little English, a little adventure

Matthew Kids English is a parent-guided English-learning app for **macOS, iOS and iPadOS** for a young child settling into an English-speaking nursery. It began with Matthew, aged three, who had recently moved from China to the UK. The aim is to help children understand everyday nursery language, ask for help and feel more comfortable joining in.

**Contributions are welcome!** Help improve the pictures, learning activities, accessibility, speech, code and tests. Teachers, parents, designers and developers all have something valuable to contribute. Start with an issue or a small pull request; you do not need to build a whole feature.

This is a **public repository**: anyone can browse, download, clone and fork it. To propose changes, push commits to your own fork and open a pull request. Direct pushes to this repository remain limited to authorized collaborators; maintainers review and merge contributions.

### What is included

- **10 scenes and 43 expressions**: greetings, singing and warm-up, garden play, indoor play, fruit time, tidying, stories, lunch, going home, and toilet support.
- A generic welcome illustration, optional local-only personal photo and large clickable picture cards.
- Scene exploration and short listening games with two picture choices, gentle feedback, replay and skip controls.
- Direct home-screen requests: **“I need a wee, please.”** and **“I need a poo, please.”**
- A parent area with Chinese explanations, offline practice suggestions, voice selection, volume and local history.
- Five selectable offline voice packs on all platforms: Shelley, Flo and Daniel generated on macOS; OpenAI Coral; and **OpenAI Marin with Sincere delivery instructions**.

“Fruit & *coffee time*” follows the family's description of the nursery's fruit-break name; it does not suggest giving coffee to children. The app is intended for short, accompanied sessions of about 5–8 minutes, without compulsory speaking, scores or timers.

### Platforms

**The `main` branch includes all three platforms.** Clone main for either the desktop or mobile app; no feature-branch checkout is needed.

| App | Supported target | Implementation |
| --- | --- | --- |
| macOS | Apple Silicon Mac; original test machine: M3 Pro MacBook | Electron + shared React UI |
| iOS | iOS 17+, iPhone XS/XR and newer compatible models | SwiftUI + WKWebView + shared React UI |
| iPadOS | iPadOS 17+, including iPad Pro 12.9-inch (2nd generation) running iPadOS 17 | SwiftUI + WKWebView + shared React UI |

**iPhone X is excluded:** it cannot run iOS 17. The older iPad is supported on iPadOS 17; it is not required to run the latest iPadOS. Compilation and an iPadOS 26.5 simulator smoke test passed, and the project owner reported successful local testing. This does not establish real-device coverage of every listed model or OS version. See [mobile setup and testing](docs/ios-ipados17.md).

### Requirements

| Requirement | Notes |
| --- | --- |
| Development Mac | macOS is needed for Electron/macOS voice preparation and for Xcode mobile builds; the original development machine is an M3 Pro MacBook. |
| Xcode (mobile only) | Install Xcode with an iOS SDK and a usable simulator runtime. For physical iPhone/iPad installation, configure your development Team and device signing. Mobile deployment target: iOS/iPadOS 17. |
| Node.js and npm | Node.js 22 LTS or 24 LTS is recommended. |
| Python 3 | Used by the hidden-input API key setup tool and its tests. |
| Git | Recommended for cloning, updating and contributing. A ZIP download can run without Git. |
| macOS English voices | Daniel, Flo (English (UK)) and Shelley (English (UK)); missing voices may need to be downloaded in macOS accessibility speech settings. |
| OpenAI API access | Needed to generate the Coral and Marin audio packs on a fresh checkout. API usage is billed separately from ChatGPT subscriptions. |
| Internet connection | Required for dependency installation and initial OpenAI audio generation. Prepared playback works offline on macOS, iPhone and iPad. |

Check your tools:

```bash
node --version
npm --version
python3 --version
git --version
say -v '?'
```

### 1. Get the code

**Clone the main repository**:

```bash
git clone https://github.com/davidtoby/Matthew-Kids-English.git
cd Matthew-Kids-English
npm ci
```

**Fork and clone** if you plan to contribute. Click **Fork** on GitHub, replace `YOUR_USERNAME` below with your account, then run:

```bash
git clone https://github.com/YOUR_USERNAME/Matthew-Kids-English.git
cd Matthew-Kids-English
git remote add upstream https://github.com/davidtoby/Matthew-Kids-English.git
npm ci
```

**Download a ZIP** using GitHub's **Code → Download ZIP**, extract it, open Terminal in the extracted project folder, then run `npm ci`. ZIP downloads do not contain Git history and cannot be updated with `git pull`; clone the repository if you want that workflow.

Use `npm ci` with the committed `package-lock.json`. When deliberately changing dependencies, use `npm install` and include the updated lockfile in your pull request.

### 2. Configure your OpenAI API key

1. Sign in to the [OpenAI API platform](https://platform.openai.com/) using your OpenAI account.
2. Configure API billing in the [billing settings](https://platform.openai.com/settings/organization/billing/overview). A ChatGPT subscription does not include API usage.
3. Create a project secret key on the [API Keys page](https://platform.openai.com/api-keys). Ensure its project permissions allow speech generation.
4. In your **local interactive Terminal**, inside the project folder, run:

```bash
npm run openai:setup
npm run openai:check
```

Paste the key at the hidden prompt and press Return. It is saved to the project's `.env.local` with owner-only read/write permissions (`0600`). Existing unrelated settings are preserved. The check reports whether a key can be found; **it does not validate the key online, check credit or make a billable request**.

The build-time helper reads `OPENAI_API_KEY` from the process environment first, then `.env.local`. If a previously exported key is overriding your new local key, run `unset OPENAI_API_KEY` in that Terminal and try again. Automation can supply the environment variable through a secret manager without writing a file.

**Never put a real key in source code, a pull request, a screenshot or a chat message.** Do not use a `VITE_` prefix for it. Local environment files are ignored by Git and excluded from the app's packaging file list. The key is used only by the audio-generation scripts, not the app's renderer. Anyone cloning or forking the repository must configure their own key.

### 3. Generate the offline voices

Generated audio is intentionally **not stored in Git**. A fresh checkout currently needs **both OpenAI voice packs**, even if you later choose a macOS voice, because startup and verification check every configured voice.

Optional previews, each of which can incur API usage:

```bash
# Coral
npm run audio:preview && afplay assets/audio/openai-coral/preview.wav

# Marin with Sincere delivery
npm run audio:preview:marin && afplay assets/audio/openai-marin/preview.wav
```

Generate the complete packs and prepare the macOS voices:

```bash
npm run audio:openai
npm run audio:marin
npm run audio:prepare
```

Each OpenAI pack currently contains 43 expressions. Valid existing files are reused, so rerunning a command only requests missing or invalid files. A failed request may still have consumed API usage; caching is not a guarantee of zero cost after a failure. Preview files do not replace the complete packs.

Marin's **Sincere** style is implemented through instructions: warm, genuine, clear and conversational, with British English and a slightly slower pace. It is not a separate API parameter or a promise to reproduce a particular OpenAI.fm sample exactly. All voices are synthetic, not human recordings.

The scripts send the English text to OpenAI. They do not send photos or learning history; the preview text includes Matthew's first name. Files are written under `assets/audio/<voice-id>/`. After preparation, the app plays these files locally without API requests or playback-related API charges. Normal startup never automatically calls a paid speech endpoint.

### 4. Run on macOS

```bash
npm run verify
npm start
```

`npm start` checks/prepares local audio, checks TypeScript, builds the interface and opens Electron. No separate server is needed.

### 5. Run on iPhone or iPad

After completing dependency installation and audio preparation above, run these commands **on the Mac**, from the same main checkout:

```bash
npm run ios:prepare
npm run test:ios:native
npm run ios:build
npm run ios:open
```

`ios:prepare` builds the shared UI, validates all five audio packs and copies offline resources into `ios/Generated`. In Xcode choose the **MatthewKidsEnglish** scheme, select an installed iPhone or iPad simulator, and press **⌘R**. `ios:build` only compiles for a generic simulator; it does not launch one. Install a simulator runtime through Xcode if none is available.

For a physical iPhone/iPad, connect and trust the device, select your own Team under **Signing & Capabilities**, select the device as the run destination and press **⌘R**. A unique bundle identifier may be needed. Do not commit personal signing settings. The repository provides source, not an App Store/TestFlight release or a ready-to-install IPA.

All five voices are bundled as WAV files: iPhone/iPad does not need macOS system voices or an OpenAI API key at runtime. Keep the key on the build Mac only. Repeat `npm run ios:prepare` after changing shared UI, scene content or audio, then rebuild in Xcode. See [the mobile guide](docs/ios-ipados17.md) for detailed acceptance checks.

### 6. Use the learning activities (all platforms)

1. Choose a nursery scene from the home screen. The nine daily scenes follow Matthew's routine, but they can be opened in any order.
2. Click a picture to hear its expression. Use **Listen & find** for a short listening game; press the listening button, then select a picture. Replay, skip or return whenever needed.
3. Use the separate toilet shortcuts or toilet scene to practise telling a teacher before the need becomes urgent.
4. Open **家长空间** (parent area) → **选择英语声音** (voice selection). Select **OpenAI Marin · Sincere 女声**, Coral or a system voice, then use **试听 Hello** to compare. The selection and volume persist locally; previews do not count as learning exposure.
5. Clear local records from the parent area if needed. Clearing also restores the default voice and volume. Clicks and correct answers are not treated as proof of mastery.

The child-facing activities use English; parent explanations and some controls currently use Chinese. Localization improvements are welcome. On macOS, learning history is stored in `learning.json` under Electron's `app.getPath('userData')`. On iPhone/iPad, history, voice and volume are stored in the app's private Application Support directory. Records stay outside the source folder and are not uploaded by the app.

### Optional private welcome photo

No personal photo is needed to run the app. A fresh download shows a generic train illustration. Personal photos are **never uploaded by the app, committed to Git or included in new app packages**.

**macOS:** For a development checkout, create the ignored directory `photo/` and place your own photo at `photo/welcome.jpg`, `photo/welcome.jpeg` or `photo/welcome.png`, then restart the desktop app. The original family's local filename is still recognized for backward compatibility. Do not put personal images under `assets/` or use a public image-hosting URL.

For an installed `.app`, place the image in `photo/welcome.jpg` (or the supported PNG/JPEG equivalents) under Electron's local `userData` directory. This local user photo takes precedence over a development photo. The desktop process reads only these fixed filenames and serves them through the local app protocol; the renderer does not receive an arbitrary filesystem path. Browser preview uses the generic illustration.

**iPhone/iPad:** Tap **家长：照片** (the photo icon) in the native navigation bar. The system picker lets you choose a welcome image; the selected image is resized, re-encoded as JPEG and stored inside this app on that device. The Mac `photo/` directory is not copied to mobile builds. Photos are not uploaded by the app; system backups follow your device settings. Removing app data also removes its local photo and learning history.

Unlike an API key, a photo must be displayed to the local app user. Keeping it outside Git and the installer protects repository and package distribution, but someone with access to the device or a screenshot can still see it. To share builds, rebuild using the current code; old packages may contain an earlier bundled photo.

The public repository starts with a clean, photo-free history. The earlier repository containing photos remains a separate **private archive**, outside this public repository; it must not be made public or merged back into this history.

### Development and packaging

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite browser preview. Desktop persistence is unavailable in this mode. |
| `npm run build` | TypeScript check and production interface build. |
| `npm run desktop` | Open Electron against an existing `dist/` build; does not rebuild or prepare audio. |
| `npm run test:secrets` | Local key setup and loader tests. |
| `npm test` | Content, real audio assets, storage, playback and speech-request tests. Audio preparation is required. |
| `npm run test:ui` | React interaction tests. |
| `npm run verify` | Secret tests, Node tests, UI tests, type checking and build. |
| `npm run pack` | Prepare audio, verify, then package a macOS ARM64 `.app` under `release/`. |
| `npm run ios:prepare` | Build the shared UI and prepare complete offline iPhone/iPad resources. |
| `npm run test:ios:native` | Test native persistence, corruption recovery, resource access and WAV byte ranges on the Mac. |
| `npm run ios:build` | Compile the iOS/iPadOS simulator app without signing; does not launch it. |
| `npm run ios:open` | Open the Xcode project for simulator or signed physical-device runs. |

The local `.app` is not configured for Apple signing or notarization. Packaging does not mean Gatekeeper distribution checks have passed. Build output and generated audio stay out of commits; audio is included in the packaged app.

### Update an existing checkout

Commit or stash your own work before integrating upstream changes. On a direct clone with no local divergence:

```bash
git switch main
git pull --ff-only origin main
npm ci
npm run audio:openai
npm run audio:marin
npm run audio:prepare
npm run verify
npm start
```

For a fork with the `upstream` remote configured:

```bash
git fetch upstream
git switch main
git merge --ff-only upstream/main
git push origin main
```

For iPhone/iPad updates, run `npm run ios:prepare` after the dependency/audio/verification commands, rebuild and run from Xcode; `npm start` opens only the macOS app.

Then run the dependency/audio/verification commands above. If fast-forward integration fails, inspect the divergence and resolve it deliberately; do not force-push or discard local changes blindly. Keep `.env.local` and generated audio local—Git updates do not supply them.

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| Repository not found or clone denied | Check the repository URL and network connection. Authenticate with GitHub when pushing to your own fork. |
| Missing key | Run `npm run openai:setup`, then `npm run openai:check` in the project folder. |
| OpenAI 401 / 403 | Check the key, project and speech permissions. |
| OpenAI 429 | Check API credit/quota and rate limits, then retry when appropriate. |
| Connection failure | Check your local network/proxy access to `api.openai.com`. |
| Missing Marin or Coral WAV / startup blocked | Run `npm run audio:marin` or `npm run audio:openai`, then `npm run audio:prepare`. All five voice packs must be complete. |
| macOS voice generation fails | Check `say -v '?'`, install the required British voices, and run generation in your local Terminal rather than a restricted execution environment. |
| `Truncated WAV chunk` or invalid audio | Use the latest code and regenerate the affected pack. The OpenAI generator now wraps raw PCM with accurate WAV lengths. Invalid cached files are regenerated. |
| Playback is silent | Check the device output/volume and parent-area volume; verify the audio packs. For mobile, rerun `ios:prepare`, rebuild in Xcode and tap a picture to start speech. |
| Mobile simulator unavailable | Install a compatible simulator runtime in Xcode and check available disk space. |
| Mobile signing error | Select your development Team and an appropriate bundle identifier; use an unsigned simulator build when no device signing is configured. |
| Mobile content missing or stale | Run `npm run ios:prepare`, then rebuild in Xcode. `npm run ios:open` does not prepare resources. |

The current speech generator uses `gpt-4o-mini-tts`. The [OpenAI speech guide](https://developers.openai.com/api/docs/guides/text-to-speech) currently announces shutdown of this model on **6 January 2027**. Existing generated audio remains usable offline, but generation will need an API migration. ChatGPT voices such as Maple and Juniper are not selectable voices in the speech endpoint used here.

### Contribute

1. Open an issue with a concrete bug, content suggestion or small improvement. Remove personal data from logs and screenshots.
2. Fork the repository, or work in an authorized clone; create a focused branch, for example `git switch -c feat/clearer-picture-cards`.
3. Make the change, add or update relevant tests, and run `npm run verify`. For mobile changes also run `npm run test:ios:native`, `npm run ios:prepare` and `npm run ios:build`; manually test the affected app on iPhone/iPad simulators or devices. Check sound, offline use, portrait/landscape layout and local data recovery on the relevant platform.
4. Create a focused Git commit for each change and open a pull request describing what changed and how you tested it. If a check is blocked, say so explicitly.

Good first contributions include clearer scene illustrations, natural child-friendly language, accessibility, localization and setup reliability. Keep existing expression IDs stable where possible to preserve history. When adding expressions, include picture assets and regenerate **every** configured voice pack. If changing the text or delivery of an existing expression, invalidate/remove its old generated files before regenerating: the current cache only checks audio validity, not text or style changes.

Useful paths:

| Path | Responsibility |
| --- | --- |
| `content/scenes.json` | Scene order, expressions, Chinese meanings and parent tips. |
| `content/voices.json` | Voice IDs, labels and API voice/style configuration. |
| `src/` | React interface, listening rounds and audio playback. |
| `electron/` | Desktop window, restricted bridge and local storage. |
| `ios/` | SwiftUI/WKWebView app, Xcode project and native tests; generated resources and DerivedData are ignored. |
| `scripts/` | Hidden key setup and offline audio generation/validation. |
| `assets/images/` | Public illustrations only. |
| `photo/` | Optional local-only welcome photo; the entire directory is ignored by Git. |
| `tests/` | Automated regression tests. |
| `docs/` | Product design, technical design and implementation notes. |

Do not commit `.env*`, API keys, `node_modules/`, `dist/`, `release/`, `ios/Generated/`, `ios/DerivedData/`, generated WAV files, signing credentials or packaged apps. Source image assets are separate from build output. Personal photos are not included in this public repository or its clean public history; keep your own photo outside public assets. No license file has been added yet; do not assume the code or photos have an open-source redistribution license.

---

## 中文

### 每天一点英语，一起探索幼儿园

Matthew Kids English 是一款家长陪伴使用、支持 **macOS、iOS 和 iPadOS** 的幼儿英语 App。它起源于三岁的 Matthew 从中国来到英国、开始适应英语 Nursery 的实际需要，帮助孩子听懂常用指令、表达需求，并更安心地参与活动。

**欢迎大家一起来优化仓库、提交代码！** 无论你是家长、老师、设计师还是开发者，都欢迎改进插画、教学表达、交互、无障碍、语音和测试。可以先提一个 Issue 或小范围的 Pull Request，不必一次完成整个功能。

这是一个**公开仓库**：任何人都可以浏览、下载、克隆和 Fork。欢迎把修改提交到自己的 Fork，再发起 Pull Request。原仓库仍仅允许获授权的协作者直接推送，由维护者审核并合并贡献。

### 已有功能

- **10 个场景、43 个表达**：入园问好、唱歌热身、花园、室内游戏、水果、整理、故事、午饭、回家，以及独立如厕场景。
- 通用欢迎插画、可选本机私人照片、大图片按钮、场景探索和两图选择的听音小游戏。
- 首页直接播放 **“I need a wee, please.”（我要尿尿）**、**“I need a poo, please.”（我要拉屎）**。
- 家长中文提示、线下陪练建议、声音选择、音量与本地记录。
- 三端均提供五套离线声音：在 macOS 生成的 Shelley、Flo、Daniel，以及 OpenAI Coral 和 **Marin · Sincere**。

“Fruit & *coffee time*” 沿用家长提供的园内水果时间叫法，不是让孩子喝咖啡。建议家长陪同，每次约 5–8 分钟，不强迫开口、不计分、不倒计时。

### 支持平台

**`main` 分支已包含三个平台的代码**，直接克隆 main 即可，不再需要切换移动端功能分支。

| App | 适配目标 | 实现 |
| --- | --- | --- |
| macOS | Apple Silicon Mac，最初测试机器为 M3 Pro MacBook | Electron + 共用 React 界面 |
| iOS | iOS 17+，iPhone XS/XR 及更新的兼容机型 | SwiftUI + WKWebView + 共用 React 界面 |
| iPadOS | iPadOS 17+，包括运行 iPadOS 17 的 iPad Pro 12.9 英寸第二代 | SwiftUI + WKWebView + 共用 React 界面 |

**不包含 iPhone X**，因为它无法升级至 iOS 17。上述旧款 iPad 运行 iPadOS 17 即可，不要求升级最新系统。已通过编译和 iPadOS 26.5 模拟器基础运行验证，维护者反馈本地试用无问题；不代表已经覆盖所有机型和系统的真机测试。详细步骤见 [移动端说明](docs/ios-ipados17.md)。

### 环境要求

| 项目 | 说明 |
| --- | --- |
| 开发用 Mac | Electron/macOS 配音准备与 Xcode 移动端构建均在 Mac 上完成，最初开发机器为 M3 Pro MacBook。 |
| Xcode（仅移动端） | 安装 iOS SDK 和可用模拟器运行环境；真机安装需要配置开发 Team 和签名。移动端最低系统为 iOS/iPadOS 17。 |
| Node.js / npm | 建议 Node.js 22 LTS 或 24 LTS。 |
| Python 3 | 密钥隐藏录入工具及相关测试需要。 |
| Git | 克隆、更新、贡献代码时使用；下载 ZIP 运行不要求 Git。 |
| 系统声音 | Daniel、Flo (English (UK))、Shelley (English (UK))；缺失时需在 macOS 辅助功能的语音设置中下载。 |
| OpenAI API | 全新下载后需要生成 Coral 和 Marin 两套音频；API 与 ChatGPT 订阅分开计费。 |
| 网络 | 安装依赖、首次生成 OpenAI 配音时需要；资源齐备后 macOS、iPhone、iPad 均可离线播放。 |

可以先在终端检查：

```bash
node --version
npm --version
python3 --version
git --version
say -v '?'
```

### 1. 下载、克隆或 Fork

**直接克隆**：

```bash
git clone https://github.com/davidtoby/Matthew-Kids-English.git
cd Matthew-Kids-English
npm ci
```

**Fork 后克隆**，适合计划贡献代码的使用者。在 GitHub 点击 Fork，把下面的 `YOUR_USERNAME` 替换为自己的账号：

```bash
git clone https://github.com/YOUR_USERNAME/Matthew-Kids-English.git
cd Matthew-Kids-English
git remote add upstream https://github.com/davidtoby/Matthew-Kids-English.git
npm ci
```

**下载 ZIP**：在仓库页选择 **Code → Download ZIP**，解压后，在该目录打开终端并运行 `npm ci`。ZIP 没有 Git 历史，不能用 `git pull` 更新；需要持续更新或贡献时建议克隆。

依赖安装使用已提交的 `package-lock.json` 和 `npm ci`。只有主动调整依赖时才用 `npm install`，并一并提交锁文件变更。

### 2. 配置 OpenAI API Key

1. 使用 OpenAI 账号登录 [API 平台](https://platform.openai.com/)。
2. 在 [API 账单设置](https://platform.openai.com/settings/organization/billing/overview) 配置支付或额度；ChatGPT 订阅不包含 API 用量。
3. 在 [API Keys 页面](https://platform.openai.com/api-keys) 创建项目密钥，确认该项目允许调用语音生成接口。
4. 在项目目录的**本机交互式终端**执行：

```bash
npm run openai:setup
npm run openai:check
```

按提示粘贴密钥并回车，输入不会显示。工具将其写入本机 `.env.local`，权限为仅当前用户读写（`0600`），保留其他无关配置。检查命令仅报告能否找到密钥，**不验证在线权限、不检查余额，也不发起计费请求**。

生成脚本优先读取环境变量 `OPENAI_API_KEY`，其次读取 `.env.local`。如果旧环境变量覆盖了新密钥，可在当前终端执行 `unset OPENAI_API_KEY` 后重试。自动化环境也可以通过密钥管理工具提供环境变量，无需写入文件。

**不要把真实密钥放进源码、PR、截图或聊天消息。** 不要使用 `VITE_` 前缀保存密钥。本机环境文件被 Git 忽略，不会打包进 App；密钥仅由生成音频的脚本读取，不传给界面。Fork 或克隆的人需要配置自己的密钥。

### 3. 生成离线语音

生成的音频**不保存在 Git 中**。当前版本启动与验证会检查所有已配置声音，因此全新下载后需要先生成 **Coral 和 Marin 两套 OpenAI 音频**，即使之后只使用系统声音。

可先试听，以下生成命令会产生 API 用量：

```bash
# Coral
npm run audio:preview && afplay assets/audio/openai-coral/preview.wav

# Marin，Sincere 风格
npm run audio:preview:marin && afplay assets/audio/openai-marin/preview.wav
```

生成完整配音，并准备系统声音：

```bash
npm run audio:openai
npm run audio:marin
npm run audio:prepare
```

每套 OpenAI 声音目前包含 43 个表达。已有有效文件会复用，只生成缺少或损坏的文件；请求失败仍可能已产生用量，失败重试不能保证完全不重复计费。试听文件不能替代整套音频。

Marin 的 **Sincere** 风格通过配音指令实现：真诚、温暖、清晰、自然交流，要求英式英语和稍慢语速。它不是一个额外的 API 参数，也不承诺与 OpenAI.fm 某次试听完全相同。所有声音均为合成语音，不是真人录音。

生成时向 OpenAI 发送英文表达，不发送照片或学习记录；试听句子中包含 Matthew 的名字。音频保存在 `assets/audio/<声音 ID>/`，准备完成后本地播放不调用 API，也不产生播放相关的 API 费用。普通启动不会自动调用付费语音接口。

### 4. 在 macOS 启动

```bash
npm run verify
npm start
```

`npm start` 会检查和准备本地语音、检查 TypeScript、构建界面并打开 Electron，不需要另开服务器。

### 5. 在 iPhone / iPad 运行

完成上面的依赖安装和完整音频生成后，在 **Mac 的同一个 main 项目目录**执行：

```bash
npm run ios:prepare
npm run test:ios:native
npm run ios:build
npm run ios:open
```

`ios:prepare` 构建共用界面、检查五套语音并复制离线资源到 `ios/Generated`。在 Xcode 选择 **MatthewKidsEnglish** scheme 和已安装的 iPhone/iPad 模拟器，按 **⌘R**。`ios:build` 仅编译，不启动模拟器；没有可用模拟器时需先在 Xcode 安装运行环境。

真机运行：连接并信任 iPhone/iPad，在 **Signing & Capabilities** 选择自己的开发 Team，必要时更换独立 Bundle Identifier，选择设备后按 **⌘R**。不要提交个人签名设置。仓库提供源码，尚未提供 App Store、TestFlight 版本或可直接安装的 IPA。

五套声音以 WAV 文件打包到移动端，iPhone/iPad 日常使用不需要 macOS 系统声音，也不需要配置 OpenAI API Key。Key 仅保留在构建用 Mac。每次修改界面、场景或音频后，重新执行 `npm run ios:prepare`，再由 Xcode 构建。详见 [移动端运行说明](docs/ios-ipados17.md)。

### 6. 使用学习活动（三个平台共用）

1. 首页按 Matthew 的日程排列九个日常场景，可以自由选择，不必按顺序完成。
2. 点击图片听表达；进入 **Listen & find** 后，先点击听音按钮，再选择图片，随时可以重听、跳过或返回。
3. 使用首页的如厕按钮或独立如厕场景，预演一有感觉就去找老师说。
4. 打开 **家长空间 → 选择英语声音**，选择 **OpenAI Marin · Sincere 女声**、Coral 或系统声音，点击 **试听 Hello** 比较。声音与音量会保存在本机；试听不计入学习记录。
5. 可在家长页确认清除记录，同时恢复默认声音和音量。点击或答对不等同于已经掌握。

孩子活动主要使用英文，家长提示及部分控制目前使用中文，欢迎贡献多语言适配。macOS 记录保存在 Electron `app.getPath('userData')` 下的 `learning.json`；iPhone/iPad 的学习记录、声音和音量设置保存在 App 私有 Application Support 目录。均不放入源码目录，也不由 App 上传。

### 可选的本机私人欢迎照片

没有照片也能正常运行，首次下载默认显示通用火车插画。私人照片**不会由应用上传，不提交 Git，也不进入新构建的安装包**。

**macOS：** 开发目录中可自行创建被忽略的 `photo/`，将自己的照片保存为 `photo/welcome.jpg`、`photo/welcome.jpeg` 或 `photo/welcome.png`，然后重启桌面应用。为兼容现有本机照片，仍支持原家庭文件名。不要把私人照片放进 `assets/`，也不使用公开图床地址。

安装后的 `.app` 从 Electron 本机 `userData` 目录中的 `photo/welcome.jpg`（或对应 PNG/JPEG）读取；这里的照片优先于开发目录照片。桌面进程仅访问固定文件名，通过应用内部本地协议显示，不向界面开放任意文件路径。浏览器预览显示通用插画。

**iPhone/iPad：** 点击原生顶部导航栏的 **家长：照片**（照片图标），使用系统照片选择器挑选欢迎图。所选照片缩小、重新编码为 JPEG 后，仅保存在当前设备的 App 私有目录；Mac 的 `photo/` 不会复制到移动端。应用不上传照片，系统备份遵循设备设置；删除 App 数据会清除本地照片和学习记录。

照片与 API Key 的区别是：照片需要显示给本机使用者，因此有设备访问权限的人或截图仍能看到它；此方案保护的是 GitHub 和安装包分发。若需分享安装包，请用当前代码重新构建，旧安装包可能还含之前内置的照片。

公开仓库从不含照片的干净历史开始。含照片的旧仓库作为独立**私有归档**保留，不属于公开仓库；不要公开该归档或把其旧历史合并回来。

### 开发、测试与打包

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | Vite 浏览器预览，没有桌面持久化功能。 |
| `npm run build` | TypeScript 检查与生产界面构建。 |
| `npm run desktop` | 打开已有 `dist/` 构建，不重新构建或生成语音。 |
| `npm run test:secrets` | 密钥设置与读取测试。 |
| `npm test` | 内容、真实音频资源、存储、播放及 API 请求测试，需先准备音频。 |
| `npm run test:ui` | React 交互测试。 |
| `npm run verify` | 密钥测试、Node 测试、界面测试、类型检查与构建。 |
| `npm run pack` | 准备语音、验证，再生成 `release/` 下的 macOS ARM64 `.app`。 |
| `npm run ios:prepare` | 构建共用界面并准备 iPhone/iPad 完整离线资源。 |
| `npm run test:ios:native` | 在 Mac 测试原生持久化、损坏恢复、资源读取和 WAV 分段。 |
| `npm run ios:build` | 编译免签名模拟器 App，不启动。 |
| `npm run ios:open` | 打开 Xcode 工程，在模拟器或签名真机运行。 |

本地安装包未配置 Apple 签名或公证，打包成功不等于通过 Gatekeeper 分发验证。构建产物和生成音频不提交 Git，但安装包中会包含音频。

### 更新已有代码

先提交或暂存自己的工作。直接克隆且本地分支没有分叉时：

```bash
git switch main
git pull --ff-only origin main
npm ci
npm run audio:openai
npm run audio:marin
npm run audio:prepare
npm run verify
npm start
```

对于已设置 `upstream` 的 Fork：

```bash
git fetch upstream
git switch main
git merge --ff-only upstream/main
git push origin main
```

移动端更新需在依赖、音频和验证完成后，重新执行 `npm run ios:prepare`，再用 Xcode 构建运行；`npm start` 只打开 macOS App。

然后执行上面的依赖、音频与验证命令。若无法快进合并，先检查分叉原因再处理，不要直接强推或丢弃本地改动。密钥与生成音频始终留在本机，不会通过 Git 更新提供。

### 常见问题

| 问题 | 排查方法 |
| --- | --- |
| 仓库不存在或无权克隆 | 检查仓库地址和网络；向自己的 Fork 推送代码时需要登录 GitHub。 |
| 找不到密钥 | 在项目目录运行 `npm run openai:setup`，再运行 `npm run openai:check`。 |
| OpenAI 401 / 403 | 检查密钥、项目及语音权限。 |
| OpenAI 429 | 检查 API 额度、配额和限流，再适当重试。 |
| 无法连接 | 检查本机网络、代理及访问 `api.openai.com` 的能力。 |
| 缺少 Marin/Coral WAV、启动被阻止 | 分别运行 `npm run audio:marin` / `npm run audio:openai`，再运行 `npm run audio:prepare`；五套声音均需齐全。 |
| 系统语音生成失败 | 用 `say -v '?'` 检查并安装对应英式声音，在本机 Terminal 中生成，避免受限执行环境。 |
| WAV 截断或无效音频 | 更新代码并重新生成对应音频；当前生成器使用原始 PCM 封装准确长度的 WAV，会重新生成无效缓存。 |
| 播放没声音 | 检查设备输出、系统与家长页音量；移动端重新执行 `ios:prepare` 并在 Xcode 构建，点击图片开始播放。 |
| 没有可用模拟器 | 在 Xcode 安装兼容运行环境，并检查磁盘剩余空间。 |
| 移动端签名失败 | 配置自己的开发 Team 和 Bundle Identifier；无真机签名时可使用免签名模拟器构建。 |
| 移动端内容缺失或未更新 | 运行 `npm run ios:prepare` 后重新构建；`ios:open` 不会自动准备资源。 |

目前生成器使用 `gpt-4o-mini-tts`。[OpenAI 官方语音文档](https://developers.openai.com/api/docs/guides/text-to-speech)目前标注该模型将于 **2027 年 1 月 6 日**停用。已生成的音频仍可离线使用，后续生成需要迁移接口。Maple、Juniper 等 ChatGPT 语音并不是当前应用所用配音接口的可选音色。

### 参与贡献

1. 提 Issue，说明具体问题、内容建议或小改进，日志与截图先移除个人信息。
2. Fork 仓库，或使用获授权的克隆，建立独立分支，例如 `git switch -c feat/clearer-picture-cards`。
3. 修改后添加或更新相关测试，运行 `npm run verify`，移动端修改还需运行 `npm run test:ios:native`、`npm run ios:prepare`、`npm run ios:build`，并在相应模拟器或真机检查声音、离线使用、横竖屏及本地数据恢复。
4. 每次改动创建对应 Git commit，提交 PR 时说明改了什么、如何验证；若有检查被阻塞，要明确说明。

欢迎从更清晰的情境插画、自然的幼儿表达、无障碍、多语言和安装体验入手。尽量保留既有表达 ID，避免影响学习记录。新增表达时补齐图片并重新生成**所有**已配置声音。如果修改旧表达的文字或配音风格，需先使旧生成文件失效或移除它们再重新生成：当前缓存检查音频有效性，不检测文字或风格是否变化。

| 目录 | 职责 |
| --- | --- |
| `content/scenes.json` | 场景顺序、表达、中文含义、家长提示。 |
| `content/voices.json` | 声音 ID、显示名与 API 音色/风格配置。 |
| `src/` | React 界面、出题逻辑与音频播放器。 |
| `electron/` | 桌面窗口、受限桥接和本地存储。 |
| `ios/` | SwiftUI/WKWebView App、Xcode 工程和原生测试；生成资源与 DerivedData 不提交。 |
| `scripts/` | 密钥隐藏录入及离线语音生成、校验。 |
| `assets/images/` | 仅存放可公开的插画。 |
| `photo/` | 可选本机欢迎照片，整个目录被 Git 忽略。 |
| `tests/` | 自动化回归测试。 |
| `docs/` | 产品设计、技术方案与实现记录。 |

不要提交 `.env*`、密钥、`node_modules/`、`dist/`、`release/`、`ios/Generated/`、`ios/DerivedData/`、生成 WAV、签名凭据或安装包。源码图片素材与构建产物是不同的内容。公开仓库及其干净历史不包含家庭照片，请将自己的照片留在本机，不放入公共资源目录。目前尚未添加许可证文件，不应默认认为代码或照片已经授予开源再分发许可。
