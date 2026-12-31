# Changelog

## 0.11.0 — 2026-12-31

根据新应用一轮完整开发（模糊许愿 → 浏览器预览多轮迭代 → Windows/Android 原生打包 → 真机反馈后修复）的日志与暂存候选更新：

- `native-ui.md`：U2 补安全区单位换算（原生 Insets 物理像素 → CSS px 需除以 density；避免与 env 双重留白；系统栏图标随主题）；U5 补浮层关闭反向动画与延迟卸载、等待移除的测试；新增 U12 移动端不要自动聚焦文本输入（焦点放到容器/错误汇总，复制回退不建隐藏 textarea）；U13 返回回到来源并保留搜索/筛选现场。
- `environment-build.md`：E9 补 APK 体积异常时检查 ZIP 孤立条目残留、先备份再 clean 重建；E11 补 `tauri init` 默认身份/窗口/Cargo 名称的检查；新增 E13 构建被会话重置/后台任务丢失后先查产物与进程再续跑。
- `verification-delivery.md`：V9 补按版本与逐项记录用户确认；新增 V13 外部网络波动与 reload 后模拟注入丢失的区分。
- `logic-data.md`：新增 L10b：HTTP 200 不等于正文可提取或链接有效（JS 壳、软 404），要检查标题/内容并给动态页回退。
- `ux-polish.md`：X4 补演示容器/导航/气泡/硬编码品牌表面的深色检查；新增 X18 列表层区分可交互与静态项、X19 主题/模板差异不能只换颜色、X20 主视口留给主内容、X21 整卡点击 stretched-link、X22 复制给其他 Agent 的提示词默认短而可执行。
- `preview-first.md` / `wish-to-plan.md` / `windows-desktop.md`：首版先确认核心任务与主入口；Vite watch 忽略临时目录；Tauri 初始化默认值与中断构建的处理。
- 测试情境 75–92、README、版本同步；均为通用表述，不写具体应用名。

## 0.10.1 — 2026-12-30

- 兼容性修正：`engines.dsh` 从 `^0.3.0-rc.4` 改为 `^0.3.0-rc.4 || ^0.4.0-rc.2`，允许在 DSH 0.4.0-rc.2 上通过插件安装的版本检查；无运行时代码变更。

## 0.10.0 — 2026-12-30

内容通用化（仍限定 Tauri 2 Windows/Android 技术栈）：

- 重写 `references/ux-polish.md`：X1–X17 改为通用 UX 模式（账号／身份、选择器与表单、统计口径、派生数量、终态归档、自动与手动数据、换算估算、CSS 作用域等），具体产品词只作为括号例子；去掉余额、积分、tokens、plan、WorkBuddy、`.hero-stats` 等默认对象。
- `SKILL.md` 的 description、UX 路由和红线改用通用类别词；版本 0.10.0。
- `logic-data.md`（L3、L5、L8、L10–L13）、`native-ui.md`（U6、U8–U11）、`verification-delivery.md`（V8–V11）、`preview-first.md`（数据流、设备能力、数据源、验收清单）、`local-sync.md`（同步范围、用户数据、口令用词）、`windows-desktop.md`（观测数字、同步迭代为条件步骤）、`environment-build.md`（E9 去掉项目专属数字）改为通用表述。
- `tests/scenarios.md` 的标题与 17–23、37–42、56、60–74 改为通用示例；README 特性与路由同步。

## 0.9.0 — 2026-12-30

根据 v0.8.6 的体验迭代与真机反馈更新 UX／业务规则：

- `references/ux-polish.md` 新增 X12–X17：已用／剩余的统一口径与连带重算、用完归档而不是静默消失、“新余额”入口贴近总额并按用户语言命名、自动来源分已接入／未接入、无官方口径的换算必须标未估算且可解释、共享 CSS 作用域与信息层级。
- `references/logic-data.md` 新增 L13：数量扣减、分摊、归零归档与估算规则必须在业务层单点实现、可测试；不得猜换算公式。
- README、version 0.9.0 与测试情境 69–74 同步；本轮只更新 skill 内容，不提交插件市场 PR。

## 0.8.0 — 2026-12-29

根据 v0.8.4–v0.8.5 的体验级迭代日志（多账户／扫码登录、深色模式、全局版平台、未过期总量、平台收纳栏、学习型快捷项、图标与 plan 选择器）新增用户体验细节卡：

