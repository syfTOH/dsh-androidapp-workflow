# Windows + Android / Tauri 开发工作流 Skill

<img src="icon.svg" width="72" height="72" alt="Windows/Android Tauri workflow icon">

一个给 **DeepSeek Harness（DSH）** 使用的本地 skill：面向 **Windows 主机上的 Tauri 2 Windows 桌面 + Android 应用 + Vite/TypeScript** 项目（按需涉及 Rust、SQLite），把真实项目里反复踩到的坑整理成**按需加载、带边界、可验收**的工作流。

> 社区项目，非 DeepSeek 或 Google 官方项目。
>
> GitHub：<https://github.com/syfTOH/dsh-androidapp-workflow>

## 它解决什么

- 先确认本轮到底要不要原生构建；用户说“不编译／只预览”时不乱跑昂贵构建。
- 面对“做一个某某 app”的模糊许愿：先复述目的、只问少量关键问题并给默认选项，提交包含 MVP、非目标、数据与验收标准的短计划；用户确认前不写实现、不装环境、不构建。
- 计划确认后、开工前主动问清交付路径：先做「功能逻辑 + 页面预览版」还是直接构建目标平台安装包（Windows／APK）。先预览时在浏览器伪设备里迭代到功能冻结，再经确认才打包，减少改功能后的重复构建。
- 在新电脑或非默认工具链上定位 Node、Rust、JDK、Android SDK／NDK 等环境；缺工具时按条件跳过，或在**用户同意后**做最小修复。
- 不先重装依赖、不先全量打包：先读错误原文、上一条成功命令和项目自己的版本约束。
- 业务规则：单一事实来源、具体值断言、幂等／删除语义、时间测试、真实 SQLite 验证。
- 原生界面：WebView、安全区、窄屏、动画与 UI 状态；只在真机验证之后才说真机可用。
- Windows 桌面：补 Windows 构建工具链（MSVC、WebView2）与桌面差异；同一套前端扩到 Windows 之前，先验证桌面端真的能构建、能运行。
- 双端本地互通：局域网／热点／蓝牙直连、本地账号／口令式配对验证、加密、删除墓碑、冲突合并与失败回滚的设计与验收边界；不引入云端。
- 省 token 的长期节奏：用一页 `PROJECT_STATE.md` 摘要替代反复通读大日志；日志短写、验证按改动范围、只改 Web／文档不重打包。
- 用户体验细节：深色模式全页检查、账号与身份入口、选择器折叠与检索、按口径和单位汇总、记忆型快捷输入、图标安全区、表单模式互斥、派生数量与终态归档等。
- 交付：分层验证、清理前先保住成品、签名凭据不进日志、未运行的验证不报通过。

## 适用范围

- 只面向 **Windows + DeepSeek Harness**；已在 DSH `0.3.0-rc.4` 与 `0.4.0-rc.2` 上验证，其他版本未实测。
- 面向 Tauri 2 项目，支持 Android 与 Windows 桌面端，前端通常为 Vite + TypeScript，按需涉及 Rust、SQLite。
- 不覆盖纯原生 Kotlin、Flutter、React Native、iOS 或普通非 Tauri 项目。
- 它是指导 skill，**不捆绑编译器或 SDK**。首次构建仍需要本机有或由用户同意安装 Windows 的 MSVC Build Tools／WebView2、JDK、Android SDK／NDK、Rust 等工具；双端同步协议尚未经过仓库自身的实战验证，规则是设计前置检查。
- 规则是带条件的历史经验，不是对所有版本、设备和项目的保证；现场事实和错误原文优先。

## 安装

**任选一种方式，不要同时用不同来源安装同一个技能名**，否则会在 DSH 里形成同名技能。

### 方式一：插件市场（上架后）

在 DSH 的「插件 → 插件市场」搜索 **Android/Tauri 开发工作流** 或 `dsh-android-tauri-workflow` 并安装。若暂时搜不到，请用下面的 Git 方式。

### 方式二：克隆到 DSH 技能目录

用户级技能根目录通常是 `~/.dsh/skills`；若设置了 `DSH_HOME`，则是 `<DSH_HOME>/skills`。Windows PowerShell 示例：

