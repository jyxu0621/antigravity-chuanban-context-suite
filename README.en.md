# Antigravity Chuanban Theme Suite (Pure Single-Daemon Default · Optional ContextViewer)

[简体中文](README.md) · **English**

A **Claude-style UI beautification and localization plugin for Google Antigravity 2.x** (仿Claude风格的antigravity反重力美化插件, verified on **`2.42.0+`**). Defaults to **Pure Chuanban single-daemon mode** (runs only Chuanban's native `AntigravityThemeDaemon`, automatically retiring legacy `ContextViewer` / `AntigravityPatchGuardian` and its scheduled task on upgrade). Integrates **Chuanban theme patch `v6.3.19`** (3-layer SSoT theme bridge with zero `:has()`/`:nth-*` CSS architecture, `2.42.0` Electron `window.nativeStorage` contrast mirror, zero-CDP native `Token Analytics` + official theme plugins, single `4,583`-key localization engine, zero-VDOM single-tilde `~` strike guard, 7-slot skins including `meadow` & `forest-night`, native Claude compact context menu, `perfShield`, M1+M2 auto-load) with suite enhancements: **fixed full DSH bottom metrics capsule** (updated for Chuanban `v6.3.2–v6.3.19+`, displaying `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>` while preserving Chuanban's native colored SVG progress ring & hover card), **high-refresh-rate GPU animation-offload CSS** (`.shimmer-text-track` & holiday snow overlay fix), and **workbench helpers** (`Alt+↑/↓` turn jump, `>= 48`-line code fold, `CSS.highlights` bare-link/path enhancer, right-click `@reference` & slash chips). Ultra-slim ContextViewer `v0.8.10` + HTTP 206 Omni Streaming File Viewer remain available via `--with-context-viewer` — always pure CDP, **never modifying official `app.asar`**.

---

## Measured Performance Benchmarks (Antigravity `2.34.0`, 14/14 Closed-Loop Suite)

| Metric | Before | After (Measured Live) | Reduction / Result |
| --- | --- | --- | --- |
| Active GPU animations (6s window) | `131` | **`0`** | **-100%** |
| `RecalcStyle` time (6s window) | `221–371 ms` | **`14 ms`** | **-94% to -96%** |
| `AG-GPU` process CPU usage | `32.6%` | **`2.3%`** | **-92.9%** |
| `PatchGuardian` resident memory (RSS) | `860 MB` (+233 MB cold-start spike) | **`20–31 MB`** (`20 MB` RSS after ~3h uptime) | **-96% to -97%** |
| `PatchGuardian` background CPU usage | `51.6%` | **`0.0–0.6%`** | **-99%** |
| High-refresh frame pacing | Occasional hitches on scroll/switch | **`125 FPS`** (`max=10.1 ms`, `jank33=0`), closed-panel JS hotspots `0/4,982` | **Zero jank** |

---

## Preview

> Defaults to **Pure Chuanban `v6.3.19` single-daemon mode** (only 1 `AntigravityThemeDaemon` process, zero extra background daemons): clean distraction-free titlebar, native zero-CDP **Token Analytics** sidebar plugin, and the fixed **full DSH bottom metrics capsule** (`入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>` + native colored SVG progress ring) with full hover breakdown card.

**1. Full Pure Chuanban Workbench View (Morandi warm-paper Claude theme + 4,583-key localization + native Token Analytics sidebar; workspace names, project list, and private chat content redacted):**

![Full Pure Chuanban Workbench Preview](assets/preview-workbench-full.png)

**2. Fixed DSH Bottom Metrics Capsule + Native Context Window Hover Details Card (Chuanban `v6.3.2–v6.3.19+`, showing system/conversation split, cache hit rate, turn & session totals):**

![Bottom DSH Capsule and Hover Details Card Preview](assets/preview-bottom-pill.png)

<details>
<summary>Optional Add-on Preview: Ultra-Slim ContextViewer <code>v0.8.10</code> Context Popover (enabled via <code>--with-context-viewer</code>)</summary>

![Optional Context Panel Preview](assets/preview-context-panel.png)

</details>

---

## Upstream Projects and Adaptations

