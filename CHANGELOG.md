# Changelog

## 0.2.0 — 2026-12-23

根据一次真实天气 app 实验（空目录 → Tauri 2 + Vite/TS → Android arm64 debug APK → 用户反馈真机验收通过）补充：

- `environment-setup`：`rustup` 不在 PATH 不等于 Rust 不可用（直接查 `cargo`／`rustc` 与 sysroot 目标库）；`sdkmanager` 的 XML 版本警告与 Gradle 弃用警告不等于失败；补充相关速查行。
- `environment-build`：调整编译选项后 `.so` 变小而 APK 仍异常大时，先在生成的 Android 工程 clean 再重建并重新验签、对齐、ABI；Windows jniLibs symlink 回退复制不阻断就不改系统设置。
- `native-ui`：新增外部域名要同步 `csp`／`devCsp`；定位授权通过不等于拿到位置（粗粒度、有限超时、有界重试、仅真机确认）；丢弃迟到的异步响应。
- `logic-data`：外部 API 用目标语言真实输入验证、做运行时响应校验；数据源的当地墙上时间不要用设备时区重新解释；持久化的会话状态要有版本、校验与 TTL。
- `verification-delivery`：看合并后的 Manifest 而非只看源码请求；真机验收反馈要留痕；先排除测试装置（全局 offline 下 reload、PowerShell URL 变量插值）的问题。
- `tests/scenarios.md`：补充对应验收情境。`SKILL.md` 更新路由与红线；版本升到 0.2.0。

## 0.1.0 — 2026-12-22

- 首个公开版：六步工作流、环境门与缺失工具最小修复、五张参考卡、DSH 薄 bundle 封装、MIT 许可、自检脚本与手工验收情境。
