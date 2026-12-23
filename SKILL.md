---
name: android-tauri-workflow
description: "用于 Windows + DeepSeek Harness 上的 Tauri 2 Windows／Android 双端应用（Vite/TS，按需 Rust/SQLite）：从模糊想法或空目录做新 app（先梳理 MVP、假设与短计划再确认），也用于首次构建、修改功能或 UI、构建报错、JDK／Android SDK／NDK／Rust／Node／MSVC 缺失或安装在非默认位置、Windows 桌面构建与安卓真机验证、双端本地数据同步（局域网／蓝牙直连、本地账密式配对验证、加密、合并与冲突处理）、打包、清理与交付。计划确认后先问用户先做功能与页面预览版还是直接打包；先判断本轮是否需要原生构建，只做必要探测。也涵盖 WebView、安全区、外部 API、业务规则与测试检查。不用于纯原生 Kotlin、Flutter、React Native、iOS 或普通非 Tauri 项目。"
metadata:
  version: "0.6.0"
  license: "MIT"
---

# Windows + Android / Tauri 工作流

这些是带条件的经验，不是绝对规则。先看用户本轮目标、项目现状和错误原文；证据不足时以现场事实为准。

## 六步循环

1. **把请求变成可确认的任务**：先确认目标平台是 Android、Windows 还是双端；若用户是模糊许愿或要从空目录做新 app，按 `references/wish-to-plan.md` 先复述目的，最多问几个关键问题（给默认选项），提交含 MVP、非目标、数据／权限与验收标准的短计划，等用户确认；确认前不写实现代码、不安装、不构建。任务明确时，直接确认是分析、改逻辑、改界面、修构建，还是出目标平台的安装包（Windows／APK）／真机验证。用户说“先不编译／只预览／不改文件”就严格遵守；不默认发布、清理或改签名。**计划确认后、开始实现前，如果用户还没选过交付路径，只问一次**：“本轮先做‘功能逻辑 + 页面预览版’（先在浏览器里看交互、不原生打包；功能确认后再打安装包），还是直接构建目标平台的安装包（Windows／APK）？”用户选先预览就按 `references/preview-first.md` 迭代，功能冻结后再征得同意才打包。
2. **过环境门**：只有本轮需要原生构建或真机验证时才探测环境。先读项目事实（README／CI、`package.json` 与锁文件、Rust 工具链文件、`Cargo.toml`、`tauri.conf.json`、Gradle 配置），按 `references/environment-setup.md` 做低副作用探测（先关 rustup 自动安装；只在设备步骤跑 `adb devices`）：命令 → 环境变量 → 版本管理器 → 非默认目录 → 仍缺再问用户。版本约束以项目为准；已有工具不在 PATH 时优先本轮会话级指向；缺失且阻断交付时，说明要装什么、从哪装、会改什么，经用户同意后安装最小集合并验证。无需构建就跳过探测和安装。
3. **对齐有分歧的规则**：领域规则或用户实例与代码不一致时，用最小例子先说清理解，别静默选边；用户改主意不算误解。
4. **守住不变量和单一事实来源**：规则、默认值、推导只实现一处，其他层调用；重构前列出不能丢的能力和关键值断言。
5. **按风险只加载相关卡**（默认 1 张，最多 2 张）：
   - 模糊许愿、从空目录做新 app、“你看着办” → `references/wish-to-plan.md`
   - 计划确认后选“先预览还是直接打包”、轻量模拟验证、少做重复打包 → `references/preview-first.md`
   - 首次配置、找不到工具、缺 JDK／SDK／NDK／Rust／Node → `references/environment-setup.md`
   - 构建失败、ABI／缓存／体积、构建代价、核对 APK 内容、从纯 Web 预览接上 Tauri → `references/environment-build.md`
   - 原生界面、WebView、CSP、安全区、窄屏、定位、动画／异步 UI 状态 → `references/native-ui.md`
   - 业务规则、日期／时区、外部 API、持久化、SQLite、幂等、双实现一致性 → `references/logic-data.md`
   - 验证等级、真机复验、清理、签名凭据、交付说明 → `references/verification-delivery.md`
   - Windows 桌面构建／Windows 与 Android 差异／同一套前端扩到桌面 → `references/windows-desktop.md`
   - Windows + Android 本地数据互通、账密式配对、局域网／蓝牙直连、合并与冲突 → `references/local-sync.md`
6. **分层验证再交接**：静态／类型 → 单测 → 真实 SQLite → 浏览器／模拟 → Windows 桌面／Android 原生构建 → 真机（按任务需要）。便宜的先做；原生特有问题必须真机验证；没有过的别写通过，报告已验证与未验证；双端要分别写清。

## 总红线

- 不先重装依赖、换技术栈或改全局环境；先读原始错误并对比上次成功的命令与环境。
- 先分清警告与失败：`rustup` 只是管理器，不在 PATH 不等于 Rust 不可用；弃用警告、symlink 回退也不等于失败，先看实际工具、退出码和构建结果。
- 用户选了“先预览”就遵守：功能／文案未冻结、没有得到再次确认前，不原生打包；浏览器预览通过不写成真机通过。
- 模糊许愿时先给可确认的短计划，不先写代码；不把自己的假设写成“用户已确认”，也不替用户静默选高风险取舍。
- 数据只存本机不等于不允许设备间直传；双端同步前必须确认本地验证、加密通道与冲突规则，禁止把账密发到云端或未经确认明文传输。
- 不把 Android 的结果当 Windows 的结果：WebView2、窗口、文件系统和插件可用性不同；两端 WebView 的 localStorage 不共享。
- 手机平台侧的“未通过开发者验证”等安装提示不等于构建或应用缺陷；用户明确不作为必解决项且不影响安装时，只记为已知非阻断项，不擅自改包名、签名或重建。
- 不静默安装大体积 SDK／NDK，不擅自改全局 PATH／注册表，不代用户接受许可证，不打印或写入签名秘密。
- 不通过删验证换省时；不把“测试全绿／编译成功／浏览器正常”当更高级验证。
- 不凭旧版本经验覆盖现场配置：先查当前版本、项目文件和错误原文。
