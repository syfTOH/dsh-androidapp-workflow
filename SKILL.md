---
name: android-tauri-workflow
description: "用于 Windows + DeepSeek Harness 上的 Tauri 2 Android 应用（Vite/TS，按需 Rust/SQLite）：首次构建、修改功能或 UI、构建报错、JDK／Android SDK／NDK／Rust／Node 缺失或安装在非默认位置、验证、打包、清理与交付。先判断本轮是否需要原生构建，只做必要探测；缺工具时按条件跳过，或在用户同意后最小修复。也涵盖真机 WebView、安全区、业务数据规则与测试检查。不用于纯原生 Kotlin、Flutter、React Native、iOS 或普通非 Tauri 项目。"
metadata:
  version: "0.2.0"
  license: "MIT"
---

# Android/Tauri 工作流

这些是带条件的经验，不是绝对规则。先看用户本轮目标、项目现状和错误原文；证据不足时以现场事实为准。

## 六步循环

1. **确认任务与交付等级**：是分析、改逻辑、改界面、修构建，还是出 APK／真机验证？用户说“先不编译／只预览／不改文件”就严格遵守；不默认发布、清理或改签名。
2. **过环境门**：只有本轮需要原生构建或真机验证时才探测环境。先读项目事实（README／CI、`package.json` 与锁文件、Rust 工具链文件、`Cargo.toml`、`tauri.conf.json`、Gradle 配置），按 `references/environment-setup.md` 做低副作用探测（先关 rustup 自动安装；只在设备步骤跑 `adb devices`）：命令 → 环境变量 → 版本管理器 → 非默认目录 → 仍缺再问用户。版本约束以项目为准；已有工具不在 PATH 时优先本轮会话级指向；缺失且阻断交付时，说明要装什么、从哪装、会改什么，经用户同意后安装最小集合并验证。无需构建就跳过探测和安装。
3. **对齐有分歧的规则**：领域规则或用户实例与代码不一致时，用最小例子先说清理解，别静默选边；用户改主意不算误解。
4. **守住不变量和单一事实来源**：规则、默认值、推导只实现一处，其他层调用；重构前列出不能丢的能力和关键值断言。
5. **按风险只加载相关卡**（默认 1 张，最多 2 张）：
   - 首次配置、找不到工具、缺 JDK／SDK／NDK／Rust／Node → `references/environment-setup.md`
   - 构建失败、ABI／缓存／体积、构建代价、核对 APK 内容 → `references/environment-build.md`
   - 原生界面、WebView、CSP、安全区、窄屏、定位、动画／异步 UI 状态 → `references/native-ui.md`
   - 业务规则、日期／时区、外部 API、持久化、SQLite、幂等、双实现一致性 → `references/logic-data.md`
   - 验证等级、真机复验、清理、签名凭据、交付说明 → `references/verification-delivery.md`
6. **分层验证再交接**：静态／类型 → 单测 → 真实 SQLite → 浏览器／模拟 → 原生构建 → 真机（按任务需要）。便宜的先做；原生特有问题必须真机验证；没有过的别写通过，报告已验证与未验证。

## 总红线

- 不先重装依赖、换技术栈或改全局环境；先读原始错误并对比上次成功的命令与环境。
- 先分清警告与失败：`rustup` 只是管理器，不在 PATH 不等于 Rust 不可用；弃用警告、symlink 回退也不等于失败，先看实际工具、退出码和构建结果。
- 不静默安装大体积 SDK／NDK，不擅自改全局 PATH／注册表，不代用户接受许可证，不打印或写入签名秘密。
- 不通过删验证换省时；不把“测试全绿／编译成功／浏览器正常”当更高级验证。
- 不凭旧版本经验覆盖现场配置：先查当前版本、项目文件和错误原文。
