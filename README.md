# Antigravity 船板主题优化套件（纯净单守护默认 · 可选上下文监控）

**简体中文** · [English](README.en.md)

**仿Claude风格的antigravity反重力美化插件**：面向 Google Antigravity 2.x（已实测适配最新 **`2.42.0+`**），默认采用**极致纯净纯船板单守护架构**（仅保留船板原生 `AntigravityThemeDaemon` 1 个守护进程，自动退场旧版 `ContextViewer` / `AntigravityPatchGuardian` 与计划任务），集成 **船板暖纸主题 `v6.3.19`**（3 层 SSoT 桥接引擎 + 零 `:has()`/`:nth-*` CSS 架构、`window.nativeStorage` 6 键高对比度镜像、原生零 CDP 侧栏插件 `Token 统计` 与官方主题插件、`4,583` 词条单一汉化引擎、零 VDOM 单波浪号 `~` 防误删保护、7 槽位皮肤含 `meadow`/`forest-night`、原生紧凑右键菜单、`perfShield` 性能护盾、M1+M2 自动接管）与本套件专属增强：**完整版底部 DSH 实时指标胶囊**（已修复适配船板 `v6.3.2–v6.3.19+` 新格式，显示 `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>` 并保留原生彩色进度圆环 SVG 与完整悬停详卡）、**高刷屏 GPU 动画减负 CSS**（含 `.shimmer-text-track` 与冬季飘雪叠加层兼容修复）及**工作台效率增强**（`Alt+↑/↓` 轮次跳转、`>= 48` 行长代码块折叠、`CSS.highlights` 裸链接/路径高亮、右键 `@引用` 与斜杠指令芯片栏）。如需顶栏圆环与单会话深度分项拆解面板（及 Omni HTTP 206 流式预览），仍可通过 `--with-context-viewer` 按需开启极简版 ContextViewer `v0.8.10`。全程纯 CDP 运行，**零修改官方 `app.asar`**。

---

## 实测性能提升（Antigravity `2.34.0` 14/14 闭环压测）

| 观测维度 | 优化前 | 优化后（本版本实测） | 改善幅度 |
| --- | --- | --- | --- |
| 页面活跃 GPU 动画数（6s 窗口） | `131` | **`0`** | **-100%** |
| 样式重算 `RecalcStyle` 耗时（6s 窗口） | `221–371 ms` | **`14 ms`** | **-94% ~ -96%** |
| `AG-GPU` 进程 CPU 占用 | `32.6%` | **`2.3%`** | **-92.9%** |
| `PatchGuardian` 守护常驻内存 (RSS) | `860 MB`（冷启动 +233 MB 尖峰） | **`20–31 MB`**（连续运行近 3 小时实测 `20 MB`） | **-96% ~ -97%** |
| `PatchGuardian` 后台 CPU 占用 | `51.6%` | **`0.0–0.6%`** | **-99%** |
| 渲染帧率稳定性（高刷屏） | 滚动/切换对话偶发掉帧 | **`125 FPS`**（`max=10.1 ms`，`jank33=0`），闭面板 JS 热点 `0/4,982` | **丝滑零掉帧** |

---

## 预览 (Preview)

> 当前默认采用 **纯船板 `v6.3.19` 单守护模式**（仅 1 个 `AntigravityThemeDaemon` 进程，零额外后台守护）：顶栏彻底清爽无多余插件，累计统计使用左侧栏原生零 CDP **Token 统计** 插件，底部输入框展示修复版 **DSH 完整实时胶囊**（`入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>` + 原生彩色进度圆环 SVG）及完整悬停详情卡。

**1. 整窗 Claude 风格纯船板工作台（Morandi 暖纸主题 + 4,583 词条汉化 + 原生 Token 统计侧栏，已对侧栏项目/对话列表及私人信息打码脱敏）：**

![整窗纯船板效果预览](assets/preview-workbench-full.png)

