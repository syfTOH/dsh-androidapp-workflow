# 构建、ABI 与产物（environment-build）

**何时读**：要决定本轮是否构建、修构建失败、核对 APK 大小／ABI／缓存，或确认改动是否进入安装包。缺工具、首次换机先读 `environment-setup.md`。

- **E5 按交付需求构建**：用户明确不编译就只做要求的轻量验证。顺序一般是先逻辑测试、类型检查、浏览器小步预览，功能冻结或用户要 APK 时再原生打包。报构建代价用本次实测，不报固定分钟数。
- **E6 原生构建前先过便宜检查**：已知会阻断构建的 Kotlin／API／签名／环境问题先静态核对；修一小处后先做最便宜的编译或检查，确认再付全量时间。不要把一次全量打包当第一次试错。
- **失败先看原始错误**：保留完整错误、上一条成功命令、当时的环境和当前目录；先查是否同一工具链、同一 ABI、同一 shell。找不到工具或环境变量时转 `environment-setup.md`，不要先重装依赖或换技术栈。
- **E7 ABI、缓存与体积分开看**：若先构建全 ABI 再构建单 ABI，检查 `gen/android/app/src/main/jniLibs` 等位置有没有旧 ABI 的 `.so` 残留，再核对 APK 内实际 ABI。按分发目标选 arm64 或 universal；区分 debug 与 release 的耗时／体积；调试符号、LTO 等是配置相关的历史观测，不硬编码某一版本的文件大小，也不要把 `target` 目录大小当作安装包大小。
- **E8 验证真实产物**：构建成功不等于改动进了安装包。必要时核对指纹／哈希、解包或在安装后确认；Tauri 前端资源可能嵌在 `.so` 里，APK 中未必有独立的 HTML 文件。检查方法依当前构建产物而定。
- **E9 体积不变先 clean 再测**：改调试符号或资源后，`.so` 已变小而 APK 仍可能保持旧大小或异常大。历史实验里，去掉调试符号后 `.so` 约降到 11.6 MB，APK 却仍是 136 MB 级；在生成的 Android 工程执行 `gradlew.bat clean --no-daemon` 后重建才回到约 19.6 MB。后来双 ABI 项目也从约 245 MiB 经同样排查 clean 后降到约 32.31 MiB（未剥离调试符号的两套 Rust `.so` 占体积约 94%）。遇此先核对 APK 内 `.so`、资源与哈希；怀疑增量打包残留时，clean 后重建，再验签名、对齐和 ABI。以最终 APK 实际文件为准；若确认是调试符号，可只在本次构建进程试 `CARGO_PROFILE_DEV_DEBUG=0`、`CARGO_PROFILE_DEV_STRIP=true`，不要默认改全项目配置；反复使用时把它放进只对子进程生效的构建脚本，别写全局环境。这些数字只是历史观测。
- **E10 Windows 上 jniLibs 的 symlink 回退**：日志出现 `symlink creation was denied by the OS; falling back to a copy` 时，如果构建继续并成功，说明 Tauri 已改用复制；不要因此去改 Windows 开发者模式或系统设置。只有构建失败或产物内容不对才继续查。
- **E11 从纯 Web 预览接上 Tauri 2 Android**：已有 Vite 前端时，用显式 `frontendDist`／`devUrl`／`beforeBuildCommand` 把现有构建接进来，别让初始化另起前端模板。生成 `src-tauri` 后检查根 `package.json` 有没有 `tauri` script：历史实验里 Tauri Android Gradle 插件会调用 `npm run tauri android android-studio-script …`，缺 `"tauri": "tauri"` 时会在 Rust 编译结束后于 Gradle 阶段以 `Missing script: "tauri"` 失败。补好并确认 `npm run tauri -- --version` 可执行后，再付原生构建时间；`tauri android init` 前按策略设 `RUSTUP_AUTO_INSTALL=0`。
- **E12 覆盖安装的包身份要一致**：多次真机验收时，保持相同 applicationId、同一签名证书并递增 versionCode，用户才能覆盖升级并保留本机数据。debug 包常带 `.debug` 后缀并用 debug 证书，与正式包不是同一身份，不能直接互相覆盖或共享 WebView localStorage。若必须换包名／签名／构建类型，先说明旧数据需要备份导出或重装并征得同意，不擅自卸载用户数据。
- **记录构建现场**：保存本次用的命令、ABI、产物路径和大小；同一问题重试前先看是否已有答案。不要重复相同失败命令，也不要因为一次失败就升级全部工具。

以上时长、体积、优化开关都是条件性经验。先看项目当前配置、构建类型和错误原文，再决定下一步。
