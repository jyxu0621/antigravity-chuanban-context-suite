---
name: antigravity-chuanban-context-suite
description: Deploy, adapt, and verify the Antigravity desktop UI suite on Windows, macOS, or Linux — a Claude-style Antigravity beautification and localization plugin (仿Claude风格的antigravity反重力美化插件), defaulting to Pure Chuanban single-daemon mode (v6.3.19 for Antigravity 2.42.0+, auto-retiring legacy ContextViewer/AntigravityPatchGuardian): 3-layer SSoT theme bridge, Electron window.nativeStorage contrast mirror, 7-slot skins, native Claude compact context menu, perfShield, zero-VDOM CJK single-tilde guard, zero-CDP native Token Analytics + official theme sidecar plugins, single 4,583-key i18n engine, fixed full DSH bottom metrics capsule (v6.3.2–v6.3.19+ inlineHtml+tooltipHtml parser with native SVG ring), high-refresh-rate GPU animation-offload user/custom.css (.shimmer-text-track & holiday-snow-overlay fix), workbench Alt+↑/↓ & >=48-line code fold, CSS.highlights bare-link/path enhancer, plus optional opt-in (--with-context-viewer) ultra-slim ContextViewer v0.8.10 & HTTP 206 Omni Streaming File Viewer, optional GOMEMLIMIT & move-only storage archiver, without modifying app.asar. Use when setting up a new machine, cloning this skill from GitHub, upgrading an existing installation, switching to Pure Chuanban mode, re-applying after Antigravity updates, or troubleshooting bottom DSH pill, GPU lag, blank snow-overlay composer, i18n, or legacy PatchGuardian cleanup.
---

# Antigravity Chuanban Suite (Pure Single-Daemon Default · Optional ContextViewer)

This skill automates installation, upgrade, and verification for **Antigravity Desktop** (`2.42.0+`). By default (`node scripts/setup.mjs`), it deploys **Pure Chuanban single-daemon mode** (only `AntigravityThemeDaemon` running, automatically retiring any legacy `AntigravityPatchGuardian` daemon, OS autostart task, and live `#ag-context-meter` DOM widget, and recording the mode in `~/.gemini/antigravity/theme-patch/user/suite-mode.json`). Ultra-slim ContextViewer `v0.8.10` + Omni HTTP 206 streaming viewer remain available via `--with-context-viewer`.