**2. 底部 DSH 完整实时指标胶囊 + 船板原生「上下文窗口」悬停详情卡（适配 `v6.3.2–v6.3.19+`，含指令/对话/缓存命中率与本轮/累计明细）：**

![底部 DSH 胶囊与悬停详情卡预览](assets/preview-bottom-pill.png)

<details>
<summary>可选模式预览：通过 <code>--with-context-viewer</code> 开启的极简版 ContextViewer <code>v0.8.10</code> 上下文面板</summary>

![可选极简版上下文面板预览](assets/preview-context-panel.png)

</details>

---

## 上游项目与深度定制说明 (Upstream Projects & Adaptations)

本仓库整合、分工并深度优化了两个开源社区项目，避免双观察器冲突与后台资源风暴：

1. **[Anarcadia/chuanban-antigravity-theme-patch](https://github.com/Anarcadia/chuanban-antigravity-theme-patch)**（船板主题补丁，已验证至 `v6.3.19`）
   - 复用与职责：全权负责 3 层 SSoT 主题桥接与 7 槽位亮/暗主题（含 `morandi`、`absolutely`、`meadow` 草墨石砚、`onyx`、`claude-warm`、`forest-night` 幽林深色）、`2.42.0` Electron `window.nativeStorage` 6 键镜像与深浅双态表面令牌、主画布/右栏内凹纸槽质感、零 `:has()` 与零 `:nth-*/:empty` CSS 架构、零 VDOM 破坏的单波浪号 `~` 防误删保护（`cjkTildeFix`）、原生仿 Claude 紧凑右键菜单（`contextMenu: true`，`Shift+右键` 无损让位官方菜单）、`perfShield` 性能护盾、默认关闭的按需官方 CLI 配额卡（`quotaBar: false`）、原味单色插件图标切换（`tokenIconStyle: "monochrome"`）、**单一 `4,583` 词条桌面汉化引擎**（`i18n: true`，兼容 `2.42.0` 新设置侧栏分组防误翻）、原生零 CDP 侧栏插件 **Token 统计**（含 `Gemini Helium` 与去 `"4"` 标签归一化）与官方主题插件、新会话自愈底部实时指标胶囊（`metrics: true`, `metricsMode: "full"`）、Antigravity `2.33–2.42+` `M1+M2` 自动接管与 Win32 零 WMI PEB 回退。
   - 本仓库定制（[`assets/theme-user-config.json`](assets/theme-user-config.json)、[`assets/theme-user-custom.js`](assets/theme-user-custom.js)、[`assets/theme-user-custom.css`](assets/theme-user-custom.css)）：
     - **DSH Harness 风格底部胶囊（已适配船板 `v6.3.2–v6.3.19+`）**：通过事件驱动包装 `window.__ag_render_metrics`（零额外定时器、`ctx.onCleanup` 无泄漏回收），从船板 `v6.3.2+` 新版 `inlineHtml` + `tooltipHtml` 自动解析上下文用量、百分比、输出 Token、速度与首字耗时（TTFT），在 `metricsMode: "full"` 时将底部 `#ag-live-metrics-pill` 格式化为 `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>` 并原样保留船板彩色进度圆环 SVG 与悬停详情卡；若用户手动切至 `compact` 纯圆环模式则自动无损透传。
     - **高刷屏 GPU 合成减负 CSS + Antigravity `2.38.0+` 冬季飘雪叠加层兼容修复（`theme-user-custom.css`）**：关闭侧边栏 12 组 `[data-agent-state-dot]` / `agentStateDot` 144Hz 空转脉动、`.shimmer-text-mask/.shimmer-text-content/.shimmer-text-track` 流光蒙版重绘、流式逐词 `span[style*="fade-in"]` WAAPI 残留动画、装饰性 `.animate-pulse/.animate-ping/.animate-bounce` 与大面积 `[class*="backdrop-blur"]` 毛玻璃，同时保留全部悬停/点击交互反馈；精确覆盖 `[data-testid="holiday-snow-overlay"]` / `holiday-frost-overlay`，防止输入框被误染遮挡或削平圆角。
     - **弹窗最高层叠与原生视图穿透避让**：上下文弹窗 `#panel` 展开时自动将 `#ag-context-meter` 及层叠祖先提权至 `z-index: 2147483500` 并通知 `wcvBrowser.setPortalOverlayOpen(true)`（关闭后无损还原）；监听宿主父节点 `childList` 与捕获阶段点击事件，保底重连间隔放宽至 `15s`。
     - **工作台效率增强 + 裸链接高亮 + Omni 超大文件流式检视台（零 `innerHTML` · 零轮询 · 与船板 `v6.0.7` 右键菜单无缝融合）**：
       - `Alt+↑` / `Alt+↓` 轮次跳转（仅非编辑焦点生效）、已完成 `>= 48` 行长代码块手动折叠/展开（流式吐字期间自动避让、收起补偿滚动）；
       - 基于原生 `CSS.highlights` 的**零 DOM 篡改裸链接 / 裸本地路径高亮**，`Ctrl/Cmd+点击` 纯文本裸 URL 直接打开、点击本地路径直达 Omni 检视台；
       - 与船板 `v6.0.7` 原生 `#ag-custom-context-menu` 无缝协同追加（零事件抢夺）：命中文件药丸或裸本地路径时追加 `⚡ Omni 流式预览` 与 `📎 作为 @引用 填入`，命中裸 URL 追加打开/复制，会话空白处追加紧凑斜杠指令芯片栏（`/compact` `/plan` `/grill-me` `/learn` `/goal`）与轮次导航；
       - **Omni 流式检视台**：复用现有 `PatchGuardian` `127.0.0.1` 回环网关新增 `POST /omni-stat` + 单文件 10 分钟 HMAC 子令牌 `GET /omni-stream`（完整支持 HTTP `206 Range`、严格拦截 UNC/设备名/`.ssh`/`.env`/`Cookies`/`state.vscdb` 等敏感凭据路径），无需额外后台进程即可流式预览超大视频/音频、透明棋盘格缩放图片与 SVG、PDF、沙盒 HTML、分片筛选 `CSV/TSV/JSONL` 表格、字体样张及 `256 KB` 分片代码/日志。

2. **[elviscjn-cjn/antigravity-context-viewer](https://github.com/elviscjn-cjn/antigravity-context-viewer)**（**可选插件**，默认关闭，可通过 `node scripts/setup.mjs --with-context-viewer` 开启；锁定已验证基线 `v0.8.10` / `ab5a41b7d515643fbbdd9dde8dc940e520a131b0`）
   - 复用与极限精简（[`patches/context-viewer.patch`](patches/context-viewer.patch)）：
     - 顶栏仅保留 **`#badge`（上下文进度环 + `%`）** 与 **`#badge-speed`（`⚡ tok/s` + ELV-93 纯 SVG 等待沙漏）**，面板保留当前会话上下文、速度对比（ELV-91）、会话时间线与设置页（`max-height: min(580px, calc(100vh - 96px))`，隐藏态启用 `content-visibility: hidden`）。
     - 彻底移除冗余顶栏与面板模块：`#badge-quota` / `#panel-quota`（限额提示）、`#badge-cli` / `#cli-launch-toast`（CLI 入口）、`#badge-tokens` / `#panel-tokens`（由船板 `v5.5.3` Token Analytics 接管）、`#tab-ctx-models` / `#pane-ctx-models`、提示词增强卡片、品牌/语言卡片、外观停靠偏好卡、`ProxyNoTun`、调色抽屉及启动更新弹窗（`autoCheckUpdate = false`），并修复上游 `v0.8.9` 模板中 `#pane-ctx-settings` 多余闭合标签 `</div></div>` 的结构嵌套缺陷。
     - 关闭 ContextViewer 重复汉化模块（同时将 `modules.chinese.enabled = false` 与 `modules.chinese.language = "en"` 写盘并读回校验，且 `PatchGuardian` 在检测到船板 `i18n: true` 时强制阻断 `i18n-runtime.js` 注入），三层防呆彻底杜绝双 `MutationObserver` 竞争 DOM；若从旧版热升级，重载一次窗口（`Ctrl+Shift+R`）即可释放旧窗口内存中的历史汉化闭包。
     - **渲染层深度防卡顿优化**：关闭面板时 `render()` / `syncSpeedBadgeText()` / `updateWaitOnly()` 走 O(1) 快路径（展开面板时通过 `panelRenderDirty` 立即刷新）；`resolveLatestSessionCallRecord()` 改用 16 条尾窗扫描 + 记忆化缓存；`requestPoll()` 改用 O(1) 流式状态检测与视觉签名去重（流式 `1.5s` / 闭面板空闲 `5s` / 开面板空闲 `3s` / 后台标签 `20s`）；后台标签 `tick()` 2s 节流；`hostDomObserver` 去掉 `characterData`/`attributes` 并做 `250ms` 节流 + titlebar 快路径；硬停用 `/quota`、`/accounts-overview`、`/record-calls` 与后台 15s `/token-history` 轮询（包括门控 `heatmap.js` 冷启动拉取，消除冷启动 10s CPU 与 +170 MB 内存尖峰），`/scan` 改为严格按需触发（展开底层技术审计抽屉或手动刷新时才扫描）；`ensureHostDocked()` 保持弹窗展开时的提权 `z-index`；`openGithubRepo` 通过回环桥 `/open-external` 打开。

3. **超轻纯 CDP + 动态回环桥接守护**（[`assets/antigravity-patch-guardian.mjs`](assets/antigravity-patch-guardian.mjs)）
   - 零改盘官方 `app.asar`（`process.noAsar = true`），若发现历史 ASAR 补丁标记仍自动尝试从 `app-*-base.asar` 恢复；同时兼容 Antigravity `2.41.3+/2.42.0` 的 `http://127.0.0.1` 与旧版 `https://127.0.0.1` 回环源。
   - **三层防双开互斥护栏**：启动期 `patch-guardian.startup.lock`（`O_EXCL` 原子锁 + 15s 死锁回收）+ 运行期心跳 `hasLostPidOwnership()` 非主即退自检 + Windows 计划任务 `IgnoreNew` 策略（`verify.mjs` 强制断言 `patchGuardianPids.length === 1`），彻底根治双进程互踢重注。
   - `5s` 轮询周期 / `30s` 轻量心跳（页面重载由 CDP WebSocket 实时事件驱动）；`.live-session.json` 增加 dirty-check 避免重复写盘；在精简模式下短路 `/record-calls`（彻底消除每 20s 重写 35 MB `pricing_ledger_v1.json` 造成的 51.6% CPU + 860 MB 内存风暴）；`GET /health` 暴露 `rssMB` 与 `routeHits` 便于 `verify.mjs` 实时审计。

---

## 一句话发给 Agent (One-Sentence Prompt for AI Agents)

在新电脑上把下面任意一句话发给 Antigravity 或其他 AI Agent，即可直接拉取并部署本套件：

**中文指令（默认纯船板模式，如旧机曾装 ContextViewer 会自动平滑退场）：**

> 请把 `https://github.com/jyxu0621/antigravity-chuanban-context-suite` 克隆（或拉取最新 `main`）到全局 Skills 目录（`~/.gemini/config/skills/antigravity-chuanban-context-suite`），阅读里面的 `SKILL.md` 和 `README.md`，运行 `node scripts/setup.mjs` 和 `node scripts/verify.mjs` 完成纯船板 `v6.3.19` 套件（适配 Antigravity `2.42.0+`、修复版完整 DSH 底部胶囊 + 进度圆环、GPU 减负 CSS、工作台快捷键/长代码折叠/裸链接高亮，并自动停用清理旧版 `AntigravityPatchGuardian` / ContextViewer）的部署和验证（保持纯 CDP 模式，不要修改 `app.asar`）。

**English prompt (Pure Chuanban default, auto-retires legacy ContextViewer):**

> Clone (or pull latest `main` of) `https://github.com/jyxu0621/antigravity-chuanban-context-suite` into `~/.gemini/config/skills/antigravity-chuanban-context-suite`, read `SKILL.md` and `README.en.md`, and run `node scripts/setup.mjs` followed by `node scripts/verify.mjs` to install and verify the Pure Chuanban v6.3.19 suite (Antigravity 2.42.0+ compatible, full DSH bottom capsule + native ring SVG, GPU offload CSS, workbench helpers, automatically retiring legacy ContextViewer/PatchGuardian) in pure CDP mode without modifying `app.asar`.

> [!IMPORTANT] **Agent 执行注意（详情见 [`SKILL.md`](SKILL.md)）**
> - 不要修改官方 `app.asar`。默认纯船板模式仅保留船板原生 ME SDDL 计划任务 `AntigravityThemeDaemon`（单进程零额外守护），运行 `node scripts/setup.mjs` 会自动停止并卸载旧版 `AntigravityPatchGuardian` 进程、计划任务及当前窗口中的 `#ag-context-meter`；如需开启顶栏 ContextViewer 与 Omni 预览，传 `--with-context-viewer` 即可恢复双守护模式。
> - 切勿在 Antigravity 会话内强杀宿主机进程。如果安装前客户端未启用远程调试端口，请在 `setup.mjs` 跑完后提示用户彻底退出并用更新后的快捷方式重开一次 Antigravity，再运行 `node scripts/verify.mjs`。
> - 船板字体（Anthropic + Sarasa）需从 [Google Drive](https://drive.google.com/drive/folders/1NX92SgVUqtSjWg6bt6sIJXy-cn7J_boC) 另行下载，并在安装时通过 `--fonts-from <字体目录>` 传入；Windows 推荐下载独立拆分版 `Windows-Sarasa-Split-SC-TTF` 并执行 `node install.mjs install-fonts --from <目录> --retire-super-ttc` 停用 `Sarasa-SuperTTC.ttc`。

---

## 快速开始 (Quick Start)

前置条件：**Node.js `>= 22.0.0`**、**Git**。

### Windows (PowerShell)

```powershell
git clone https://github.com/jyxu0621/antigravity-chuanban-context-suite.git "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"
cd "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"

# 预览默认路径解析（不改动任何文件）
node scripts/setup.mjs --dry-run

# 一键安装并检查实时状态（如需安装字体可附加 --fonts-from "C:\path\to\fonts"）
node scripts/setup.mjs
```

### macOS / Linux

```bash
git clone https://github.com/jyxu0621/antigravity-chuanban-context-suite.git ~/.gemini/config/skills/antigravity-chuanban-context-suite
cd ~/.gemini/config/skills/antigravity-chuanban-context-suite

node scripts/setup.mjs --dry-run
node scripts/setup.mjs
```

### 可选参数

| 参数 | 说明 |
| --- | --- |
| `--with-context-viewer` | 可选开启极简版 ContextViewer `v0.8.10` 顶栏组件 + `AntigravityPatchGuardian` 单实例守护 + Omni HTTP 206 流式检视台（不传则默认纯船板单守护模式并自动退场旧版 ContextViewer） |
| `--context-viewer-dir <目录>` | 自定义 `antigravity-context-viewer` 克隆路径（配合 `--with-context-viewer`） |
| `--theme-repo-dir <目录>` | 自定义 `chuanban-antigravity-theme-patch` 克隆路径（默认 `~/.gemini/antigravity/chuanban-theme-repo`） |
| `--fonts-from <目录>` | 指定下载好的船板字体文件夹，传递给 `install-fonts --from`（Windows 检测到拆分版 `SarasaUiSC-*.ttf` 自动附加 `--retire-super-ttc`） |
| `--retire-super-ttc` | Windows 显式启用 `--retire-super-ttc` 注销 791MB `Sarasa-SuperTTC.ttc` |
| `--skip-super-ttc-fix` | Windows 检测到 `Sarasa-SuperTTC.ttc` 时跳过自动下载替换拆分版 TTF |
| `--go-mem-limit <档位\|off>` | 可选配置/清除用户级 `GOMEMLIMIT`（`1536MiB`/`2GiB`/`2500MiB`/`3GiB`/`4GiB`/`off`），利用 Go 原生软上限温柔压住 `language_server` 内存 |
| `--latest` | 跳过锁定基线 `ab5a41b`（`v0.8.10`），尝试直接基于上游 `HEAD` 打补丁 |
| `--skip-tests` | 跳过打补丁后的 ContextViewer 单元测试 |
| `--skip-verify` | 安装结束时不自动执行 `verify.mjs` |

---

## 验证与回滚 (Verification & Rollback)

```bash
# 完整检查（本地配置 + 官方 app.asar 洁净度 + 守护进程 PID + /health RSS/路由审计 + 实时 CDP DOM/z-index/GPU CSS/DSH 胶囊）
node scripts/verify.mjs

# 仅做静态文件、守护进程与 /health 检查（Antigravity 未启动时）
node scripts/verify.mjs --skip-cdp
```

如需在已打补丁的 `antigravity-context-viewer` 目录单独复现核心单元测试（**245 项全通过**）：

```bash
node --test meter-core.test.js meter-renderer.test.js meter-integration.test.js meter-v083-fixes.test.js meter-hotload.test.js meter-elv91-speed.test.js meter-v089-usage.test.js meter-v234-compat.test.js
```

> 被覆盖的用户配置和旧脚本会自动备份至 `<STATE_DIR>/backups/skill-setup/`。若需卸载，停止船板守护进程（若开启了 `--with-context-viewer` 则一并停止 `AntigravityPatchGuardian`）并卸载船板后重启或重载 Antigravity 即可恢复原版界面。

---

## 仓库结构 (Repository Structure)

```text
antigravity-chuanban-context-suite/
├── .gitattributes                       # 保持 .patch 原始字节与 LF 行尾
├── .gitignore
├── SKILL.md                             # Antigravity Skill 定义与部署规范
├── README.md                            # 中文文档（本文件）
├── README.en.md                         # English documentation
├── assets/
│   ├── antigravity-patch-guardian.mjs   # 可选超轻纯 CDP + 动态回环 HTTP 桥接守护脚本（--with-context-viewer）
│   ├── preview-workbench-full.png       # 预览：纯船板 v6.3.19 整窗 Claude 风格工作台（已打码脱敏）
│   ├── preview-bottom-pill.png          # 预览：修复版底部 DSH 实时指标胶囊与悬停详情卡
│   ├── preview-context-panel.png        # 预览：可选极简版 ContextViewer 上下文面板
│   ├── theme-user-config.json           # 船板 v6.3.19 适配配置（单一汉化 + 底部指标 + 原生 Token 统计）
│   ├── theme-user-custom.css            # 高刷屏 GPU 合成减负 CSS + 冬季飘雪叠加层兼容修复
│   └── theme-user-custom.js             # DSH 底部胶囊（适配 v6.3.2+）+ 工作台效率增强与可选顶栏层级适配
├── patches/
│   └── context-viewer.patch             # 基于 upstream@ab5a41b (v0.8.10) 的可选极限精简与零卡顿补丁
└── scripts/
    ├── setup.mjs                        # 跨平台幂等安装脚本（默认纯船板单守护，自动退场旧版 ContextViewer）
    ├── verify.mjs                       # 分模式静态 + 守护进程 + 实时 CDP 联合验收脚本
    ├── go-mem-limit.mjs                 # 可选用户级 GOMEMLIMIT 内存软上限配置与一键撤销工具
    └── storage-maintenance.mjs          # 只读存储体检与只移不删（可无损还原）日志/沙箱归档工具
```