```powershell
$dshHome = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:USERPROFILE '.dsh' }
$target = Join-Path $dshHome 'skills\android-tauri-workflow'
$repo = 'https://github.com/syfTOH/dsh-androidapp-workflow.git'
New-Item -ItemType Directory -Force (Split-Path $target) | Out-Null
git clone $repo $target
```

也可以只在某个项目里试用：把仓库放到 `<项目根>/.dsh/skills/android-tauri-workflow`。DSH 的“项目根”是最近的含 `.git` 的祖先目录；没有 `.git` 时取当前工作目录。

克隆方式不需要 `npm install`、构建或任何运行时代码。

### 方式三：从本地目录安装 bundle（开发／试用）

仓库根目录本身也是 DSH bundle，声明了 `dsh.bundle`。可在 DSH 的插件管理界面添加本地目录，或使用插件市场的 GitHub 安装入口。这种方式会通过一个很小的 Host provider 注册随包的 `SKILL.md`，适合验证插件市场分发路径。

### 确认安装、更新与卸载

1. 安装后开一个新会话，确认技能目录里出现 `android-tauri-workflow`。
2. 可以显式调用 `/android-tauri-workflow`，或直接问：“用 android-tauri-workflow 看一下这个项目，先不要改代码／构建。”
3. 更新：市场安装用市场更新；克隆安装用 `git pull`（正文每次加载重读）。经本地目录／bundle 安装时，`index.js` 在启用时读取一次正文，更新源文件后需让 DSH 重新加载该 bundle（如重新启用或重启 DSH）才生效，必要时重新安装。
4. 卸载：市场卸载；克隆安装删除对应技能目录。若同时装了市场 bundle，请确认卸载的是哪一份。

## 使用方式

`SKILL.md` 只有短入口。模型根据描述决定是否加载；加载后先做六步循环，再按问题只读一张相关参考卡（默认 1 张，最多 2 张）：

| 何时需要 | 参考卡 |
|---|---|
| 模糊许愿、从空目录做新 app、“你看着办” | [`references/wish-to-plan.md`](references/wish-to-plan.md) |
| 计划确认后选先预览还是直接打包、轻量模拟验证、减少重复打包 | [`references/preview-first.md`](references/preview-first.md) |
| 首次配置、找不到工具、缺 JDK／SDK／NDK／Rust／Node／adb | [`references/environment-setup.md`](references/environment-setup.md) |
| 构建失败、ABI／缓存／体积、构建代价、核对 APK | [`references/environment-build.md`](references/environment-build.md) |
| WebView、安全区、窄屏、动画、界面状态 | [`references/native-ui.md`](references/native-ui.md) |
| 业务规则、数据、SQLite、幂等、日期、双实现一致性 | [`references/logic-data.md`](references/logic-data.md) |
| 深色／主题与可访问性、账号与身份切换、选择器与表单、快捷输入、图标头像、统计汇总、状态与归档、入口可发现性 | [`references/ux-polish.md`](references/ux-polish.md) |
| 验证等级、真机复验、清理、签名凭据、交付 | [`references/verification-delivery.md`](references/verification-delivery.md) |
| Windows 桌面构建、Windows 与 Android 差异、同一套前端扩到桌面 | [`references/windows-desktop.md`](references/windows-desktop.md) |
| Windows+Android 本地数据互通、账号／口令式配对、局域网／蓝牙、合并冲突 | [`references/local-sync.md`](references/local-sync.md) |

环境相关的一条硬边界：**不静默安装大体积 SDK／NDK、不改全局 PATH／注册表、不代用户接受许可证**。缺失阻断交付时，agent 应先说明要装什么、从哪装、会改动哪里，用户同意后才执行并验证。

## 仓库内容