- 新增 `references/ux-polish.md`（X1–X11）：登录／切换账号入口与真实官方登录方式、切换账户清旧快照、深色模式全页面检查、分组折叠选择器与选择后收键盘、同一表单只留一个同类选择器且隐藏字段不校验不聚焦、按单位汇总未过期总量、学习型快捷项排序与持久化、图标居中与 Android 安全区、自动值/手动记录不默认算冲突、用数字和截图验收。
- `SKILL.md` 增加 UX 细节触发词和路由（`references/ux-polish.md`）；`version` 0.8.0；README／package 同步；tests 增加 60–68 的 UX 情境。
- 日志中 v0.8.5 打包等信息只作为项目状态，不写进通用 skill。

## 0.7.0 — 2026-12-27

根据同一项目的长期实验日志（Android→Windows→双端同步尝试→Windows 自动余额→多次功能调整，日志已膨胀到 186k 字符）优化“许愿更省心、细节自己管、token 更少”：

- `SKILL.md` 新增「省 token 的默认节奏」：先读一页 `PROJECT_STATE.md` 和最近日志、增量修改、同一事实只详写一处、按改动范围测试、不改原生不重打包、回复先结论、用户砍掉的方向立即停投。
- 新增 `templates/PROJECT_STATE.md`（一页当前状态，每轮覆盖更新）；`templates/WORKLOG.md` 改为简短模板（默认 ≤20 行、不抄 README／测试清单／文档）。
- `wish-to-plan.md`：可安全决定的实现细节不问用户；小改不重走完整问卷；用户说“按推荐默认”整批采用；方向被砍掉立即停止投入。
- `preview-first.md`：只改 Web／文档／测试不重打包；旧产物注明对应提交和包含的改动。
- `native-ui.md`：新增 U11，自动刷新必须有可见手动刷新入口和最近更新时间。
- `logic-data.md`：L11 补自动数据快照的备份完整性。
- `windows-desktop.md`：Android-only 依赖的 target/cfg/capability 隔离、第三方 Gradle 自动装 SDK 的副作用、Windows 凭据大小限制、WebView2 冒烟隔离用户数据与进程、重编 exe 哈希可能变化。
- 自检、README、包元数据与版本更新；参考卡仍为九张。

## 0.6.0 — 2026-12-24

- 范围升级：从“Windows 主机上的 Tauri 2 Android”扩为 **Windows 桌面 + Android 双端 Tauri 2 应用**；skill 名称保留 `android-tauri-workflow` 以兼容现有目录与调用。
- 新增 `references/windows-desktop.md`：Windows 桌面构建工具链（MSVC Build Tools、WebView2）、构建/产物身份、桌面窗口/插件/存储差异与双端验证顺序。
- 新增 `references/local-sync.md`：本地数据不上云但允许设备直传的边界、账密式本地配对验证、PAKE/TLS 等成熟方案、LAN 优先与蓝牙后置、发现/撤销、记录版本与删除墓碑、冲突合并、幂等/回滚、双实例到真机的验证清单。
- `SKILL.md`：双端描述与路由、目标平台确认、双端分别验证与同步红线；`wish-to-plan.md` 增加目标平台/双端同步问题；`preview-first.md` 的构建措辞扩到 Windows 安装包并明确 WebView2 边界。
- README、locale、package 元数据与版本更新；参考卡增至九张。同步/配对规则是前置设计检查，尚未经实战验证。

## 0.5.0 — 2026-12-24

根据第二次许愿式实验（多平台积分过期管理 App，预览迭代 5 版后真机验证）的实际日志补充：

- `environment-setup`：DSH 工作区 `windows-acl workspace grant failed` 是沙箱权限问题，按诊断指引处理，不重装工具链。
- `environment-build`：E11 从纯 Web 预览接 Tauri 时，`tauri init` 可能没给已有 `package.json` 加 `"tauri": "tauri"` 脚本，Gradle 会在 Rust 编译后才报 `Missing script: "tauri"`；E12 多次真机验收要保持 applicationId／签名／递增 versionCode 才能覆盖安装并保留数据；E9 得到第二次实战确认（245→32.31 MiB）并补子进程构建脚本。
- `logic-data`：L10 用户提供的数据标来源与未联网核验；新增 L12 持久化数据与用户输入同样要在插入 HTML 前转义。
- `verification-delivery`：V10 增补常见“假红”来源（夹具默认值、隐藏 DOM、日期边界、fixed 元素截图偏移）；V11 平台侧“未通过开发者验证”提示按用户口径可记为已知非阻断、非必解决项，不擅自换签名／包名；V12 第三方 logo／数据要记来源和许可。
- `preview-first`：预览小改只跑受影响测试＋核心冒烟，冻结前再跑全量；Vite watch 忽略 artifacts／临时文件；按目标设备选 ABI（通常单 aarch64，兼容旧机才加 armv7）。
- `wish-to-plan`：用户只是提问或讨论时不自动开始实现；确认后追加新需求按变更处理并更新计划／验收。
- `SKILL.md`、tests 与自检同步；版本 0.5.0。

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
