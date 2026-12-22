# 环境与缺失工具（environment-setup）

**何时读**：新电脑首次编译 Android；提示找不到 Java／SDK／NDK／Rust／Node／adb；工具可能装在非默认位置；缺工具时要决定跳过还是修复。

## 只处理本轮真正需要的

| 本轮目标 | 需要确认的能力 |
|---|---|
| 只读代码、改前端逻辑、单测／类型检查 | 项目现有的 Node 与包管理器；不检查 Android 工具链 |
| Web 预览 | Node／包管理器 + 浏览器 |
| 原生构建／APK | 项目锁定的 Rust 工具链与 Android target、JDK、Gradle（项目 wrapper）、Android SDK／NDK／build-tools |
| 安装 APK、logcat、真机验收 | 上一项 + `adb` 与设备；缺 `adb` 只影响设备步骤 |
| 发布签名 | 只确认项目是否已有签名配置；不读取或打印口令、密钥内容 |

## 只读探测顺序

1. 先读项目的版本约束：README／CI、`package.json`（`packageManager`、`engines`）与锁文件、`rust-toolchain*`、`Cargo.toml`、Gradle wrapper 与 `build.gradle*`、`tauri.conf.json`。版本以项目为准，没有约束才考虑当前官方稳定版。
2. 查当前命令：`Get-Command <命令> -All` 或 `where.exe <命令>`；再查相关环境变量是否指向真实目录：`JAVA_HOME`、`ANDROID_HOME`、`ANDROID_SDK_ROOT`、`ANDROID_NDK_HOME`、`NDK_HOME`、`RUSTUP_HOME`、`CARGO_HOME`。
3. 用版本管理器查已安装项：`rustup show`、`rustup target list --installed`、SDK 的 `sdkmanager --list_installed`、`adb devices`。Gradle 用项目自带的 wrapper；不要先装一个全局 Gradle。
4. 还没找到时，查官方默认目录、用户上次成功构建用的目录、IDE 里的 SDK 设置或项目脚本；有限范围查找即可，别把限深扫描“没找到”当成不存在。最后再问用户确切路径。
5. 只读探测不打印整份环境变量，只输出所需变量是否存在与指向的目录。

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
- 安装／修改完成后，用同一条最小命令确认：如 `java -version`、`sdkmanager --list_installed`、`rustup target list --installed`、`adb devices`；必须在新终端验证时，说明新终端的 PATH／环境才生效。

## 常见症状速查

| 症状 | 先查 | 最小处理与确认 |
|---|---|---|
| 命令找不到但可能已装 | `Get-Command -All`、相关环境变量、版本管理器、IDE／项目脚本里的路径 | 本轮会话 PATH／环境变量指向已有安装，再查版本 |
| 新终端有工具、当前终端没有 | 当前 PATH 是否继承到新改动；改的是用户级还是进程级 | 新开终端或在当前会话显式设置；确需持久化时再改用户级并重开终端确认 |
| 多套 Rust／Cargo 或 rustc 与 cargo 不一致 | `rustup show`、`Get-Command rustc,cargo -All`、项目的 `rust-toolchain*` | 选项目指定或匹配的工具链；别卸载其他工具链 |
| 多套 JDK／版本不兼容 | `java -version`、`JAVA_HOME`、Gradle 工具链配置 | 用项目支持的 JDK；优先只看本轮会话覆盖，别改 wrapper 版本 |
| SDK／NDK 找不到或版本不符 | `ANDROID_HOME`／`ANDROID_SDK_ROOT`、`NDK_HOME`、`sdkmanager --list_installed`、项目配置与错误原文 | 指向已有 SDK；缺哪个包就只装需要的版本，然后重新跑最小构建检查 |
| 缺 Android Rust target | `rustup target list --installed` 与项目目标 ABI | 列出要添加的 target 并征得同意后 `rustup target add`，再验证目标列表 |
| `adb` 不在或没有设备 | 是否只影响安装／调试；`adb devices` | 构建可继续，但安装、logcat、真机复验全部标未验证 |
| 路径含非 ASCII 字符且 Android／Gradle 链异常 | 相关缓存与工具链路径；项目是否已配 ASCII 缓存目录 | 作为条件性排查：只为受影响工具设置 ASCII 缓存／目录，别断言所有 Rust 构建都会坏 |

这些是排查顺序，不是自动执行清单。执行安装或环境变量改动前先说明副作用；修复后回到原任务，不要顺手升级无关工具。