1. **Chuanban Theme Patch** (`https://github.com/Anarcadia/chuanban-antigravity-theme-patch`, verified with `v6.3.19`, Antigravity `2.42.0+`)
   - Installs Chuanban `Google Sans Flex` + `AgSarasaUI` typography (with proxy-aware `install-fonts --auto-download --retire-super-ttc`, R2/GitHub mirror failover, and Windows UTF-16 native font registry writes), `v6.3.x` breakthroughs (zero `:has()` and zero `:nth-*/:empty` CSS architecture, `2.42.0` Electron `window.nativeStorage` 6-key contrast/theme mirror, 7-slot themes including `meadow` & `forest-night`, recessed well bevel, `perfShield`, zero-VDOM CJK single-tilde `~` strike guard `cjkTildeFix`, optional manual official-CLI sidebar quota card `quotaBar: false`, monochrome native plugin icons `tokenIconStyle: "monochrome"`, native zero-CDP `chuanban-token-analytics` with `Gemini Helium` + `chuanban-antigravity-themes` official plugins, native Claude compact right-click menu `contextMenu: true`, `4,583`-key i18n with `2.42.0` settings-sidebar guards, M1+M2 auto-load & Win32 zero-WMI PEB fallback).
   - Applies adapted configuration ([`assets/theme-user-config.json`](assets/theme-user-config.json), preserving valid user-selected `preset`/`darkPreset`/`installedLocale`/`tokenIconStyle`/`metricsMode`/`quotaBar`/`metricsOfficialBtn` on upgrade): includes both `http://` and `https://` `127.0.0.1`/`localhost` in `allowedOrigins`, defaults to `"preset": "morandi"`, `"tokenIconStyle": "monochrome"`, `"metricsMode": "full"`, sole desktop localization engine (`i18n: true`, `4,583` keys), `perfShield: true`, `metrics: true`, `metricsOfficialBtn: true`, `quotaBar: false`, `tokenAnalytics: true`, `contextMenu: true`, `updateCheck: true`, `composerWaxSeal`, `deadlockHealer`, `coldBootHealer`, `zoomShortcuts`, `cdpAutoRelaunch`, `customCss`, and `customJs`.
   - Applies high-refresh-rate GPU offload CSS + Antigravity `2.38.0+` holiday snow overlay compatibility fix ([`assets/theme-user-custom.css`](assets/theme-user-custom.css)): disables continuous 120–144Hz GPU-composited idle animations (`[data-agent-state-dot]` / `agentStateDot` pulse, `.shimmer-text-mask/.shimmer-text-content/.shimmer-text-track` mask animation, per-word streaming `span[style*="fade-in"]`, decorative `.animate-pulse/.animate-ping/.animate-bounce`, and full-surface `[class*="backdrop-blur"]`) while preserving interactive hover/click transitions, and keeps `[data-testid="holiday-snow-overlay"]` / `.surface-composer-card` transparent with concentric top corners.
   - Applies unified extension hook ([`assets/theme-user-custom.js`](assets/theme-user-custom.js)):
     - Event-driven DSH Harness bottom capsule formatter wrapping `window.__ag_render_metrics` (`DSH_FORMAT_VER = 2`, updated for Chuanban `v6.3.2–v6.3.19+` `inlineHtml` + `tooltipHtml` format): renders `入 <used>/<limit> (<pct>%) · 出 <out> · <tps> tok/s · 首字 <ttft>` while preserving Chuanban's native colored SVG progress ring (`svg.ag-ctx-ring`) and hover details card, with zero extra polling and clean pass-through in `compact` ring-only mode.
     - High-priority popup stacking manager: promotes `#ag-context-meter` and stacking ancestors to `z-index: 2147483500` when `#panel` or any modal/popover is open (restoring original styles on close), coordinates `window.electronNative?.wcvBrowser?.setPortalOverlayOpen` so native WebContentsView panes do not cover panels, observes parent `childList` + capture-phase `click`/`pointerdown`, and slows fallback reconnect checks to `15s`.
     - Zero-`innerHTML`, zero-polling workbench efficiency helpers & Omni viewer (with `data-ag-plugin-ui="1"` shield and seamless coexistence with Chuanban `v6.0.7` native `#ag-custom-context-menu`): `Alt+↑`/`Alt+↓` user-turn navigation (non-editable focus only), manual fold/unfold bars for completed `>= 48`-line code blocks (skipped while streaming), `CSS.highlights` zero-DOM bare URL & local-path highlighting (`Ctrl/Cmd+Click` opens URL or Omni viewer), seamless bottom extension rows appended into Chuanban's right-click menu (`⚡ Omni 流式预览`, `📎 @引用`, bare URL open/copy, compact slash command chips & turn nav), and an in-app **Omni Streaming File Viewer** backed by `PatchGuardian`'s `127.0.0.1` HTTP `206 Range` gateway (`/omni-stat` + HMAC-signed `/omni-stream`, fail-closed against UNC/NT devices/sensitive credential paths; supports large video/audio, zoomable checkerboard image/SVG, PDF, sandboxed HTML, range-sliced CSV/TSV/JSONL tables, FontFace previews, and 256 KB chunked text/logs).

2. **Antigravity ContextViewer** (`https://github.com/elviscjn-cjn/antigravity-context-viewer`, `v0.8.10`) + [`patches/context-viewer.patch`](patches/context-viewer.patch)
   - Pinned verified base commit: `ab5a41b7d515643fbbdd9dde8dc940e520a131b0` (`v0.8.10` stable hotfix — adds Antigravity `2.34.0` window loader & bootstrap CSRF auth fallback `getRendererCsrfToken()` while intentionally avoiding the heavyweight `v0.9.x` 78K-line dashboard rewrite).
   - **Ultra-slim titlebar & panel**: keeps ONLY `#badge` (context ring + `%`) and `#badge-speed` (`⚡ tok/s` + ELV-93 pure SVG waiting hourglass) in the titlebar, plus the slimmed Context / Speed Comparison / Session Overview / Settings popover (`#panel`, capped at `max-height: min(580px, calc(100vh - 96px))`, `content-visibility: hidden` when closed).
   - **Removed bloat & duplicate subsystems**: removes `#badge-quota` / `#panel-quota`, `#badge-cli` / `#cli-launch-toast`, `#badge-tokens` / `#panel-tokens` (replaced by Chuanban `v5.5.3` Settings → Token Analytics), `#tab-ctx-models` / `#pane-ctx-models`, `#enhance-preset-card` / `#enhance-prompt-card`, `#client-brand-lang-card`, `#proxy-notun-drawer`, `#ui-slim-prefs-card`, color drawer, and startup update prompts (`autoCheckUpdate = false`); fixes upstream `v0.8.9` premature `</div></div>` nesting in `#pane-ctx-settings`; disables ContextViewer's duplicate `chinese` module (`modules.chinese.enabled = false`) so only Chuanban's single i18n observer runs.
   - **Zero-lag renderer optimizations** (`src/renderer/main.js`, `src/renderer/heatmap.js`, `src/renderer/styles.css`, `src/renderer/template.html`, rebuilt into `meter-renderer.js`):
     - Closed-panel O(1) fast-path in `render()`, `syncSpeedBadgeText()`, and `updateWaitOnly()` (flushing immediately via `panelRenderDirty` on `showPanel('context')`).
     - O(1) 16-item tail-window + memoization in `resolveLatestSessionCallRecord()`, O(1) streaming detection, and unchanged-visual-signature skip in `requestPoll()` (`1.5s` streaming / `5s` closed idle / `3s` open idle / `20s` hidden) + hidden-tab `2s` `tick()` throttle.
     - Hard-stops `/quota`, `/accounts-overview`, `/record-calls`, and 15s background `/token-history` polling in slim `cdp-daemon` mode (including gating startup `syncTokenHistoryFromHost()` in `heatmap.js` to eliminate the cold-start 10s CPU / +170 MB RSS spike); keeps `/scan` strictly on-demand (when the technical audit drawer opens or manual refresh is clicked).
     - Drops `characterData`/`attributes` from `hostDomObserver` with `250ms` throttling + titlebar fast-path, preserves elevated `z-index` in `ensureHostDocked()`, and routes `openGithubRepo` through live bridge `/open-external`.