| 文件 | 作用 |
|---|---|
| [`SKILL.md`](SKILL.md) | 短入口：六步循环、环境门、路由、总红线 |
| [`references/`](references/) | 按需加载的十张参考卡 |
| [`templates/light-preview-smoke.mjs`](templates/light-preview-smoke.mjs) | 可选浏览器伪设备冒烟：390／360／320 视口溢出、页面错误、截图 |
| [`templates/WORKLOG.md`](templates/WORKLOG.md) | 精简工作日志模板（默认 ≤20 行，决策／验证／问题） |
| [`templates/PROJECT_STATE.md`](templates/PROJECT_STATE.md) | 一页当前状态摘要模板（每轮覆盖更新，先读它再读日志） |
| [`index.js`](index.js) | 薄 bundle provider：只读取并注册随包的 `SKILL.md` |
| [`cordis.patch.yml`](cordis.patch.yml) | bundle 的 DSH 插件行 |
| [`package.json`](package.json) | `dsh.bundle` 声明、MIT 许可、打包文件清单 |
| [`locale/`](locale/) | 插件管理器的中英文标题与说明 |
| [`icon.svg`](icon.svg) | 原创插件图标 |
| [`scripts/check.mjs`](scripts/check.mjs) | 无依赖的文本／仓库自检 |
| [`tests/scenarios.md`](tests/scenarios.md) | 手工验收情境与预期行为 |
| [`CHANGELOG.md`](CHANGELOG.md) | 版本变更记录 |

公开仓库不包含原始日志、私有取证台账、任何密钥或口令。

## 环境、权限与隐私

- 启用 bundle 只会在会话技能目录里注册一个 skill；不新增模型工具、不联网、不修改项目文件、不保存数据。
- `index.js` 在启用时读取包内的 `SKILL.md`，并把它注册到 DSH 的 skills 服务。
- 使用技能后，agent 可能按你的授权在本机运行低副作用探测命令；安装软件、改环境变量、清缓存等动作受 DSH 自己的权限与你本轮的确认约束。
- 不收集遥测。

## 开发与验证

```powershell
npm run check
npm pack --dry-run
```

自检覆盖：frontmatter、描述长度、引用文件存在性、体积提示，以及有限的路径／邮箱／私钥标记扫描（启发式，仍需人工复核）。手工情境见 [`tests/scenarios.md`](tests/scenarios.md)。

v0.2.0 在一次真实天气 app 实验中，按本 skill 从空目录完成 Tauri 2 + Vite／TS 开发、Android arm64 debug APK 构建，并收到用户反馈真机验收通过（未附详细设备版本与逐步日志）。v0.3.0 增加预览先行流程和浏览器伪设备轻量冒烟模板；模板不等于 Android 模拟器，原生专属行为仍按真机复验。v0.4.0 增加“许愿式开发”的需求梳理步骤和工作日志模板。v0.5.0 根据第二轮许愿式实验（多轮预览迭代、纯 Web 预览接 Tauri、debug APK 瘦身到 32.31 MiB、用户反馈真机验证通过；手机平台提示未通过开发者验证但用户明确不影响安装、不作为必解决项）继续补充构建、验证和交付边界。v0.6.0 把范围扩到 Windows 桌面 + Android 双端，加入 Windows 桌面构建差异和双端本地数据同步的前置设计卡；同步/配对规则尚未经过实战验证。v0.7.0 根据同项目后续多轮日志（跨平台构建、自动余额、版本反复调整）加入省 token 的默认节奏、一页状态摘要模板、精简日志、平台专用依赖隔离和 Windows 自动化冒烟隔离规则。v0.8.0 根据后续体验级迭代新增 UX 细节卡（登录与账户、深色模式、选择器、汇总、图标等）。v0.9.0 根据 v0.8.6 的已用／剩余量、用完归档、新余额入口、自动来源分组、换算估算与 CSS 作用域修复补充 UX／业务规则。v0.10.0 将 UX 与数据规则通用化：去掉特定产品的默认对象，保留 Tauri 2 Windows/Android 技术栈范围。v0.11.0 根据新应用一轮完整开发补充安全区单位换算、软键盘焦点、浮层关闭动画、APK 残留排查、外部内容有效性、列表可发现性与主题差异等通用规则。v0.1.0 已完成本机 Windows + DSH `0.3.0-rc.4` 的静态检查、项目级技能发现与 `skill` 加载、隔离 profile 中的 bundle 安装与配置合成，以及对 `index.js` 注册函数的模拟验证。其它 DSH 版本、设备和发布签名按具体项目另行验证。欢迎通过 issue／PR 反馈，但请勿提交原始日志、密钥、token 或个人信息。

## 反馈与联系

问题、建议或合作请联系：<2817526596@qq.com>

## 许可

[MIT](LICENSE) © 2026 android-tauri-workflow contributors