This repository combines and optimizes two open-source community projects with clear ownership boundaries so they run smoothly without dual observers or background resource storms:

1. **[Anarcadia/chuanban-antigravity-theme-patch](https://github.com/Anarcadia/chuanban-antigravity-theme-patch)** (`v6.3.19`)
   - Ownership & reused components: 3-layer SSoT theme bridge with zero `:has()`/`:nth-*`/`:empty` CSS architecture, `2.42.0` Electron `window.nativeStorage` 6-key contrast/theme mirror, recessed well canvas shading, 7-slot light/dark skins (`morandi`, `absolutely`, `meadow`, `native`, `claude-warm`, `onyx`, `forest-night`), native Claude compact right-click menu (`contextMenu: true`, `Shift+Right-Click` native passthrough), zero-VDOM CJK/range single-tilde `~` strike guard (`cjkTildeFix`), `perfShield`, optional manual official-CLI sidebar quota card (`quotaBar: false` default), monochrome native plugin icons (`tokenIconStyle: "monochrome"`), **sole `4,583`-key desktop localization engine** (`i18n: true`, `2.42.0` grouped sidebar guards), native zero-CDP **Token Analytics** sidecar (with `Gemini Helium` & `2.42.0` model normalization) and official theme plugin, self-healing bottom live metrics pill (`metrics: true`, `metricsMode: "full"`), and Antigravity `2.33–2.42+` M1+M2 auto-load with Win32 zero-WMI PEB fallback.
   - Suite adaptations ([`assets/theme-user-config.json`](assets/theme-user-config.json), [`assets/theme-user-custom.js`](assets/theme-user-custom.js), [`assets/theme-user-custom.css`](assets/theme-user-custom.css)):
     - **DSH Harness-style bottom capsule (fixed for Chuanban `v6.3.2–v6.3.19+`)**: Event-driven wrapper around `window.__ag_render_metrics` (zero extra polling timers, leak-free `ctx.onCleanup`) parsing Chuanban `v6.3.2+` `inlineHtml` + `tooltipHtml` to render `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>` alongside Chuanban's native colored SVG progress ring and full hover details card, while passing through `compact` ring-only mode cleanly.
     - **High-refresh-rate GPU offload CSS + Holiday Snow Overlay Fix (`theme-user-custom.css`)**: Stops 12× `[data-agent-state-dot]` / `agentStateDot` 144Hz idle pulsing, `.shimmer-text-mask/.shimmer-text-content/.shimmer-text-track` GPU mask redraws, per-word streaming `span[style*="fade-in"]` WAAPI objects, decorative `.animate-pulse/.animate-ping/.animate-bounce`, and large-area `[class*="backdrop-blur"]` passes while preserving hover/click feedback; keeps `[data-testid="holiday-snow-overlay"]` / `holiday-frost-overlay` transparent with concentric `.surface-composer-card` corners.
     - **High-priority popup stacking & WebContentsView avoidance**: Promotes `#ag-context-meter` and stacking ancestors to `z-index: 2147483500` when `#panel` opens, calls `wcvBrowser.setPortalOverlayOpen(true)` (restoring cleanly on close), watches parent `childList` + capture-phase clicks, and relaxes fallback reconnect interval to `15s`.
     - **Workbench helpers + Bare-link highlights + Omni Streaming File Viewer (zero `innerHTML`, zero polling, seamless with Chuanban `v6.0.7` context menu)**:
       - `Alt+↑`/`Alt+↓` user-turn jump (non-editable focus only) and manual fold/unfold bars for completed `>= 48`-line code blocks (deferred while streaming);
       - Native `CSS.highlights` zero-DOM highlighting for bare URLs & local file paths (`Ctrl/Cmd+Click` opens bare URL or launches the Omni viewer);
       - Seamless bottom extension inside Chuanban `v6.0.7`'s native `#ag-custom-context-menu` (zero event interception): adds `⚡ Omni 流式预览` & `@reference` for files/bare paths, open/copy for bare URLs, and compact slash-command chips (`/compact`, `/plan`, `/grill-me`, `/learn`, `/goal`) + turn jump in conversation area;
       - **Omni Streaming File Viewer**: powered by `PatchGuardian`'s existing `127.0.0.1` loopback bridge (`/omni-stat` + 10-min per-file HMAC-signed HTTP `206 Range` `/omni-stream`, fail-closed against UNC/device paths and sensitive credentials like `.ssh`/`.env`/`Cookies`/`state.vscdb`), supporting large video/audio, zoomable checkerboard images/SVG, PDF, sandboxed HTML, range-sliced filterable CSV/TSV/JSONL tables, FontFace samples, and 256 KB chunked text/logs with zero extra daemon.

2. **[elviscjn-cjn/antigravity-context-viewer](https://github.com/elviscjn-cjn/antigravity-context-viewer)** (**optional add-on**, disabled by default; opt in via `node scripts/setup.mjs --with-context-viewer`; pinned verified base commit `ab5a41b7d515643fbbdd9dde8dc940e520a131b0`, `v0.8.10`)
   - Streamlining & optimizations ([`patches/context-viewer.patch`](patches/context-viewer.patch)):
     - Titlebar retains ONLY **`#badge`** (context ring + `%`) and **`#badge-speed`** (`⚡ tok/s` + ELV-93 pure SVG waiting hourglass); `#panel` retains Context, Speed Comparison (ELV-91), Session Overview, and Settings capped at `580px` with `content-visibility: hidden` when closed.
     - Removes `#badge-quota` / `#panel-quota`, `#badge-cli` / `#cli-launch-toast`, `#badge-tokens` / `#panel-tokens` (superseded by Chuanban `v5.5.3` Token Analytics), `#tab-ctx-models` / `#pane-ctx-models`, enhance cards, client brand/lang card, UI slim prefs card, `proxy-notun-drawer`, color drawers, and startup update prompts (`autoCheckUpdate = false`); fixes upstream `v0.8.9` extra `</div></div>` nesting inside `#pane-ctx-settings`; disables ContextViewer's duplicate `chinese` module with three-layer protection (`modules.chinese.enabled = false` + `language = "en"` verified via `loadModulesConfig()`, plus `PatchGuardian` automatically suppressing `i18n-runtime.js` whenever Chuanban `i18n: true` is active).
     - **Deep renderer anti-lag engineering**: Closed-panel O(1) fast-path in `render()`, `syncSpeedBadgeText()`, and `updateWaitOnly()` (flushed via `panelRenderDirty` on panel open); 16-item tail-window + memoization in `resolveLatestSessionCallRecord()`; O(1) streaming check & unchanged-visual-sig skip in `requestPoll()` (`1.5s` streaming / `5s` closed idle / `3s` open idle / `20s` hidden); `2s` hidden-tab `tick()` throttle; `hostDomObserver` stripped of `characterData`/`attributes` with `250ms` throttle + titlebar fast-path; hard-stops `/quota`, `/accounts-overview`, `/record-calls`, and background `/token-history` polling (including gating startup `syncTokenHistoryFromHost()` in `heatmap.js`); strict on-demand `/scan` only when the technical audit drawer opens or on manual refresh; preserves elevated `z-index` in `ensureHostDocked()` and routes `openGithubRepo` via `/open-external`.

3. **Ultra-Light Pure CDP + Dynamic Loopback Bridge Daemon** ([`assets/antigravity-patch-guardian.mjs`](assets/antigravity-patch-guardian.mjs))
   - Keeps official `app.asar` untouched (`process.noAsar = true`), restoring a clean `app-*-base.asar` backup if an older ASAR marker is present, and supports both `http://127.0.0.1` (`2.41.3+/2.42.0`) and `https://127.0.0.1` loopback workbench origins.
   - **Three-layer single-instance anti-race guard**: atomic startup lock `patch-guardian.startup.lock` (`O_EXCL` with 15s stale lock recovery), runtime heartbeat `hasLostPidOwnership()` orphan self-yield, and Windows `IgnoreNew` task policy (strictly enforced by `verify.mjs` requiring `patchGuardianPids.length === 1`).
   - `5s` tick / `30s` lightweight heartbeat (page reloads handled instantaneously via CDP WebSocket events), dirty-checked `.live-session.json` writes, short-circuited `/record-calls` in slim mode (eliminating `35 MB` `pricing_ledger_v1.json` rewrite storms), slim capability reporting (`quota: false`, `recordCalls: false`, `launchCli: false`, `accounts: false`), and token-authenticated loopback `GET /health` exposing `rssMB` and `routeHits`.

---

## One-Sentence Prompt for AI Agents

Copy either prompt below to Antigravity or another AI coding agent on a target machine to clone and install the suite automatically:

**English prompt (Pure Chuanban default, auto-retires legacy ContextViewer):**

> Clone (or pull latest `main` of) `https://github.com/jyxu0621/antigravity-chuanban-context-suite` into `~/.gemini/config/skills/antigravity-chuanban-context-suite`, read `SKILL.md` and `README.en.md`, and run `node scripts/setup.mjs` followed by `node scripts/verify.mjs` to install and verify the Pure Chuanban v6.3.19 suite (Antigravity 2.42.0+ compatible, full DSH bottom capsule + native ring SVG, GPU offload CSS, workbench helpers, auto-retiring legacy ContextViewer/PatchGuardian) in pure CDP mode without modifying `app.asar`.

**中文一句指令（默认纯船板模式，旧机自动退场 ContextViewer）：**

> 请把 `https://github.com/jyxu0621/antigravity-chuanban-context-suite` 克隆（或拉取最新 `main`）到全局 Skills 目录（`~/.gemini/config/skills/antigravity-chuanban-context-suite`），阅读里面的 `SKILL.md` 和 `README.md`，运行 `node scripts/setup.mjs` 和 `node scripts/verify.mjs` 完成纯船板 `v6.3.19` 套件部署与校验（自动退场旧版 ContextViewer，保持纯 CDP 模式，不要修改 `app.asar`）。

> [!IMPORTANT] **Execution Notes for AI Agents (see [`SKILL.md`](SKILL.md))**
> - Do not modify official `app.asar`. Pure Chuanban default keeps only Chuanban's native ME-SDDL `AntigravityThemeDaemon` task (single daemon) and automatically stops/removes any legacy `AntigravityPatchGuardian` process, scheduled task, and live `#ag-context-meter` widget. Pass `--with-context-viewer` only if the user explicitly requests the titlebar ContextViewer / Omni HTTP 206 streaming viewer.
> - Do not force-kill the running Antigravity host process from inside an active session. If CDP is not active yet after first setup, ask the user to quit and relaunch Antigravity once using the updated shortcut, then run `node scripts/verify.mjs`.
> - Chuanban fonts (Anthropic + Sarasa) are optional and distributed separately on [Google Drive](https://drive.google.com/drive/folders/1NX92SgVUqtSjWg6bt6sIJXy-cn7J_boC); pass `--fonts-from <font-folder>` during setup. On Windows, prefer the split `Windows-Sarasa-Split-SC-TTF` package with `node install.mjs install-fonts --from <split-ttf-dir> --retire-super-ttc` to retire `Sarasa-SuperTTC.ttc`.

---

## Quick Start

Prerequisites: **Node.js `>= 22.0.0`** and **Git**.

### Windows (PowerShell)

```powershell
git clone https://github.com/jyxu0621/antigravity-chuanban-context-suite.git "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"
cd "$env:USERPROFILE\.gemini\config\skills\antigravity-chuanban-context-suite"

# Preview resolved paths without modifying files
node scripts/setup.mjs --dry-run

# Run idempotent installation and verification (optionally add --fonts-from "C:\path\to\fonts")
node scripts/setup.mjs
```

### macOS / Linux

```bash
git clone https://github.com/jyxu0621/antigravity-chuanban-context-suite.git ~/.gemini/config/skills/antigravity-chuanban-context-suite
cd ~/.gemini/config/skills/antigravity-chuanban-context-suite

node scripts/setup.mjs --dry-run
node scripts/setup.mjs
```

### Optional Flags

| Flag | Purpose |
| --- | --- |
| `--with-context-viewer` | Opt-in to install ultra-slim ContextViewer `v0.8.10` + `AntigravityPatchGuardian` single-instance daemon + HTTP 206 Omni Streaming Viewer (omitted by default = Pure Chuanban single-daemon mode, auto-retiring legacy ContextViewer) |
| `--context-viewer-dir <dir>` | Custom path for the `antigravity-context-viewer` clone (used with `--with-context-viewer`) |
| `--theme-repo-dir <dir>` | Custom path for `chuanban-antigravity-theme-patch` (default: `~/.gemini/antigravity/chuanban-theme-repo`) |
| `--fonts-from <dir>` | Path to downloaded Chuanban font folder passed to `install-fonts --from` (auto-adds `--retire-super-ttc` on Windows when split `SarasaUiSC-*.ttf` files are present) |
| `--retire-super-ttc` | Explicitly pass `--retire-super-ttc` to Chuanban `install-fonts` on Windows |
| `--skip-super-ttc-fix` | Skip automatic download/install of `Windows-Sarasa-Split-SC-TTF` when `Sarasa-SuperTTC.ttc` is active on Windows |
| `--go-mem-limit <preset\|off>` | Optionally configure/remove user-level `GOMEMLIMIT` (`1536MiB`/`2GiB`/`2500MiB`/`3GiB`/`4GiB`/`off`) to softly cap Go `language_server` memory |
| `--latest` | Apply the patch onto upstream `HEAD` instead of resetting to pinned commit `ab5a41b` (`v0.8.10`) |
| `--skip-tests` | Skip `node --test` unit tests after patching `antigravity-context-viewer` |
| `--skip-verify` | Skip final `verify.mjs` execution |

---

## Verification and Rollback

```bash
# Full check (config files, clean official app.asar, running daemons, /health RSS & routeHits audit, live CDP DOM/z-index/GPU CSS/DSH pill)
node scripts/verify.mjs

# Static, daemon, and /health check only (when Antigravity is closed)
node scripts/verify.mjs --skip-cdp
```

Run ContextViewer core unit tests directly inside the patched viewer folder (**245 tests passing**):

```bash
node --test meter-core.test.js meter-renderer.test.js meter-integration.test.js meter-v083-fixes.test.js meter-hotload.test.js meter-elv91-speed.test.js meter-v089-usage.test.js meter-v234-compat.test.js
```

> Overwritten user files are backed up under `<STATE_DIR>/backups/skill-setup/`. Stopping Chuanban's daemon (plus `AntigravityPatchGuardian` if `--with-context-viewer` was enabled) and uninstalling Chuanban restores stock Antigravity UI on reload or restart without modifying `app.asar`.

---

## Repository Layout

```text
antigravity-chuanban-context-suite/
├── .gitattributes                       # Keeps .patch byte-exact with LF line endings
├── .gitignore
├── SKILL.md                             # Antigravity skill definition and workflow
├── README.md                            # Chinese documentation
├── README.en.md                         # English documentation (this file)
├── assets/
│   ├── antigravity-patch-guardian.mjs   # Optional ultra-light pure CDP + loopback bridge daemon (--with-context-viewer)
│   ├── preview-workbench-full.png       # Preview: Pure Chuanban v6.3.19 Claude-style workbench (redacted)
│   ├── preview-bottom-pill.png          # Preview: fixed DSH bottom metrics capsule + native hover details card
│   ├── preview-context-panel.png        # Preview: optional ultra-slim ContextViewer popover
│   ├── theme-user-config.json           # Adapted Chuanban v6.3.19 user/config.json
│   ├── theme-user-custom.css            # High-refresh GPU animation-offload CSS + holiday snow overlay fix
│   └── theme-user-custom.js             # DSH bottom capsule (v6.3.2+ fixed) + workbench helpers + optional meter z-index
├── patches/
│   └── context-viewer.patch             # Optional ultra-slim & zero-lag patch over upstream@ab5a41b (v0.8.10)
└── scripts/
    ├── setup.mjs                        # Cross-platform idempotent installer (Pure Chuanban default, auto-retires legacy ContextViewer)
    ├── verify.mjs                       # Mode-aware static, daemon, and live CDP verification script
    ├── go-mem-limit.mjs                 # Optional user-level GOMEMLIMIT soft cap helper (--status/--set/--unset)
    └── storage-maintenance.mjs          # Read-only storage audit & move-only lossless archiver (--status/--archive/--restore)
```
