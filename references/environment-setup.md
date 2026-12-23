# 环境与缺失工具（environment-setup）

**何时读**：新电脑首次编译 Android；提示找不到 Java／SDK／NDK／Rust／Node／adb／C++ 构建工具；工具可能装在非默认位置；缺工具时要决定跳过还是修复。

## 只处理本轮真正需要的

| 本轮目标 | 需要确认的能力 |
|---|---|
| 只读代码、改前端逻辑、单测／类型检查 | 项目现有的前端工具链（Node 等）；不检查 Android 工具链 |
| Web 预览 | Node／包管理器 + 浏览器 |
| 原生构建／APK | 项目锁定的 Rust 工具链与 Android target、JDK、Gradle（项目 wrapper）、Android SDK／NDK／build-tools；出现链接器错误时再按实际错误检查 C++ 构建工具 |
| Windows 宿主／桌面壳（若本轮涉及） | Tauri 官方 Windows 前置：Microsoft C++ Build Tools（Desktop development with C++）与 WebView2 Runtime；Windows 10 1803+ 通常自带 WebView2 |
| 安装 APK、logcat、真机验收 | 上一项 + `adb` 与设备；缺 `adb` 只影响设备步骤 |
| 发布签名 | 只确认项目是否已有签名配置；不读取或打印口令、密钥内容 |

## 低副作用探测顺序

1. 先读项目的版本约束：README／CI、`package.json`（`packageManager`、`engines`）与锁文件、`rust-toolchain*`、`Cargo.toml`、Gradle wrapper 与 `build.gradle*`、`tauri.conf.json`。版本以项目为准，没有约束才考虑当前官方稳定版。
2. 查当前命令：`Get-Command <命令> -All` 或 `where.exe <命令>`；再查相关环境变量是否指向真实目录：`JAVA_HOME`、`ANDROID_HOME`、`ANDROID_SDK_ROOT`、`ANDROID_NDK_HOME`、`NDK_HOME`、`RUSTUP_HOME`、`CARGO_HOME`。
3. 运行 rustup 查询前先在本轮进程设 `RUSTUP_AUTO_INSTALL=0`（rustup 缺工具链时默认可能自动下载安装）。然后再跑 `rustup show`、`rustup target list --installed`。如果 `rustup` 本身不在 PATH，别把它当作 Rust 不可用：直接查 `cargo --version`、`rustc --version` 或已知绝对路径；用 `rustc --print sysroot` 找到 sysroot 后，看 `lib\rustlib\<target>\lib` 是否有目标标准库。已有 cargo/rustc 和目标库可继续构建，不要仅为补 rustup 而安装或改 PATH。SDK 可用 `sdkmanager --list_installed` 查已装项。
4. `adb devices` 并非无副作用：它会启动 adb server，可能生成 adb key、触发手机授权。只在用户确实要求安装／调试／真机验证时才运行；只做 APK 时最多确认 adb 可执行文件存在，不启动它。
5. Gradle 用项目自带 wrapper；不要先装一个全局 Gradle。首次运行 wrapper 可能联网下载，也按有副作用对待。
6. 还没找到时，查官方默认目录、用户上次成功构建用的目录、IDE 里的 SDK 设置或项目脚本；有限范围查找即可，别把限深扫描“没找到”当成不存在。最后再问用户确切路径。
7. 探测不打印整份环境变量，只输出所需变量是否存在与指向的目录。

## 跳过还是修复

| 情况 | 做法 | 交付时怎么说 |
|---|---|---|
| 本轮不需要原生构建，或用户禁止编译 | 不探测、不安装；只完成允许的检查 | 明确本轮未构建 |
| 工具已装，只是 PATH／默认位置不对 | 在本轮会话临时设置 PATH／环境变量指向它，不重装、不改全局 | 说明用了哪个路径 |
| 只缺 `adb`／设备等非关键能力 | 继续能做的编译或检查 | 真机相关全部标“未验证” |
| 缺失阻断交付 | 给出要装的组件、官方来源、会改动哪里，经用户同意后安装最小集合并验证 | 记录装了什么、验证结果 |
| 不能安装或仍失败 | 停在最小阻塞点，给出下一步 | 不宣称已交付 APK |

- 用户已明确授权“缺的用户级依赖可以装”时，可按其授权执行用户级安装；系统级修改、许可证、可能动到现有工具链的变更仍要单独说明。
- 不代用户接受 Android SDK 许可；不用非官方镜像或来历不明的工具链；不因为缺件就删除或卸载其他版本。
- **把警告与失败分开看**：`sdkmanager --list_installed` 可能报 `only understands SDK XML versions up to …` 但退出 0 并列出组件；Gradle／Kotlin／AGP 的 deprecation warning 也可能不阻断。先看退出码、原始错误和最终构建结果；如果构建已成功，不要为了消除警告升级或降级整套工具链。记录警告，但不要写成失败。
- **命令一开始就报工作区权限／沙箱错误**：若连 `Get-Date` 等只读命令都报 DSH 的 `sandbox-local: windows-acl workspace grant failed`（例如 `SetNamedSecurityInfoW failed (Win32 5)`），先按 DSH 工作区权限问题处理，不是项目或工具链故障：停下业务改动，按本机 DSH 的 `diagnose-windows-sandbox-acl` 指引诊断修复，或请用户临时切换完全权限。不要手改 ACL、不要重装工具链；修复后先用一条只读命令复验，再继续。
- 安装／修改完成后，用同一条最小命令确认：如 `java -version`、`sdkmanager --list_installed`、`rustup target list --installed`；只有用户确实在做设备步骤时才运行 `adb devices`。必须在新终端验证时，说明新终端的 PATH／环境才生效。

