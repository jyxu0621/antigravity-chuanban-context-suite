# Antigravity 船板主题优化套件

**简体中文** · [English](README.en.md)

面向 Google Antigravity 2.x（已实测 `2.42.0`）的 Claude 暖纸风格美化与性能优化套件，基于 **纯 CDP（Chrome DevTools Protocol）** 运行，**不修改官方 `app.asar`**。

默认采用 **纯船板单守护架构**（仅运行 1 个 `AntigravityThemeDaemon`）：直接复用 [船板主题补丁 `v6.3.19`](https://github.com/Anarcadia/chuanban-antigravity-theme-patch) 的主题、汉化（4,583 词条）与原生零 CDP `Token 统计` 插件，并叠加本套件的四项针对性增强——**高刷屏 GPU 动画减负 CSS**、**适配 `v6.3.2–v6.3.19+` 的底部 DSH 实时指标胶囊**、**零 DOM 篡改工作台效率增强**与 **Antigravity `2.38.0+` 飘雪叠加层兼容修复**。从旧版升级时，安装脚本会自动停止并卸载冗余的 `ContextViewer` 与 `AntigravityPatchGuardian`；如需顶栏圆环面板或 Omni HTTP 206 流式预览，仍可通过 `--with-context-viewer` 按需启用。

---

## 预览 (Preview)

当前默认模式（纯船板 `v6.3.19` 单守护）实机效果：顶栏无额外注入控件，累计统计位于左侧栏原生 **Token 统计** 插件，底部输入框常驻完整 DSH 指标胶囊与悬停详情卡。

**1. 整窗 Claude 暖纸工作台（Morandi 主题 + 中文汉化 + 原生 Token 统计侧栏；左侧项目与会话列表、工作区名称及个人对话内容已打码）：**

![整窗纯船板效果预览](assets/preview-workbench-full.png)

**2. 底部 DSH 实时指标胶囊与原生「上下文窗口」悬停详情卡（显示 `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>`、彩色进度圆环 SVG、缓存命中率及本轮/累计明细）：**

![底部 DSH 胶囊与悬停详情卡预览](assets/preview-bottom-pill.png)

<details>
<summary>可选模式预览：启用 <code>--with-context-viewer</code> 时的精简版 ContextViewer <code>v0.8.10</code> 上下文弹窗</summary>

![可选精简版上下文面板预览](assets/preview-context-panel.png)

</details>

---

## 架构设计与优化依据

默认上游插件组合存在三类可观测的性能与维护瓶颈：**高刷屏下大量装饰性动画持续触发合成重绘**、**双守护进程并存带来的额外内存与 CDP 竞争**，以及**客户端大版本更新后的界面/格式漂移**。本套件对应做四项工程收口：

1. **默认单守护架构（退场冗余 `ContextViewer` / `PatchGuardian`）**
   - 船板 `v6.3.19` 已内置原生零 CDP `Token 统计` 侧栏插件与底部实时指标胶囊，与 `ContextViewer` 在核心监控能力上高度重叠。
   - `node scripts/setup.mjs` 默认仅保留船板 `AntigravityThemeDaemon`（单守护），并在升级旧机时自动停止 `AntigravityPatchGuardian`、清除系统自启任务并调用页面 disposer 卸载旧 `#ag-context-meter` 节点，减少 1 个后台 Node 进程、1 条常驻 CDP 连接与 1 项系统计划任务。
   - 若需要单会话深度分项面板或本地超大文件流式预览，传入 `--with-context-viewer` 即可恢复双守护（锁定已验证基线 `antigravity-context-viewer` `v0.8.10` / `ab5a41b`，启用三层防双开互斥锁与精简补丁 [`patches/context-viewer.patch`](patches/context-viewer.patch)）。

2. **高刷屏 GPU 动画减负与飘雪叠加层兼容（[`assets/theme-user-custom.css`](assets/theme-user-custom.css)）**
   - 禁用 12 组侧边栏 `[data-agent-state-dot]` / `agentStateDot` 空转脉动、`.shimmer-text-mask/.shimmer-text-content/.shimmer-text-track` 流光蒙版重绘、流式逐词 `span[style*="fade-in"]` 残留动画、装饰性 `.animate-pulse/.animate-ping/.animate-bounce` 与大面积 `[class*="backdrop-blur"]`，保留按钮悬停与点击反馈。
   - 针对 Antigravity `2.38.0+` 新增的 `[data-testid="holiday-snow-overlay"]` / `holiday-frost-overlay`，强制保持透明并对齐 `.surface-composer-card` 圆角，防止输入框被遮挡。

3. **适配 `v6.3.2–v6.3.19+` 的底部 DSH 实时指标胶囊（[`assets/theme-user-custom.js`](assets/theme-user-custom.js)）**
   - 事件驱动包装 `window.__ag_render_metrics`（无额外轮询定时器，通过 `ctx.onCleanup` 回收），同时解析新版 `inlineHtml` 与 `tooltipHtml`，在 `metricsMode: "full"` 下输出 `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>`，保留船板原生 `<svg class="ag-ctx-ring">` 进度圆环与悬停详情卡；切换至 `compact` 模式时原样透传。

4. **零 DOM 篡改工作台增强（[`assets/theme-user-custom.js`](assets/theme-user-custom.js)）**
   - `Alt+↑` / `Alt+↓` 对话轮次跳转（仅非编辑焦点触发）；已完成 `>= 48` 行代码块提供手动折叠条（流式生成期间跳过）。
   - 使用浏览器原生 `CSS.highlights` 高亮裸 URL 与本地路径（不插入额外 DOM 节点）；`Ctrl/Cmd+点击` 打开裸 URL 或复制本地路径（启用 `--with-context-viewer` 时直达 Omni HTTP `206 Range` 流式检视台）。
   - 追加至船板原生 `#ag-custom-context-menu` 底部（不拦截右键事件），按命中上下文提供 `@引用` 填入、裸链接操作、斜杠指令芯片（`/compact` `/plan` `/grill-me` `/learn` `/goal`）与轮次导航。

> 底层主题与汉化由上游 **[Anarcadia/chuanban-antigravity-theme-patch](https://github.com/Anarcadia/chuanban-antigravity-theme-patch)** (`v6.3.19`) 提供，本套件通过 [`assets/theme-user-config.json`](assets/theme-user-config.json) 启用单一汉化引擎（4,583 词条）、`http://` + `https://` 本地回环源、`perfShield`、`cjkTildeFix`、原生右键菜单与单色侧栏图标，升级时保留用户已选的 `preset` / `darkPreset` / `metricsMode` 等偏好。

---

## 实测性能数据与口径说明

下表为本套件 GPU 减负与守护进程优化前后的对照实测数据（测试环境：Windows 11，高刷屏，`Antigravity 2.34.0` 14 项闭环压测脚本）：

| 观测维度 | 优化前 | 优化后实测 | 变化 | 当前纯船板默认模式说明 |
| --- | --- | --- | --- | --- |
| 活跃 GPU 动画数（6s 窗口） | `131` | **`0`** | `-100%` | 由 `theme-user-custom.css` 提供，持续生效 |
| 样式重算 `RecalcStyle`（6s 窗口） | `221–371 ms` | **`14 ms`** | `-94% ~ -96%` | 由 `theme-user-custom.css` 提供，持续生效 |
| `AG-GPU` 进程 CPU 占用 | `32.6%` | **`2.3%`** | `-92.9%` | 同上 |
| 渲染帧率稳定性 | 滚动/切换偶发掉帧 | **`125 FPS`**（`max=10.1 ms`，`jank33=0`） | 零 33ms 卡顿帧 | 同上 |
| `PatchGuardian` 常驻内存 / CPU | `860 MB` / `51.6%` | `20–31 MB` / `0.0–0.6%` | `-96%` / `-99%` | **纯船板默认已退场（`0 MB` / `0%`）**；仅 `--with-context-viewer` 启用 |

*口径说明：GPU 动画、`RecalcStyle` 与帧率数据采自 `Antigravity 2.34.0` 压测；`Antigravity 2.42.0` + `v6.3.19-pure` 已完成功能、CDP 注入、单守护状态与零报错实机回归验证，未重复执行 14 项 GPU Trace 压测。*

---

## 快速开始 (Quick Start)

前置条件：**Node.js `>= 22.0.0`**、**Git**。

### 一句话交给 AI Agent 部署

> 请把 `https://github.com/jyxu0621/antigravity-chuanban-context-suite` 克隆（或拉取最新 `main`）到 `~/.gemini/config/skills/antigravity-chuanban-context-suite`，阅读 `SKILL.md` 和 `README.md`，运行 `node scripts/setup.mjs` 与 `node scripts/verify.mjs` 完成纯船板 `v6.3.19` 套件的部署与校验（默认自动退场旧版 ContextViewer；保持纯 CDP 模式，不修改 `app.asar`，不强杀 Antigravity 主进程）。

### 手动安装 / 旧机升级

**Windows (PowerShell)：**

```powershell
# 首次安装
git clone https://github.com/jyxu0621/antigravity-chuanban-context-suite.git "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"
cd "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"

# 已安装旧版直接拉取更新
git pull --ff-only origin main

# 可选：预览路径而不改动任何文件
node scripts/setup.mjs --dry-run

# 安装 / 升级（默认纯船板单守护，自动退场旧版 ContextViewer）
node scripts/setup.mjs
```

**macOS / Linux：**

```bash
git clone https://github.com/jyxu0621/antigravity-chuanban-context-suite.git ~/.gemini/config/skills/antigravity-chuanban-context-suite
cd ~/.gemini/config/skills/antigravity-chuanban-context-suite
node scripts/setup.mjs
```

### 常用参数

| 参数 | 说明 |
| --- | --- |
| `--dry-run` | 仅打印解析路径与目标模式，不写入文件 |
| `--with-context-viewer` | 可选启用精简版 `ContextViewer v0.8.10`、单实例 `AntigravityPatchGuardian` 与 Omni HTTP 206 流式检视台 |
| `--fonts-from <目录>` | 传入船板字体目录（[Google Drive 下载](https://drive.google.com/drive/folders/1NX92SgVUqtSjWg6bt6sIJXy-cn7J_boC)）；Windows 检测到拆分版 `SarasaUiSC-*.ttf` 自动附加 `--retire-super-ttc` |
| `--retire-super-ttc` / `--skip-super-ttc-fix` | 显式启用或跳过 Windows `791 MB` `Sarasa-SuperTTC.ttc` 自动替换为拆分版 TTF |
| `--go-mem-limit <档位\|off>` | 配置或清除用户级 `GOMEMLIMIT`（`1536MiB`/`2GiB`/`2500MiB`/`3GiB`/`4GiB`/`off`），约束 Go `language_server` 内存 |
| `--theme-repo-dir <目录>` | 自定义船板仓库克隆路径（默认 `~/.gemini/antigravity/chuanban-theme-repo`） |
| `--context-viewer-dir <目录>` | 自定义 `antigravity-context-viewer` 克隆路径（配合 `--with-context-viewer`） |
| `--latest` / `--skip-tests` / `--skip-verify` | 基于上游 `HEAD` 打补丁 / 跳过 ContextViewer 单测 / 跳过结尾 `verify.mjs` |

---

## 验证、已知边界与回滚

### 验证命令

```bash
# 全量验收（静态配置 + 官方 app.asar 洁净度 + 守护进程数 + 实时 CDP DOM/CSS/底栏胶囊）
node scripts/verify.mjs

# 静态与守护进程检查（Antigravity 未启动时）
node scripts/verify.mjs --skip-cdp

# 可选辅助工具（只读/可逆）
node scripts/go-mem-limit.mjs --status
node scripts/storage-maintenance.mjs --status
```

纯船板默认模式通过标准：`ok: true`、`mode: "pure-chuanban"`、`cleanOfficialAsar: true`、`daemons.patchGuardianPids: []`、`cdp.state.dshBottomPillHooked: true`、`cdp.state.contextMeterMounted: false`、`remediations: []`。

### 已知边界 (Limitations)

1. **首次启用 CDP 需重启客户端**：若安装前 Antigravity 未带 `--remote-debugging-port` 启动，脚本不会强杀宿主机进程；需手动退出并通过更新后的快捷方式重开一次 Antigravity，再运行 `node scripts/verify.mjs`。
2. **纯船板模式不含 Omni 流式预览与单会话分项面板**：Omni 本地文件流式服务依赖 `PatchGuardian` 回环网关，因此纯船板模式下右键菜单自动隐藏 Omni 入口并将 `Ctrl/Cmd+点击` 本地路径降级为复制路径；如需该能力，执行 `node scripts/setup.mjs --with-context-viewer` 即可恢复。
3. **随客户端 DOM 演进的适配边界**：底部胶囊解析与飘雪叠加层修复依赖 Antigravity 2.x 与船板 `v6.3.x` 的现有 DOM/钩子约定；客户端大版本重构时需同步拉取本仓库更新。

### 回滚与卸载

被覆盖的用户配置自动备份至 `<STATE_DIR>/backups/skill-setup/`。停止船板守护进程（若启用过 `--with-context-viewer`，一并停止 `AntigravityPatchGuardian`）并卸载船板后，重启或重载 Antigravity 即可恢复原版界面；官方 `app.asar` 全程未作修改。

---

## 仓库结构

```text
antigravity-chuanban-context-suite/
├── .gitattributes                       # 保持 .patch 原始字节与 LF 行尾
├── SKILL.md                             # Antigravity Skill 规范与 Agent 执行流程
├── README.md                            # 中文文档
├── README.en.md                         # English documentation
├── assets/
│   ├── preview-workbench-full.png       # 纯船板 v6.3.19 整窗工作台预览（已打码）
│   ├── preview-bottom-pill.png          # 底部 DSH 实时指标胶囊与悬停详情卡预览
│   ├── preview-context-panel.png        # 可选 ContextViewer 精简面板预览
│   ├── theme-user-config.json           # 船板 v6.3.19 适配配置
│   ├── theme-user-custom.css            # 高刷屏 GPU 减负与飘雪叠加层兼容 CSS
│   ├── theme-user-custom.js             # 底部 DSH 胶囊与工作台效率增强脚本
│   └── antigravity-patch-guardian.mjs   # 可选单实例 CDP + Omni 回环网关（--with-context-viewer）
├── patches/
│   └── context-viewer.patch             # 基于 upstream@ab5a41b (v0.8.10) 的可选精简补丁
└── scripts/
    ├── setup.mjs                        # 跨平台幂等安装/升级脚本（默认纯船板单守护）
    ├── verify.mjs                       # 分模式静态、进程与实时 CDP 联合验收脚本
    ├── go-mem-limit.mjs                 # 可选用户级 GOMEMLIMIT 配置工具
    └── storage-maintenance.mjs          # 只读存储体检与只移不删归档工具
```