3. **Pure CDP + Ultra-Light Loopback Bridge Daemon** ([`assets/antigravity-patch-guardian.mjs`](assets/antigravity-patch-guardian.mjs))
   - Deployed to `~/.gemini/antigravity/scripts/antigravity-patch-guardian.mjs`.
   - Keeps official `app.asar` untouched (`process.noAsar = true`), automatically restoring a clean `app-*-base.asar` backup if an older ASAR patch marker is present, and accepts both `http://127.0.0.1` (`2.41.3+/2.42.0`) and `https://127.0.0.1` workbench origins.
   - Prevents duplicate-daemon ping-pong reinjection via an atomic startup lock (`patch-guardian.startup.lock`, `O_EXCL` + 15s stale recovery), runtime heartbeat `hasLostPidOwnership()` orphan self-yield, and strict `patchGuardianPids.length === 1` enforcement in `verify.mjs`.
   - Guards CDP injection with Antigravity host fingerprint verification, runs at `5s` tick / `30s` lightweight heartbeat (reloads handled in real time by CDP WebSocket events), dirty-checks `.live-session.json` writes, short-circuits `/record-calls` in slim mode (eliminating `35 MB` `pricing_ledger_v1.json` rewrite storms), reports slim capabilities (`quota: false`, `recordCalls: false`, `launchCli: false`, `accounts: false`), and exposes token-authenticated loopback `GET /health` with `rssMB` and `routeHits`.
   - On Windows, preserves Chuanban `v5.4+`'s native XML `ME` SDDL `AntigravityThemeDaemon` Scheduled Task (re-triggering via `schtasks /Run`) and registers `AntigravityPatchGuardian` using the same `schtasks /Create /XML` `S:(ML;;NW;;;ME)` SDDL pattern with `MultipleInstancesPolicy: IgnoreNew`, `StopOnIdleEnd: false`, and dual triggers (`LogonTrigger` + `PT1M` repeating `TimeTrigger` invoking `--ensure`) for self-healing KeepAlive parity with macOS `LaunchAgent` and Linux `systemd --user`.

## Prerequisites

- **Node.js `>= 22.0.0`** (uses built-in global `WebSocket` and `node:test`) and **Git**.
- **Antigravity Desktop** installed (`2.34.0+` verified). Chuanban's `install --channel auto` configures DevTools debugging launch arguments on Windows shortcuts; if Antigravity was open without `--remote-debugging-port`, quit and relaunch Antigravity once after setup.
- **Fonts (Optional / Recommended for Chuanban)**: Anthropic + Sarasa font pack from Google Drive (`https://drive.google.com/drive/folders/1NX92SgVUqtSjWg6bt6sIJXy-cn7J_boC`). On Windows, prefer the split `Windows-Sarasa-Split-SC-TTF` package and run `node install.mjs install-fonts --from <split-ttf-dir> --retire-super-ttc` so `Sarasa-SuperTTC.ttc` is retired cleanly.

## Workflow

### 1. Dry-Run Path Check

```bash
node scripts/setup.mjs --dry-run
```

### 2. Idempotent Setup

Run from the root of this skill directory:

```bash
node scripts/setup.mjs
```

Optional flags:

| Flag | Purpose |
| --- | --- |
| `--with-context-viewer` | Opt-in to install ultra-slim ContextViewer `v0.8.10` + `AntigravityPatchGuardian` + HTTP 206 Omni Streaming Viewer (default omitted = Pure Chuanban single-daemon mode, automatically retiring legacy ContextViewer) |
| `--context-viewer-dir <dir>` | Custom path for `antigravity-context-viewer` (used with `--with-context-viewer`) |
| `--theme-repo-dir <dir>` | Custom path for `chuanban-antigravity-theme-patch` (default: `~/.gemini/antigravity/chuanban-theme-repo`) |
| `--fonts-from <dir>` | Folder containing Chuanban fonts to pass to `install-fonts --from` (auto-adds `--retire-super-ttc` on Windows if split `SarasaUiSC-*.ttf` files are detected) |
| `--retire-super-ttc` | Explicitly pass `--retire-super-ttc` to Chuanban `install-fonts` on Windows |
| `--skip-super-ttc-fix` | Skip automatic download/install of `Windows-Sarasa-Split-SC-TTF` when `Sarasa-SuperTTC.ttc` is active on Windows |
| `--go-mem-limit <val\|off>` | Optionally set/unset user-level `GOMEMLIMIT` (`1536MiB`/`2GiB`/`2500MiB`/`3GiB`/`4GiB`/`off`) to softly cap Go `language_server` memory after restart |
| `--latest` | Apply patch against upstream `HEAD` instead of pinned commit `ab5a41b` (`v0.8.10`) |
| `--skip-tests` | Skip `node --test` after patching `antigravity-context-viewer` |
| `--skip-verify` | Skip running `verify.mjs` after setup |

### 3. Live Verification

```bash
# Full check (files, clean official app.asar, running daemons, PatchGuardian /health, Windows SuperTTC check, live CDP state/bridge/z-index)
node scripts/verify.mjs

# Static + daemon + /health check only (when Antigravity desktop is closed)
node scripts/verify.mjs --skip-cdp

# Allow active Windows Sarasa-SuperTTC.ttc during verification (not recommended)
node scripts/verify.mjs --allow-super-ttc

# Optional maintenance utilities (safe, zero-risk)
node scripts/go-mem-limit.mjs --status            # Check / --set 2GiB / --unset user GOMEMLIMIT
node scripts/storage-maintenance.mjs --status     # Read-only storage audit (never opens SQLite)
node scripts/storage-maintenance.mjs --archive --older-than-days 3 --dry-run
```

Passing output fields in `verify.mjs`:
- `ok: true`, `mode: "pure-chuanban"` (default; or `"with-context-viewer"` when opted in), and empty `remediations: []`
- `cleanOfficialAsar !== false` (`true` when `app.asar` contains no `__AGContextMeter` marker)
- `themeConfigAdapted: true` (`i18n: true`, `metrics: true`, `tokenAnalytics !== false`, `coldBootHealer !== false`, `zoomShortcuts !== false`, `cdpAutoRelaunch !== false`, `customCss !== false`, `customJs !== false`), `themeCustomJsExists: true`, `themeCustomCssExists: true`
- On Windows: `windowsFonts.superTtcActive === false` (791 MB `Sarasa-SuperTTC.ttc` retired in favor of split `SarasaUiSC`/`SarasaMonoSlabSC` TTFs)
- Pure Chuanban default: `guardianScriptExists === false`, non-empty `daemons.themeDaemonPids`, empty `daemons.patchGuardianPids: []`; when CDP window is open: `chuanbanVersion` present, `chuanbanI18nObserver === true`, `chuanbanTokenAnalyticsReady === true`, `snowOverlayTransparent !== false`, `chuanbanGpuCssApplied === true`, `dshBottomPillHooked === true` (`bottomPillText` shows full `入 ... · 出 ... · ... tok/s · 首字 ...`), `workbenchEnhancerHooked === true`, `contextMeterMounted === false`, `i18nBooted === false`.
- With `--with-context-viewer`: additionally requires `daemons.patchGuardianPids.length === 1`, `chineseDisabledInDiskAndRuntime === true`, `guardianHealth.ok && guardianHealth.bannedRoutesZero`, `contextMeterMounted === true`, `openZ === "2147483500"`, `closedZ === "20"`, `panelHeight <= 580`, and all 11 `deletedAbsent` flags `true`.

## Troubleshooting & Rollback

- **Antigravity was open before setup and CDP is unreachable**: Completely quit Antigravity, relaunch from the updated shortcut so `--remote-debugging-port` is active, then run `node scripts/verify.mjs`.
- **Dirty `app.asar` detected**: Close Antigravity completely so file locks release, then re-run `node scripts/setup.mjs` to restore a clean `app-*-base.asar` backup.
- **Backups**: Overwritten user files are backed up under `<STATE_DIR>/backups/skill-setup/` (Windows default: `%LOCALAPPDATA%\AntigravityContextMeter\backups\skill-setup`).
- **Rollback**: Stop the two background Node daemons (`AntigravityPatchGuardian` / `~/.gemini/antigravity/scripts/antigravity-patch-guardian.mjs` and Chuanban's `uninstall` command) and restart or reload Antigravity. Official `app.asar` stays untouched.
