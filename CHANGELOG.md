# Changelog

## 0.4.0 — 2026-12-23

- 新增 `references/wish-to-plan.md`：面向“许愿式开发”的需求梳理——先复述目的、最多问几个关键问题并给默认选项、给含 MVP／非目标／数据权限／验收标准的短计划、等用户确认后才实现；明确不把假设写成用户已确认。
- 新增 `templates/WORKLOG.md`：可复制的工作日志模板，配合要求 agent 留下真实工作痕迹、验证等级与遇到的问题。
- `SKILL.md`：第一步改为“把请求变成可确认的任务”；打开模糊许愿触发词；补充相应红线；版本 0.4.0。
- README／tests 与自检同步更新。

## 0.3.0 — 2026-12-23

- **计划确认后的交付路径必问**：若用户还没选过，开始实现前问一次“先做功能逻辑 + 页面预览版，还是直接构建 APK？”选先预览则迭代到功能冻结并再次得到同意才打包。
- 新增 `references/preview-first.md`：浏览器伪设备轻量模拟清单、边界、以及真机前的节省策略（先确认高风险需求与数据源、由便宜到贵、功能冻结再打包、原生风险静态预检、最小可行构建、一包多验、批量反馈）。
- 新增 `templates/light-preview-smoke.mjs`：在项目根用已有 Chrome／Edge 与 `playwright-core`／`playwright` 检查 390／360／320 视口的横向溢出、未捕获页面错误并截图；明确只是浏览器冒烟，不是 Android 模拟器。
- `SKILL.md` 路由、红线与版本更新；README、tests 增加对应入口与情境。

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
