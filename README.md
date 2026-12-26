# Antigravity Chuanban Plus（船板主题增强优化套件）

**简体中文** · [English](README.en.md)

面向 Google Antigravity 2.x（已实测 `2.43.1`）的 Claude 暖纸风格美化与性能优化套件，基于 **纯 CDP（Chrome DevTools Protocol）** 单守护架构运行，**不修改官方 `app.asar`**。

套件直接复用 [船板主题补丁 `v6.4.0`](https://github.com/Anarcadia/chuanban-antigravity-theme-patch) 的双层主题引擎、官方原生 `chrome.i18n` 桥接（原生中文下自动挂起 DOM 扫描零 CPU 开销）与 `4,613` 词条兜底汉化、内置 xterm 终端字体同步及原生零 CDP `Token 统计` 侧栏插件，并在此之上叠加四项轻量化增强：**高刷屏 GPU 动画减负 CSS**、**适配 `v6.3.2–v6.4.0+` 的底部 DSH 实时指标胶囊**、**零 DOM 篡改工作台效率增强**，以及 **Antigravity `2.38.0+` 飘雪叠加层兼容修复**。全系统仅保留 1 个船板原生守护进程（`AntigravityThemeDaemon`），无额外后台服务。

---

## 预览 (Preview)

实机运行效果（Antigravity `2.42.0+` / `2.43.1` + 船板 `v6.4.0` 单守护）：顶栏简洁无额外注入控件，累计统计位于左侧栏原生 **Token 统计** 插件，底部输入框常驻完整 DSH 指标胶囊与悬停详情卡。

**1. 整窗 Claude 暖纸工作台（Morandi 主题 + 中文汉化 + 原生 Token 统计侧栏；左侧项目与会话列表、工作区名称及个人对话内容已打码）：**

![整窗效果预览](assets/preview-workbench-full.png)

**2. 底部 DSH 实时指标胶囊与原生「上下文窗口」悬停详情卡（显示 `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>`、彩色进度圆环 SVG、缓存命中率及本轮/累计明细）：**

![底部 DSH 胶囊与悬停详情卡预览](assets/preview-bottom-pill.png)

---

## 核心增强与设计依据

在默认上游主题基础上，本套件针对高刷屏合成开销、客户端版本漂移与长对话操作效率，以独立用户层（`user/config.json`、`user/custom.css`、`user/custom.js`）做四项低侵入收口：

1. **高刷屏 GPU 动画减负与飘雪叠加层兼容（[`assets/theme-user-custom.css`](assets/theme-user-custom.css)）**
   - 禁用 12 组侧边栏 `[data-agent-state-dot]` / `agentStateDot` 空转脉动、`.shimmer-text-mask/.shimmer-text-content/.shimmer-text-track` 流光蒙版重绘、流式逐词 `span[style*="fade-in"]` 残留动画、装饰性 `.animate-pulse/.animate-ping/.animate-bounce` 与大面积 `[class*="backdrop-blur"]`，保留按钮悬停与点击交互反馈。
   - 针对 Antigravity `2.38.0+` 的 `[data-testid="holiday-snow-overlay"]` / `holiday-frost-overlay`，强制保持透明并对齐 `.surface-composer-card` 圆角，防止输入框被遮挡。

2. **适配 `v6.3.2–v6.4.0+` 的底部 DSH 实时指标胶囊（[`assets/theme-user-custom.js`](assets/theme-user-custom.js)）**
   - 事件驱动包装 `window.__ag_render_metrics`（零额外轮询定时器，通过 `ctx.onCleanup` 回收），同时解析船板新版 `inlineHtml` 与 `tooltipHtml`，在 `metricsMode: "full"` 下输出 `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>`，完整保留原生 `<svg class="ag-ctx-ring">` 进度圆环与悬停详情卡；切换至 `compact` 模式时原样透传。

3. **零 DOM 篡改工作台效率增强（[`assets/theme-user-custom.js`](assets/theme-user-custom.js)）**
   - `Alt+↑` / `Alt+↓` 对话轮次跳转（仅非编辑焦点触发）；已完成 `>= 48` 行长代码块提供手动折叠条（流式生成期间自动跳过）。
   - 使用浏览器原生 `CSS.highlights` 高亮纯文本中的裸 URL 与本地路径（不插入额外 DOM 节点）；`Ctrl/Cmd+点击` 直接打开 URL 或复制本地路径。
   - 追加至船板原生 `#ag-custom-context-menu` 底部（不拦截右键事件），按命中上下文提供 `@引用` 填入、裸链接打开/复制、紧凑斜杠指令芯片（`/compact` `/plan` `/grill-me` `/learn` `/goal`）与轮次导航。

4. **幂等配置、Windows 字体减负与单守护自愈（[`scripts/setup.mjs`](scripts/setup.mjs)）**
   - 通过 [`assets/theme-user-config.json`](assets/theme-user-config.json) 启用单一汉化引擎（兼容 `2.43.0+` 官方原生 `chrome.i18n` 智能挂起与 `4,613` 词条兜底）、`http://` + `https://` 本地回环源、`perfShield`、`cjkTildeFix`、原生右键菜单与单色侧栏图标，升级时自动保留用户已选的 `preset` / `darkPreset` / `metricsMode` 等偏好。
   - Windows 下自动检测高开销的 `791 MB` `Sarasa-SuperTTC.ttc` 并替换为拆分版 `SarasaUiSC-*.ttf`；随附只读/可逆的 `GOMEMLIMIT` 软上限配置工具（[`scripts/go-mem-limit.mjs`](scripts/go-mem-limit.mjs)）与存储体检归档脚本（[`scripts/storage-maintenance.mjs`](scripts/storage-maintenance.mjs)）。

---

## 实测性能数据与口径说明

下表为启用 [`assets/theme-user-custom.css`](assets/theme-user-custom.css) GPU 减负前后的对照实测数据（测试环境：Windows 11，高刷屏，`Antigravity 2.34.0` 14 项闭环压测脚本）：

| 观测维度 | 优化前 | 优化后实测 | 变化 |
| --- | --- | --- | --- |
| 活跃 GPU 动画数（6s 窗口） | `131` | **`0`** | `-100%` |
| 样式重算 `RecalcStyle`（6s 窗口） | `221–371 ms` | **`14 ms`** | `-94% ~ -96%` |
| `AG-GPU` 进程 CPU 占用 | `32.6%` | **`2.3%`** | `-92.9%` |
| 渲染帧率稳定性 | 滚动/切换偶发掉帧 | **`125 FPS`**（`max=10.1 ms`，`jank33=0`） | 零 33ms 卡顿帧 |

*口径说明：表中 GPU 动画、`RecalcStyle` 与帧率 Trace 采自 `Antigravity 2.34.0` 实测；`Antigravity 2.43.1` + 船板 `v6.4.0` 已完成功能、单守护状态、CDP 注入与零报错实机回归验证，未重复执行 14 项 GPU Trace 压测。*

---

## 快速开始 (Quick Start)

前置条件：**Node.js `>= 22.0.0`**、**Git**。

### 一句话交给 AI Agent 部署

> 请把 `https://github.com/jyxu0621/antigravity-chuanban-plus` 克隆（或拉取最新 `main`）到 `~/.gemini/config/skills/antigravity-chuanban-context-suite`，阅读 `SKILL.md` 和 `README.md`，运行 `node scripts/setup.mjs` 与 `node scripts/verify.mjs` 完成船板 `v6.4.0` 增强套件的部署与校验（保持纯 CDP 模式，不修改 `app.asar`，不强杀 Antigravity 主进程）。

### 手动安装 / 升级

**Windows (PowerShell)：**

```powershell
# 首次安装
git clone https://github.com/jyxu0621/antigravity-chuanban-plus.git "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"
cd "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"

# 已安装版本拉取更新
git pull --ff-only origin main

# 可选：预览路径而不改动任何文件
node scripts/setup.mjs --dry-run

# 一键部署与验证
node scripts/setup.mjs
```

**macOS / Linux：**

```bash
git clone https://github.com/jyxu0621/antigravity-chuanban-plus.git ~/.gemini/config/skills/antigravity-chuanban-context-suite
cd ~/.gemini/config/skills/antigravity-chuanban-context-suite
node scripts/setup.mjs
```

### 常用参数

| 参数 | 说明 |
| --- | --- |
| `--dry-run` | 仅打印解析路径，不写入文件 |
| `--fonts-from <目录>` | 传入船板字体目录（[Google Drive 下载](https://drive.google.com/drive/folders/1NX92SgVUqtSjWg6bt6sIJXy-cn7J_boC)）；Windows 检测到拆分版 `SarasaUiSC-*.ttf` 自动附加 `--retire-super-ttc` |
| `--retire-super-ttc` / `--skip-super-ttc-fix` | 显式启用或跳过 Windows `791 MB` `Sarasa-SuperTTC.ttc` 自动替换为拆分版 TTF |
| `--go-mem-limit <档位\|off>` | 配置或清除用户级 `GOMEMLIMIT`（`1536MiB`/`2GiB`/`2500MiB`/`3GiB`/`4GiB`/`off`），约束 Go `language_server` 内存 |
| `--theme-repo-dir <目录>` | 自定义上游船板仓库克隆路径（默认 `~/.gemini/antigravity/chuanban-theme-repo`） |
| `--skip-verify` | 安装结束时不自动执行 `verify.mjs` |

---

## 验证、已知边界与回滚

### 验证命令

```bash
# 全量验收（静态配置 + 官方 app.asar 洁净度 + 单守护状态 + 实时 CDP DOM/CSS/底栏胶囊）
node scripts/verify.mjs

# 静态与守护进程检查（Antigravity 未启动时）
node scripts/verify.mjs --skip-cdp

# 可选辅助工具（只读/可逆）
node scripts/go-mem-limit.mjs --status
node scripts/storage-maintenance.mjs --status
```

通过标准：`ok: true`、`cleanOfficialAsar: true`、`daemons.themeDaemonPids` 非空、`daemons.legacyDaemonPids: []`、`cdp.state.dshBottomPillHooked: true`、`cdp.state.workbenchEnhancerHooked: true`、`remediations: []`。

### 已知边界 (Limitations)

1. **首次启用 CDP 需重启客户端**：若安装前 Antigravity 未带 `--remote-debugging-port` 启动，脚本不会强杀宿主机进程；需手动退出并通过更新后的快捷方式重开一次 Antigravity，再运行 `node scripts/verify.mjs`。
2. **随客户端 DOM 演进的适配边界**：底部胶囊解析与飘雪叠加层修复依赖 Antigravity 2.x 与船板 `v6.3.x` 的现有 DOM/钩子约定；客户端大版本重构时需同步拉取上游与本仓库更新。

### 回滚与卸载

被覆盖的用户配置自动备份至 `~/.gemini/antigravity/theme-patch/user/backups/chuanban-plus/`。停止船板守护进程并执行船板卸载后，重启或重载 Antigravity 即可恢复原版界面；官方 `app.asar` 全程未作修改。

---

## 仓库结构

```text
antigravity-chuanban-plus/
├── .gitattributes                # 保持脚本 LF 行尾与 PNG 二进制属性
├── SKILL.md                      # Antigravity Skill 规范与 Agent 执行流程
├── README.md                     # 中文文档
├── README.en.md                  # English documentation
├── assets/
│   ├── preview-workbench-full.png  # 整窗工作台预览（已打码）
│   ├── preview-bottom-pill.png     # 底部 DSH 实时指标胶囊与悬停详情卡预览
│   ├── theme-user-config.json      # 船板 v6.4.0 适配配置
│   ├── theme-user-custom.css       # 高刷屏 GPU 减负与飘雪叠加层兼容 CSS
│   └── theme-user-custom.js        # 底部 DSH 胶囊与工作台效率增强脚本
└── scripts/
    ├── setup.mjs                 # 跨平台幂等安装/升级脚本
    ├── verify.mjs                # 静态、守护进程与实时 CDP 联合验收脚本
    ├── go-mem-limit.mjs          # 可选用户级 GOMEMLIMIT 配置工具
    └── storage-maintenance.mjs   # 只读存储体检与只移不删归档工具
```