## 常见缺件的最小修复（先征得同意）

先确定项目要求的版本（锁文件、Gradle／AGP 配置、`tauri.conf.json` 或错误原文）。下面是命令模板，不是自动安装许可；执行前先说明会下载什么、改哪里。官方入口见 Tauri 前置要求 <https://v2.tauri.app/start/prerequisites/>。

| 缺什么 | 官方入口或最小命令模板 | 改哪里／如何确认 |
|---|---|---|
| JDK | 装项目要求的 JDK（Android Studio 自带 JBR、Eclipse Temurin、Microsoft Build of OpenJDK 等官方发行）；设当前会话的 `JAVA_HOME` 后查 `java -version` | 优先只改本轮会话变量；用户同意才设用户级并重开终端确认；看 Gradle 是否使用正确 JDK |
| Android SDK 组件（cmdline-tools、platform-tools、platforms、build-tools、NDK） | 从 Android 官方 [Command line tools](https://developer.android.com/studio#command-tools) 解压到 `%ANDROID_HOME%\cmdline-tools\latest`，使 `bin\sdkmanager.bat` 存在；缺包用 `sdkmanager --sdk_root "<SDK根>" --install "platform-tools" "platforms;android-<API>" "build-tools;<版本>" "ndk;<版本>"`（包 ID 以 `sdkmanager --list` 为准） | 只装项目／错误要求的版本；装后用 `sdkmanager --list_installed` 确认，并设 `ANDROID_HOME`、`NDK_HOME`。`sdkmanager --licenses` 由用户本人接受，不代勾 |
| Node／包管理器 | 从 nodejs.org 安装项目需要的 Node（或用版本管理器）；项目 `packageManager` 指定 pnpm／yarn 时用项目对应版本 | `node --version` 等确认；按锁文件用对应包管理器，不混用 |
| Rust 工具链／Android target | `rustup toolchain install <toolchain>`；`rustup target add <target> --toolchain <toolchain>`。查询前先设 `RUSTUP_AUTO_INSTALL=0` | 只装项目需要的一套工具链和目标；用 `rustc --version`、`rustup target list --installed` 验证 |
| Microsoft C++ Build Tools | Tauri 官方 Windows 前置：在 Build Tools 安装器勾选“使用 C++ 的桌面开发”（Desktop development with C++） | 在出现 linker／`link.exe` 错误并确认缺失时再装；装后跑最小原生检查；不要预设所有 Android 构建都缺它 |
| WebView2 | Windows 10 1803+ 通常自带；若应用或安装提示缺失，再按微软官方 WebView2 页面装 Evergreen Bootstrapper | 按当前实际提示判断；Android 系统 WebView 不等于 Windows WebView2 |

## 常见症状速查

| 症状 | 先查 | 最小处理与确认 |
|---|---|---|
| 命令找不到但可能已装 | `Get-Command -All`、相关环境变量、版本管理器、IDE／项目脚本里的路径 | 本轮会话 PATH／环境变量指向已有安装，再查版本 |
| 新终端有工具、当前终端没有 | 当前 PATH 是否继承到新改动；改的是用户级还是进程级 | 新开终端或在当前会话显式设置；确需持久化时再改用户级并重开终端确认 |
| 多套 Rust／Cargo 或 rustc 与 cargo 不一致 | `rustup show`（先关自动安装）、`Get-Command rustc,cargo -All`、项目的 `rust-toolchain*` | 选项目指定或匹配的工具链；别卸载其他工具链 |
| `rustup` 不在 PATH，但 cargo／rustc 可用 | `cargo --version`、`rustc --version`、`rustc --print sysroot`，看目标标准库目录是否存在 | 直接用现有 cargo／rustc 构建，不装 rustup、不改 PATH；原生构建可能照常成功 |
| 多套 JDK／版本不兼容 | `java -version`、`JAVA_HOME`、Gradle 工具链配置 | 用项目支持的 JDK；优先只看本轮会话覆盖，别改 wrapper 版本 |
| SDK／NDK 找不到或版本不符 | `ANDROID_HOME`／`ANDROID_SDK_ROOT`、`NDK_HOME`、`sdkmanager --list_installed`、项目配置与错误原文 | 指向已有 SDK；缺哪个包就只装需要的版本，然后重新跑最小构建检查 |
| 缺 Android Rust target | `rustup target list --installed` 与项目目标 ABI | 列出要添加的 target 并征得同意后 `rustup target add`，再验证目标列表 |
| linker／`link.exe` 找不到或报错 | 完整错误、是否缺 Microsoft C++ Build Tools／Desktop C++ workload | 确认后才安装对应工作负载；装后跑最小原生检查 |
| `adb` 不在或没有设备 | 是否只影响安装／调试；确实做设备步骤时才运行 `adb devices` | 构建可继续，但安装、logcat、真机复验全部标未验证 |
| 路径含非 ASCII 字符且 Android／Gradle 链异常 | 相关缓存与工具链路径；项目是否已配 ASCII 缓存目录 | 作为条件性排查：只为受影响工具设置 ASCII 缓存／目录，别断言所有 Rust 构建都会坏 |

这些是排查顺序，不是自动执行清单。执行安装或环境变量改动前先说明副作用；修复后回到原任务，不要顺手升级无关工具。
