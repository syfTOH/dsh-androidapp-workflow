# Windows 桌面端（windows-desktop）

**何时读**：要把 Tauri 2 应用扩到 Windows 桌面端；要运行／构建／打包 Windows 端；处理 Windows 与 Android 的界面、权限、存储差异；做双端同步的 Windows 一侧。

## 先确认 Windows 端真的能构建

- 只出过 APK 或只跑过浏览器预览，不等于 Windows 桌面能构建。先看 `src-tauri/tauri.conf.json`、`Cargo.toml`、现有脚本和 `npx tauri info` 的环境报告；没有 Windows 构建记录时，别说“双端支持已完成”。
- Windows 宿主 Rust 通常需要 MSVC 的 `link.exe`（Microsoft C++ Build Tools，安装器里勾“使用 C++ 的桌面开发”）和 WebView2 Runtime。Windows 10 1803+ 通常自带 WebView2；仍以实际检查为准。官方前置：<https://v2.tauri.app/start/prerequisites/>。
- Android target 的标准库存在，不代表 Windows 宿主的链接器可用；`rustc --version` / `cargo --version` 可用也不代表 MSVC linker 已就绪。缺 MSVC 或 WebView2 时按 `environment-setup.md` 先说明，经用户同意才安装；不要为了桌面构建重装全套 Android 工具链。`tauri info` 的警告要结合真实构建判断（例如 rustup 不在 PATH 但 cargo/rustc 可用）。
- 先做最小宿主检查或 `tauri dev`，通过再 `tauri build`；第一次可能要下载 Rust crates、WebView2 资源或打包器组件，时长和磁盘占用按当前实测，不报固定数字。

## 构建产物与身份

- 核对实际输出的 exe／安装器路径、版本、大小与哈希；不要拿 APK 的签名／ABI 结论代替 Windows 结果。Windows 安装包未做代码签名时可能触发 SmartScreen 提示；不要擅自生成或购买签名证书，正式的 release 签名与分发是单独决策。
- 同一版本重编 exe 的哈希可能变化（并非逐字节可复现）；每次发最终产物都以最后一次重建的实际哈希／文件为准，旧副本与文档要一起更新，不把旧哈希当交付值。
- `tauri.conf.json` 的 `identifier`、`productName`、图标、版本与前端配置两端共用；Windows 上的窗口标题/大小/可调整尺寸（`resizable`）也属于桌面体验，需要单独检查。
- 没有 Windows 构建环境时，不要用浏览器预览或只在 Android 上编译通过来替代 Windows 桌面验证。
- 首次从纯 Web 接入 Tauri 时，`tauri init` 的默认值（占位 identifier、默认窗口尺寸、默认 Cargo 包/lib 名）不能直接交付：按项目改 identifier/productName/窗口/图标，并同步 `main.rs` 等引用；已有旧应用时不要改 identity/签名，否则无法覆盖升级。长构建被会话重置或后台 job 丢失后，先查产物与进程再续跑，不要同时启动第二个构建。

## 与 Android 的差异

- **数据存储是两份**：Android WebView 的 localStorage 与 Windows WebView2 的 localStorage 内核/路径/权限都不同；即使 identifier 和前端版本一样也不会自动共享。要把两端数据打通，先有统一记录层与迁移，再按 `local-sync.md` 设计同步；不要把 WebView localStorage 当成共享数据库。
- **界面**：桌面有鼠标、键盘、窗口缩放、滚动条；不要把移动端的安全区、触摸长按、系统返回键、权限弹窗逻辑直接套到桌面。至少测桌面默认窗口、最小宽度、缩放以及窄窗；`env(safe-area-inset-*)`、`insets` 的原生 Android 分支要有 Windows 条件路径。
- **插件/权限**：`src-tauri/capabilities` 可按窗口/平台限制；只在 Android 可用的插件命令（例如定位插件）在 Windows 上可能没有实现。按平台降级并提示“不适用”，不要只为 Windows 编译通过就假设所有插件命令可用。
- **平台专用依赖要隔离**：Android-only 依赖放 Cargo 的 `target.'cfg(target_os = "android")'.dependencies`，Rust 插件注册用 `#[cfg(target_os = "android")]`，capability 单独文件加 `platforms:["android"]`；否则其 Windows 绑定可能与 Tauri 的 `windows` crate 版本冲突而编译失败。加这类依赖后至少做一次 Windows 编译检查。第三方 Gradle 依赖可能自动下载额外的 SDK 平台（历史观测约 98 MiB）；记录这种机器副作用并告知用户，别以为“没手工装过”。
- **系统凭据存储**：Windows Credential Manager 的单个密码字段有长度限制，大的 OAuth token JSON 可能一次写不进（历史观测约 3.6k 字符会失败）；用分片或合适的加密存储并校验读写，不把 token 写日志。Android 的应用私有文件（0600）不等于 Keystore 加密，文档要如实写差别。
- **文件系统/路径**：Windows 路径、大小写不敏感、文件锁、单实例、Startup 等与 Android 不同；跨端同步/备份若写文件，先在 Windows 上验证原子写、重命名和并发访问。

## 自动化冒烟：隔离用户数据

- 测试前备份、结束后恢复用户的真实记录，并核对哈希；不要读取、打印或清除用户的真实 API Key。若本机已有 Key，测试不要假设“未设置”。
- WebView2 的 user data 目录是共享的；用户已把 app 开着时再启动一个可能报 `Failed to setup app: failed to create webview: HRESULT(0x8007139F)`。不要杀用户进程；用临时 `WEBVIEW2_USER_DATA_FOLDER`／隔离 profile 启动测试实例。
- 调试端口先检查占用或用空闲端口；端口上连着无关页面时不要乱清/杀其他进程。关闭测试实例，确认无残留进程。

## 若计划做本地同步：迭代顺序（可选）

1. Windows 桌面先跑通现有功能与本地数据读取（同一套前端逻辑；必要时加平台适配层）。
2. 只有要做同步时，才统一记录/存储层和 schema 迁移，先保留导出/导入备份。
3. 再做纯逻辑同步引擎与本机双实例测试，最后接 Windows↔Android 的无线连接（见 `local-sync.md`）。
4. 每层验证分别记录：浏览器预览、Windows 桌面、Android、真机；不要用低一级的结果替代高一级。

交接时分别写清 Windows 与 Android 的验证等级和未验证项（例如“Windows 桌面可启动；Android 真机已通过；两端互通未验证”）。
